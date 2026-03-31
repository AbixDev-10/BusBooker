const express = require("express");
const {
  searchBuses,
  getAllBuses,
  getBusById,
  createBus,
  updateBus,
  deleteBus,
} = require("../controllers/busController");

const { protect, adminOnly } = require("../middleware/authMiddleware");

const router = express.Router();

/**
 * 🔓 PUBLIC (NO LOGIN REQUIRED)
 */

// Home page
router.get("/", getAllBuses);

// Search buses
router.get("/search", searchBuses);

// Single bus
router.get("/:id", getBusById);

/**
 * 🔒 ADMIN ONLY
 */

router.post("/", protect, adminOnly, createBus);
router.put("/:id", protect, adminOnly, updateBus);
router.delete("/:id", protect, adminOnly, deleteBus);

module.exports = router;
