const crypto = require("crypto");
const Bus = require("../models/Bus");
const Booking = require("../models/Booking");
const razorpay = require("../utils/razorpay");
const generatePNR = require("../utils/pnrGenerator");

const lockMinutes = Number(process.env.SEAT_LOCK_MINUTES || 5);

const cleanupExpiredLocks = (bus) => {
  // Locks are short-lived and must be removed before every seat availability check.
  const now = new Date();
  bus.seatLocks = bus.seatLocks.filter((lock) => lock.expiresAt > now);
};

const getAllowedSeatSet = (totalSeats) => {
  const allSeats = Array.from({ length: totalSeats }, (_, i) => `S${i + 1}`);
  return new Set(allSeats);
};

const isSeatUnavailableForUser = (bus, seat, userId) => {
  if (bus.bookedSeats.includes(seat)) return true;
  const conflict = bus.seatLocks.find(
    (lock) => lock.seatNumber === seat && String(lock.user) !== String(userId)
  );
  return Boolean(conflict);
};

const lockSeats = async (req, res, next) => {
  try {
    const { busId, seats } = req.body;
    if (!busId || !Array.isArray(seats) || seats.length === 0) {
      return res.status(400).json({ message: "busId and seats are required" });
    }

    const bus = await Bus.findById(busId);
    if (!bus) {
      return res.status(404).json({ message: "Bus not found" });
    }

    cleanupExpiredLocks(bus);
    const allowed = getAllowedSeatSet(bus.totalSeats);
    for (const seat of seats) {
      if (!allowed.has(seat)) {
        return res.status(400).json({ message: `Invalid seat: ${seat}` });
      }
      if (isSeatUnavailableForUser(bus, seat, req.user._id)) {
        return res.status(409).json({ message: `Seat ${seat} is unavailable` });
      }
    }

    // Seat lock window prevents race conditions while user fills details and pays.
    const expiresAt = new Date(Date.now() + lockMinutes * 60 * 1000);
    seats.forEach((seat) => {
      const existing = bus.seatLocks.find(
        (lock) => lock.seatNumber === seat && String(lock.user) === String(req.user._id)
      );
      if (existing) {
        existing.expiresAt = expiresAt;
      } else {
        bus.seatLocks.push({
          seatNumber: seat,
          user: req.user._id,
          expiresAt,
        });
      }
    });

    await bus.save();
    res.json({
      message: "Seats locked successfully",
      lockExpiresAt: expiresAt,
    });
  } catch (error) {
    next(error);
  }
};

const createPaymentOrder = async (req, res, next) => {
  try {
    const { busId, seats, passengers } = req.body;
    if (!busId || !Array.isArray(seats) || seats.length === 0) {
      return res.status(400).json({ message: "busId and seats are required" });
    }

    if (!Array.isArray(passengers) || passengers.length !== seats.length) {
      return res.status(400).json({
        message: "Passengers must match selected seats count",
      });
    }

    const bus = await Bus.findById(busId);
    if (!bus) {
      return res.status(404).json({ message: "Bus not found" });
    }

    cleanupExpiredLocks(bus);

    const now = new Date();
    for (const seat of seats) {
      if (isSeatUnavailableForUser(bus, seat, req.user._id)) {
        return res.status(409).json({ message: `Seat ${seat} is unavailable` });
      }
      const ownLock = bus.seatLocks.find(
        (lock) =>
          lock.seatNumber === seat &&
          String(lock.user) === String(req.user._id) &&
          lock.expiresAt > now
      );
      if (!ownLock) {
        return res.status(409).json({
          message: `Seat ${seat} lock expired. Please lock again.`,
        });
      }
    }

    const totalAmount = bus.price * seats.length;
    // Create Razorpay order from server to keep amount and receipt tamper-proof.
    const razorOrder = await razorpay.orders.create({
      amount: totalAmount * 100,
      currency: "INR",
      receipt: `rcpt_${Date.now()}`,
      notes: {
        userId: String(req.user._id),
        busId: String(bus._id),
      },
    });

    const booking = await Booking.create({
      user: req.user._id,
      bus: bus._id,
      journeyDate: bus.journeyDate,
      seats,
      passengers,
      totalAmount,
      status: "PENDING",
      payment: {
        orderId: razorOrder.id,
      },
    });

    await bus.save();

    res.status(201).json({
      message: "Order created",
      order: razorOrder,
      bookingId: booking._id,
      amount: totalAmount,
    });
  } catch (error) {
    next(error);
  }
};

const verifyPayment = async (req, res, next) => {
  try {
    const { bookingId, razorpay_order_id, razorpay_payment_id, razorpay_signature } =
      req.body;

    if (!bookingId || !razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ message: "Payment verification fields are required" });
    }

    const booking = await Booking.findById(bookingId).populate("bus");
    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }
    if (String(booking.user) !== String(req.user._id)) {
      return res.status(403).json({ message: "Unauthorized booking access" });
    }
    if (booking.status !== "PENDING") {
      return res.status(400).json({ message: `Booking already ${booking.status}` });
    }
    if (booking.payment.orderId !== razorpay_order_id) {
      return res.status(400).json({ message: "Order ID mismatch" });
    }

    const body = `${razorpay_order_id}|${razorpay_payment_id}`;
    // Signature verification must happen server-side using key secret.
    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(body)
      .digest("hex");

    if (expectedSignature !== razorpay_signature) {
      booking.status = "FAILED";
      await booking.save();
      return res.status(400).json({ message: "Invalid payment signature" });
    }

    const bus = await Bus.findById(booking.bus._id);
    if (!bus) {
      return res.status(404).json({ message: "Bus not found for booking" });
    }

    cleanupExpiredLocks(bus);
    const now = new Date();
    // Final re-validation before confirmation prevents double booking.
    for (const seat of booking.seats) {
      if (bus.bookedSeats.includes(seat)) {
        booking.status = "FAILED";
        await booking.save();
        return res.status(409).json({
          message: `Seat ${seat} already booked by another user`,
        });
      }
      const ownLock = bus.seatLocks.find(
        (lock) =>
          lock.seatNumber === seat &&
          String(lock.user) === String(req.user._id) &&
          lock.expiresAt > now
      );
      if (!ownLock) {
        booking.status = "FAILED";
        await booking.save();
        return res.status(409).json({
          message: `Seat ${seat} lock expired before payment verification`,
        });
      }
    }

    bus.bookedSeats = [...new Set([...bus.bookedSeats, ...booking.seats])];
    bus.seatLocks = bus.seatLocks.filter(
      (lock) =>
        !(
          booking.seats.includes(lock.seatNumber) &&
          String(lock.user) === String(req.user._id)
        )
    );

    booking.status = "CONFIRMED";
    booking.pnr = generatePNR();
    booking.payment.paymentId = razorpay_payment_id;
    booking.payment.signature = razorpay_signature;
    booking.payment.paidAt = new Date();

    await bus.save();
    await booking.save();

    const confirmed = await Booking.findById(booking._id)
      .populate("bus")
      .populate("user", "name email");

    res.json({
      message: "Payment verified and booking confirmed",
      booking: confirmed,
    });
  } catch (error) {
    next(error);
  }
};

const getMyBookings = async (req, res, next) => {
  try {
    const bookings = await Booking.find({ user: req.user._id })
      .populate("bus")
      .sort({ createdAt: -1 });
    res.json(bookings);
  } catch (error) {
    next(error);
  }
};

const cancelBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id).populate("bus");
    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    const isOwner = String(booking.user) === String(req.user._id);
    const isAdmin = req.user.role === "admin";
    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: "Unauthorized cancellation" });
    }

    if (booking.status === "CANCELLED") {
      return res.status(400).json({ message: "Booking already cancelled" });
    }

    if (booking.status === "CONFIRMED" && booking.bus) {
      booking.bus.bookedSeats = booking.bus.bookedSeats.filter(
        (seat) => !booking.seats.includes(seat)
      );
      await booking.bus.save();
    }

    booking.status = "CANCELLED";
    await booking.save();

    res.json({ message: "Booking cancelled successfully", booking });
  } catch (error) {
    next(error);
  }
};

const getAllBookings = async (req, res, next) => {
  try {
    const bookings = await Booking.find()
      .populate("user", "name email")
      .populate("bus")
      .sort({ createdAt: -1 });
    res.json(bookings);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  lockSeats,
  createPaymentOrder,
  verifyPayment,
  getMyBookings,
  cancelBooking,
  getAllBookings,
};
