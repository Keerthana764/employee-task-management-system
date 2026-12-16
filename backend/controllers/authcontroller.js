
const User = require("../models/user");
const bcrypt = require("bcryptjs");

// Employee Registration
const registerUser = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        // Check required fields
        if (!name || !email || !password) {
            return res.status(400).json({
                message: "Please fill all fields"
            });
        }

        // Check existing email
        const existingUser = await User.findOne({
            email: email.trim().toLowerCase()
        });

        if (existingUser) {
            return res.status(409).json({
                message: "Email already registered"
            });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create employee
        const newUser = await User.create({
            name,
            email,
            password: hashedPassword,
            role: "employee",
            isApproved: false
        });

        res.status(201).json({
            message: "Registration successful. Wait for admin approval.",
            user: {
                id: newUser._id,
                name: newUser.name,
                email: newUser.email,
                role: newUser.role,
                isApproved: newUser.isApproved
            }
        });

    } catch (error) {
        console.error("Registration error:", error.message);

        res.status(500).json({
            message: "Server error during registration"
        });
    }
};


//Login Registration
const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Email and password are required"
            });
        }

        // Find employee
        const user = await User.findOne({
            email: email.trim().toLowerCase()
        });

        if (!user) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        // Verify password
        const isMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!isMatch) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        // Check admin approval for employees
        if (user.role === "employee" && !user.isApproved) {
            return res.status(403).json({
                message: "Your account is waiting for admin approval"
            });
        }

        // Generate JWT
        const token = require("jsonwebtoken").sign(
            {
                id: user._id,
                role: user.role
            },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        res.status(200).json({
            message: "Login successful",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        console.error("Login error:", error.message);

        res.status(500).json({
            message: "Server error during login"
        });
    }
};

//Approval Status

const checkApprovalStatus = async (req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({
                message: "Please enter your email"
            });
        }

        const user = await User.findOne({
            email: email.trim().toLowerCase(),
            role: "employee"
        }).select("isApproved");

        if (!user) {
            return res.status(404).json({
                message: "No employee account found with this email"
            });
        }

        if (user.isApproved) {
            return res.status(200).json({
                approved: true,
                message: "Your account has been approved. You can now log in."
            });
        }

        return res.status(200).json({
            approved: false,
            message: "Your account is waiting for admin approval."
        });

    } catch (error) {
        console.error("Approval status error:", error.message);

        res.status(500).json({
            message: "Unable to check approval status"
        });
    }
};


module.exports = { registerUser, loginUser, checkApprovalStatus };
