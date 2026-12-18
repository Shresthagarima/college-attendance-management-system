const express = require("express");
const Student = require("../models/Student");
const auth = require("../middleware/auth");

const router = express.Router();

router.post("/", auth, async (req, res) => {
    try {
        if (req.user.role !== "admin") {
            return res.status(403).json({ message: "Admin access required" });
        }

        const { studentId, name, email, className, rollNumber } = req.body;
        if (!studentId || !name || !email || !className || !rollNumber) {
            return res.status(400).json({ message: "All student fields are required" });
        }

        const student = await Student.create({
            studentId, name, email, className, rollNumber
        });

        res.status(201).json({ message: "Student added successfully", student });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

router.get("/", auth, async (req, res) => {
    try {
        if (!["admin", "teacher"].includes(req.user.role)) {
            return res.status(403).json({ message: "Access denied" });
        }

        const students = await Student.find().sort({ name: 1 });
        res.json(students);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

router.delete("/:id", auth, async (req, res) => {
    try {
        if (req.user.role !== "admin") {
            return res.status(403).json({ message: "Admin access required" });
        }

        const student = await Student.findByIdAndDelete(req.params.id);
        if (!student) {
            return res.status(404).json({ message: "Student not found" });
        }

        await require("../models/Attendance").deleteMany({ student: student._id });
        res.json({ message: "Student and associated attendance records deleted" });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

module.exports = router;
