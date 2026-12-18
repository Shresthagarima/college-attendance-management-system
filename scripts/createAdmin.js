require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("../models/User");

async function createAdmin() {
    try {
        if (!process.env.MONGO_URI) throw new Error("MONGO_URI is missing in .env");

        await mongoose.connect(process.env.MONGO_URI);

        const email = "admin@gmail.com";
        const existing = await User.findOne({ email });

        if (existing) {
            console.log("Admin already exists");
            return;
        }

        const password = process.env.ADMIN_PASSWORD;
        if (!password || password.length < 8) {
            throw new Error("Set ADMIN_PASSWORD (at least 8 characters) in .env before running this script");
        }

        await User.create({
            name: "System Administrator",
            email,
            password: await bcrypt.hash(password, 12),
            role: "admin"
        });

        console.log("Admin account created: admin@gmail.com");
        console.log("Change the initial email/password policy before production use.");
    } catch (error) {
        console.error("Admin setup failed:", error.message);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
    }
}

createAdmin();
