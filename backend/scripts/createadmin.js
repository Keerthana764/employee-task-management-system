require("dotenv").config();

const mongoose = require("mongoose");
const connectDB = require("../config/db");
const ensureDefaultAdmin = require("../config/seedadmin");

const createAdmin = async () => {
    try {
        await connectDB();

        const result = await ensureDefaultAdmin();

        if (result.skipped) {
            console.log("ADMIN_EMAIL or ADMIN_PASSWORD is not set in .env");
        } else if (result.created) {
            console.log("Default admin created successfully");
        } else {
            console.log("Admin already exists");
        }
    } catch (error) {
        console.error(error.message);
    } finally {
        await mongoose.disconnect();
    }
};

createAdmin();
