
const User = require("../models/user");

// 1. Get all employees
const getEmployees = async (req, res) => {
    try {
        const employees = await User.find({
            role: "employee"
        }).select("-password");

        res.status(200).json({
            count: employees.length,
            employees
        });

    } catch (error) {
        console.error("Get employees error:", error.message);

        res.status(500).json({
            message: "Failed to fetch employees"
        });
    }
};

// 2. Get employees waiting for approval
const getPendingEmployees = async (req, res) => {
    try {
        const employees = await User.find({
            role: "employee",
            isApproved: false
        }).select("-password");

        res.status(200).json({
            count: employees.length,
            employees
        });

    } catch (error) {
        console.error("Get pending employees error:", error.message);

        res.status(500).json({
            message: "Failed to fetch pending employees"
        });
    }
};

// 3. Approve an employee
const approveEmployee = async (req, res) => {
    try {
        const { id } = req.params;

        const mongoose = require("mongoose");

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message: "Invalid employee ID"
            });
        }

        const employee = await User.findOneAndUpdate(
            {
                _id: id,
                role: "employee"
            },
            {
                isApproved: true
            },
            {
                new: true,
                runValidators: true
            }
        ).select("-password");

        if (!employee) {
            return res.status(404).json({
                message: "Employee not found"
            });
        }

        res.status(200).json({
            message: "Employee approved successfully",
            employee
        });

    } catch (error) {
        console.error("Approve employee error:", error.message);

        res.status(500).json({
            message: "Failed to approve employee"
        });
    }
};

module.exports = {
    getEmployees,
    getPendingEmployees,
    approveEmployee
};
