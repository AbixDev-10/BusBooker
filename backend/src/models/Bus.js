const mongoose = require("mongoose");

const seatLockSchema = new mongoose.Schema(
  {
    seatNumber: { type: String, required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    expiresAt: { type: Date, required: true },
  },
  { _id: false }
);

const busSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    fromCity: { type: String, required: true, index: true },
    toCity: { type: String, required: true, index: true },
    journeyDate: { type: Date, required: true, index: true },
    departureTime: { type: String, required: true },
    arrivalTime: { type: String, required: true },
    totalSeats: { type: Number, required: true, min: 1 },
    price: { type: Number, required: true, min: 1 },
    seatLayout: {
      rows: { type: Number, default: 10 },
      columns: { type: Number, default: 4 },
    },
    bookedSeats: [{ type: String }],
    seatLocks: [seatLockSchema],
    amenities: [{ type: String }],
  },
  { timestamps: true }
);

module.exports = mongoose.model("Bus", busSchema);
