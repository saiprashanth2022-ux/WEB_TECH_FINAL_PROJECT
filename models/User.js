
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({

    name: {
        type: String,
        required: true,
        trim: true
    },

    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
        match: [
            /^[a-zA-Z0-9._%+-]+@scds\.saiuniversity\.edu\.in$/,
            "Please use your official SAI University college email."
        ]
    },

    PRN: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },

    phone: {
        type: String,
        required: true,
        trim: true,
        match: [
            /^[6-9]\d{9}$/,
            "Please enter a valid 10-digit Indian phone number."
        ]
    },

    gender: {
        type: String,
        required: true,
        enum: ["Male", "Female", "Other"]
    },

    year: {
        type: Number,
        required: true,
        min: 1,
        max: 4
    },

    section: {
        type: Number,
        required: true,
        min: 1
    },

    course: {
        type: String,
        required: true,
        trim: true
    },

    password: {
        type: String,
        required: true,
        select: false
    },

    // Password reset fields
    resetPasswordToken: {
        type: String,
        select: false
    },

    resetPasswordExpires: {
        type: Date,
        select: false
    },

    role: {
        type: String,
        enum: ["student", "admin"],
        default: "student"
    }

}, { timestamps: true });

module.exports = mongoose.model("User", userSchema);
