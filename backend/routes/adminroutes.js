
const express = require("express");
const router = express.Router();

const {
    getEmployees,
    getPendingEmployees,
    approveEmployee
} = require("../controllers/adminController");

const {
    protect,
    adminOnly
} = require("../middleware/authMiddleware");

// Protect every admin route
router.use(protect, adminOnly);

// Get all employees
router.get("/employees", getEmployees);

// Get pending employees
router.get("/pending", getPendingEmployees);

// Approve employee
router.put("/approve/:id", approveEmployee);

module.exports = router;
