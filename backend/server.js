
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const connectDB = require("./config/db");
const ensureDefaultAdmin = require("./config/seedadmin");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// authRoutes
const authRoutes = require("./routes/authroutes");
app.use("/api/auth", authRoutes);
// Admin routes
const adminRoutes = require("./routes/adminroutes");
app.use("/api/admin", adminRoutes);
//task routes
const taskRoutes = require("./routes/taskroutes");
app.use("/api/tasks", taskRoutes);


// Test API
app.get("/", (req, res) => {
    res.send("Employee Task Management API is running");
});


// Start server after database connection
const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        await connectDB();

        const adminResult = await ensureDefaultAdmin();
        if (adminResult.created) {
            console.log("Default admin created successfully");
        }

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });

    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
};

startServer();
