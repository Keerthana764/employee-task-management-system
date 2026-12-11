const express = require("express");
const router = express.Router();

const {
    createTask,
    getMyTasks,
    updateTaskStatus,
    getAllTasks,
    deleteTask
} = require("../controllers/taskController");

const {
    protect,
    adminOnly,
    employeeOnly
} = require("../middleware/authMiddleware");

// Admin: assign a task
router.post("/", protect, adminOnly, createTask);

// Admin: view all assigned tasks and their statuses
router.get("/all", protect, adminOnly, getAllTasks);

// Admin: Delete a task
router.delete("/:id", protect, adminOnly, deleteTask);


// Employee: view only their own tasks
router.get("/my-tasks", protect, employeeOnly, getMyTasks);

// Employee: update only their own task status
router.put("/:id/status", protect, employeeOnly, updateTaskStatus);

module.exports = router;