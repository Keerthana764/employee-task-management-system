const bcrypt = require("bcryptjs");
const User = require("../models/user");

/**
 * Ensures the default admin user exists in the database when
 * ADMIN_EMAIL and ADMIN_PASSWORD are configured.
 */
const ensureDefaultAdmin = async () => {
    const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const adminPassword = process.env.ADMIN_PASSWORD;

    if (!adminEmail || !adminPassword) {
        return { created: false, skipped: true };
    }

    const existingAdmin = await User.findOne({ email: adminEmail });

    if (existingAdmin) {
        return { created: false, skipped: false };
    }

    const hashedPassword = await bcrypt.hash(adminPassword, 10);

    await User.create({
        name: "Administrator",
        email: adminEmail,
        password: hashedPassword,
        role: "admin",
        isApproved: true
    });

    return { created: true, skipped: false };
};

module.exports = ensureDefaultAdmin;
