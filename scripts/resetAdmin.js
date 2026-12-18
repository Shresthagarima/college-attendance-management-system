
require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("../models/User");

async function resetAdmin() {
    try {
        if (!process.env.MONGO_URI) {
            throw new Error("MONGO_URI is missing in .env");
        }

        const newPassword = process.env.ADMIN_PASSWORD;

        if (!newPassword || newPassword.length < 8) {
            throw new Error("Set ADMIN_PASSWORD (at least 8 characters) in .env");
        }

        await mongoose.connect(process.env.MONGO_URI);

        const admin = await User.findOne({
            email: "admin@gmail.com",
            role: "admin"
        });

        if (!admin) {
            console.log("Admin account not found.");
            return;
        }

        admin.password = await bcrypt.hash(newPassword, 12);
        await admin.save();

        console.log("Admin password reset successfully!");

    } catch (error) {
        console.error("Password reset failed:", error.message);
        process.exitCode = 1;
    } finally {
        if (mongoose.connection.readyState !== 0) {
            await mongoose.disconnect();
        }
    }
}

resetAdmin();
