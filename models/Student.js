const mongoose = require("mongoose");

const studentSchema = new mongoose.Schema({
    studentId: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    className: { type: String, required: true, trim: true },
    rollNumber: { type: String, required: true, trim: true }
}, { timestamps: true });

module.exports = mongoose.model("Student", studentSchema);
