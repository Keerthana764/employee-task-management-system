
const Task = require("../models/Task");
const User = require("../models/User");
const mongoose = require("mongoose");

// 1. Admin creates and assigns a task
const createTask = async (req, res) => {
    try {
        const { title, description, assignedTo } = req.body;

        // Validate required fields
        if (!title || !description || !assignedTo) {
            return res.status(400).json({
                message: "Please provide title, description and employee ID"
            });
        }

        // Validate employee ID
        if (!mongoose.Types.ObjectId.isValid(assignedTo)) {
            return res.status(400).json({
                message: "Invalid employee ID"
            });
        }

        // Check employee
        const employee = await User.findOne({
            _id: assignedTo,
            role: "employee",
            isApproved: true
        });

        if (!employee) {
            return res.status(404).json({
                message: "Approved employee not found"
            });
        }

        // Create task
        const task = await Task.create({
            title,
            description,
            assignedTo,
            status: "Pending"
        });

        res.status(201).json({
            message: "Task created and assigned successfully",
            task
        });

    } catch (error) {
        console.error("Create task error:", error.message);

        res.status(500).json({
            message: "Failed to create task"
        });
    }
};


// 2. Employee views assigned tasks
const getMyTasks = async (req, res) => {
    try {
        const tasks = await Task.find({
            assignedTo: req.user.id
        })
        .populate("assignedTo", "name email")
        .sort({ createdAt: -1 });

        res.status(200).json({
            count: tasks.length,
            tasks
        });

    } catch (error) {
        console.error("Get tasks error:", error.message);

        res.status(500).json({
            message: "Failed to fetch tasks"
        });
    }
};


// 3. Employee updates task status
const updateTaskStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const { id } = req.params;

        const allowedStatuses = [
            "Pending",
            "In Progress",
            "Completed"
        ];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                message: "Invalid task status"
            });
        }

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message: "Invalid task ID"
            });
        }

        // Employee can update only their own tasks
        const task = await Task.findOneAndUpdate(
            {
                _id: id,
                assignedTo: req.user.id
            },
            {
                status: status
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!task) {
            return res.status(404).json({
                message: "Task not found or not assigned to you"
            });
        }

        res.status(200).json({
            message: "Task status updated successfully",
            task
        });

    } catch (error) {
        console.error("Update task error:", error.message);

        res.status(500).json({
            message: "Failed to update task status"
        });
    }
};

// 4. Admin views all tasks
const getAllTasks = async (req, res) => {
    try {
        const tasks = await Task.find()
            .populate("assignedTo", "name email")
            .sort({ createdAt: -1 });

        res.status(200).json({
            count: tasks.length,
            tasks
        });
    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch assigned tasks",
            error: error.message
        });
    }
};

// 5. Admin deletes a task
const deleteTask = async (req, res) => {
    try {
        const task = await Task.findByIdAndDelete(req.params.id);

        if (!task) {
            return res.status(404).json({
                message: "Task not found."
            });
        }

        res.status(200).json({
            message: "Task deleted successfully.",
            taskId: task._id
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to delete task.",
            error: error.message
        });
    }
};


module.exports = {
    createTask,
    getMyTasks,
    updateTaskStatus,
    getAllTasks,
    deleteTask
};
