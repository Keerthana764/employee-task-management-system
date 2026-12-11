
require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("../models/User");

const createAdmin = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI, {
            dbName: "employee_task_management"
        });

        const existingAdmin = await User.findOne({
            email: process.env.ADMIN_EMAIL
        });

        if (existingAdmin) {
            console.log("Admin already exists");
        } else {
            const hashedPassword = await bcrypt.hash(
                process.env.ADMIN_PASSWORD,
                10
            );

            await User.create({
                name: "Administrator",
                email: process.env.ADMIN_EMAIL,
                password: hashedPassword,
                role: "admin",
                isApproved: true
            });

            console.log("Default admin created successfully");
        }

    } catch (error) {
        console.error(error.message);
    } finally {
        await mongoose.disconnect();
    }
};

createAdmin();
