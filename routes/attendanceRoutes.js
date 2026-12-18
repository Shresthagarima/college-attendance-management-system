const express = require("express");
const mongoose = require("mongoose");
const Attendance = require("../models/Attendance");
const Student = require("../models/Student");
const auth = require("../middleware/auth");

const router = express.Router();

router.post("/", auth, async (req, res) => {
    try {
        if (!["teacher", "admin"].includes(req.user.role)) {
            return res.status(403).json({ message: "Teacher or admin access required" });
        }

        const { student, date, status, subject } = req.body;
        if (!student || !date || !status || !subject) {
            return res.status(400).json({ message: "All attendance fields are required" });
        }
        if (!mongoose.isValidObjectId(student)) {
            return res.status(400).json({ message: "Invalid student ID" });
        }
        if (!["Present", "Absent", "Late"].includes(status)) {
            return res.status(400).json({ message: "Invalid attendance status" });
        }

        const studentExists = await Student.findById(student);
        if (!studentExists) {
            return res.status(404).json({ message: "Student not found" });
        }

        const attendance = await Attendance.create({
            student, date, status, subject, markedBy: req.user.id
        });

        res.status(201).json({
            message: "Attendance saved successfully",
            attendance
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                message: "Attendance already exists for this student, date and subject"
            });
        }
        res.status(400).json({ message: error.message });
    }
});

router.get("/", auth, async (req, res) => {
    try {
        if (!["admin", "teacher"].includes(req.user.role)) {
            return res.status(403).json({ message: "Access denied" });
        }

        const records = await Attendance.find()
            .populate("student", "name studentId className rollNumber")
            .populate("markedBy", "name")
            .sort({ date: -1 });

        res.json(records);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

router.put("/:id", auth, async (req, res) => {
    try {
        if (!["admin", "teacher"].includes(req.user.role)) {
            return res.status(403).json({ message: "Access denied" });
        }

        const { status } = req.body;
        if (!["Present", "Absent", "Late"].includes(status)) {
            return res.status(400).json({ message: "Invalid attendance status" });
        }

        const attendance = await Attendance.findByIdAndUpdate(
            req.params.id,
            { status },
            { new: true, runValidators: true }
        );

        if (!attendance) {
            return res.status(404).json({ message: "Attendance record not found" });
        }

        res.json({ message: "Attendance updated successfully", attendance });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

router.get("/percentage/:studentId", auth, async (req, res) => {
    try {
        if (!["admin", "teacher", "student"].includes(req.user.role)) {
            return res.status(403).json({ message: "Access denied" });
        }

        // Student accounts must be linked to Student records in a future account-linking step.
        if (req.user.role === "student") {
            return res.status(403).json({
                message: "Student profile linking is not configured yet"
            });
        }

        if (!mongoose.isValidObjectId(req.params.studentId)) {
            return res.status(400).json({ message: "Invalid student ID" });
        }

        const records = await Attendance.find({ student: req.params.studentId });
        const total = records.length;
        const present = records.filter(r => r.status === "Present").length;
        const percentage = total === 0 ? 0 : Number(((present / total) * 100).toFixed(2));

        res.json({
            totalClasses: total,
            presentClasses: present,
            attendancePercentage: `${percentage}%`
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
