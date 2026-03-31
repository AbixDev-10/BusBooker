const express = require("express");
const {
  lockSeats,
  createPaymentOrder,
  verifyPayment,
  getMyBookings,
  cancelBooking,
  getAllBookings,
} = require("../controllers/bookingController");
const { protect, adminOnly } = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/lock-seats", protect, lockSeats);
router.post("/create-order", protect, createPaymentOrder);
router.post("/verify-payment", protect, verifyPayment);

router.get("/my", protect, getMyBookings);
router.put("/:id/cancel", protect, cancelBooking);
router.get("/all", protect, adminOnly, getAllBookings);

module.exports = router;
