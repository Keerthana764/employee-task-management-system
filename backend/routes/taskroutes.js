const express = require("express");
const router = express.Router();

const {
    createTask,
    getMyTasks,
    updateTaskStatus,
    getAllTasks
} = require("../controllers/taskcontroller");

const {
    protect,
    adminOnly,
    employeeOnly
} = require("../middleware/authmiddleware");

// Admin: assign a task
router.post("/", protect, adminOnly, createTask);

// Admin: view all assigned tasks and their statuses
router.get("/all", protect, adminOnly, getAllTasks);

// Employee: view only their own tasks
router.get("/my-tasks", protect, employeeOnly, getMyTasks);

// Employee: update only their own task status
router.put("/:id/status", protect, employeeOnly, updateTaskStatus);

module.exports = router;