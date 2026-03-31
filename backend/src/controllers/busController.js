const Bus = require("../models/Bus");

/**
 * Remove expired seat locks
 */
const cleanupExpiredLocks = (bus) => {
  const now = new Date();
  bus.seatLocks = bus.seatLocks.filter(
    (lock) => lock.expiresAt > now
  );
};

/**
 * SEARCH BUSES (fromCity, toCity, journeyDate)
 * Used on search results page
 */
const searchBuses = async (req, res, next) => {
  try {
    const { fromCity, toCity, journeyDate } = req.query;

    if (!fromCity || !toCity || !journeyDate) {
      return res.status(400).json({
        message: "fromCity, toCity and journeyDate are required",
      });
    }

    const startDate = new Date(`${journeyDate}T00:00:00.000Z`);
    const endDate = new Date(`${journeyDate}T23:59:59.999Z`);

    const buses = await Bus.find({
      fromCity: new RegExp(`^${fromCity}$`, "i"),
      toCity: new RegExp(`^${toCity}$`, "i"),
      journeyDate: { $gte: startDate, $lte: endDate },
    }).sort({ departureTime: 1 });

    const response = buses.map((bus) => {
      const activeLocks = bus.seatLocks.filter(
        (lock) => lock.expiresAt > new Date()
      );

      const unavailableSeats = new Set([
        ...bus.bookedSeats,
        ...activeLocks.map((l) => l.seatNumber),
      ]);

      return {
        ...bus.toObject(),
        availableSeats: bus.totalSeats - unavailableSeats.size,
      };
    });

    res.json(response);
  } catch (error) {
    next(error);
  }
};

/**
 * GET ALL BUSES
 * Used on HOME PAGE
 */
const getAllBuses = async (req, res, next) => {
  try {
    const buses = await Bus.find().sort({
      journeyDate: 1,
      departureTime: 1,
    });

    const response = buses.map((bus) => {
      cleanupExpiredLocks(bus);

      const activeLocks = bus.seatLocks.filter(
        (lock) => lock.expiresAt > new Date()
      );

      const unavailableSeats = new Set([
        ...bus.bookedSeats,
        ...activeLocks.map((l) => l.seatNumber),
      ]);

      return {
        ...bus.toObject(),
        availableSeats: bus.totalSeats - unavailableSeats.size,
      };
    });

    res.json(response);
  } catch (error) {
    next(error);
  }
};

/**
 * GET BUS BY ID
 */
const getBusById = async (req, res, next) => {
  try {
    const bus = await Bus.findById(req.params.id);
    if (!bus) {
      return res.status(404).json({ message: "Bus not found" });
    }

    cleanupExpiredLocks(bus);
    await bus.save();

    res.json(bus);
  } catch (error) {
    next(error);
  }
};

/**
 * CREATE BUS (ADMIN)
 */
const createBus = async (req, res, next) => {
  try {
    const bus = await Bus.create(req.body);
    res.status(201).json(bus);
  } catch (error) {
    next(error);
  }
};

/**
 * UPDATE BUS (ADMIN)
 */
const updateBus = async (req, res, next) => {
  try {
    const bus = await Bus.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!bus) {
      return res.status(404).json({ message: "Bus not found" });
    }

    res.json(bus);
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE BUS (ADMIN)
 */
const deleteBus = async (req, res, next) => {
  try {
    const bus = await Bus.findByIdAndDelete(req.params.id);

    if (!bus) {
      return res.status(404).json({ message: "Bus not found" });
    }

    res.json({ message: "Bus deleted successfully" });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  searchBuses,
  getAllBuses,
  getBusById,
  createBus,
  updateBus,
  deleteBus,
};
