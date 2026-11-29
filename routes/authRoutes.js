
const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const User = require("../models/User");
const { protect } = require("../middleware/authMiddleware");
const { sendPasswordResetEmail } = require("../config/emailService");

const router = express.Router();

// ==========================================
// STUDENT REGISTRATION
// ==========================================

router.post("/register", async (req, res) => {
    try {
        const {
            name, email, PRN, phone, password,
            gender, year, section, course
        } = req.body;

        if (
            !name || !email || !PRN || !phone ||
            !password || !gender || !year || !section || !course
        ) {
            return res.status(400).json({
                message: "Please fill in all fields."
            });
        }

        const normalizedEmail = email.trim().toLowerCase();
        const normalizedPRN = PRN.trim();
        const normalizedPhone = phone.trim();
        const normalizedName = name.trim();
        const normalizedCourse = course.trim();

        if (!/^[a-zA-Z0-9._%+-]+@scds\.saiuniversity\.edu\.in$/.test(normalizedEmail)) {
            return res.status(400).json({
                message: "Please use your official SAI University email."
            });
        }

        if (normalizedEmail.split("@")[0] === "student") {
            return res.status(400).json({
                message: "Please enter your actual college email address."
            });
        }

        if (!/^[6-9]\d{9}$/.test(normalizedPhone)) {
            return res.status(400).json({
                message: "Please enter a valid 10-digit Indian phone number."
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                message: "Password must contain at least 8 characters."
            });
        }

        if (!["Male", "Female", "Other"].includes(gender)) {
            return res.status(400).json({
                message: "Please select a valid gender."
            });
        }

        const normalizedYear = Number(year);

        if (
            !Number.isInteger(normalizedYear) ||
            normalizedYear < 1 || normalizedYear > 4
        ) {
            return res.status(400).json({
                message: "Please select a valid year of study."
            });
        }

        const normalizedSection = Number(section);

        if (!Number.isInteger(normalizedSection) || normalizedSection < 1) {
            return res.status(400).json({
                message: "Please enter a valid section number."
            });
        }

        if (!normalizedCourse) {
            return res.status(400).json({
                message: "Please select or enter your course."
            });
        }

        const existingUser = await User.findOne({
            $or: [{ email: normalizedEmail }, { PRN: normalizedPRN }]
        });

        if (existingUser) {
            return res.status(409).json({
                message: "Email or PRN is already registered."
            });
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        await User.create({
            name: normalizedName,
            email: normalizedEmail,
            PRN: normalizedPRN,
            phone: normalizedPhone,
            gender,
            year: normalizedYear,
            section: normalizedSection,
            course: normalizedCourse,
            password: hashedPassword,
            role: "student"
        });

        res.status(201).json({
            message: "Registration successful! Please log in."
        });

    } catch (error) {
        console.error("Registration error:", error.message);

        res.status(500).json({
            message: "Unable to register. Please try again."
        });
    }
});

// ==========================================
// STUDENT AND ADMIN LOGIN
// ==========================================

router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Please enter your email and password."
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const user = await User.findOne({
            email: normalizedEmail
        }).select("+password");

        if (!user) {
            return res.status(401).json({
                message: "Invalid email or password."
            });
        }

        const isPasswordValid = await bcrypt.compare(
            password,
            user.password
        );

        if (!isPasswordValid) {
            return res.status(401).json({
                message: "Invalid email or password."
            });
        }

        if (
            user.role === "admin" &&
            normalizedEmail.split("@")[1] !== "scds.saiuniversity.edu.in"
        ) {
            return res.status(403).json({
                message: "Unauthorized admin account."
            });
        }

        const token = jwt.sign(
            {
                userId: user._id,
                role: user.role
            },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        res.cookie("token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "strict",
            maxAge: 24 * 60 * 60 * 1000
        });

        res.json({
            message: "Login successful!",
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                PRN: user.PRN,
                phone: user.phone,
                gender: user.gender,
                year: user.year,
                section: user.section,
                course: user.course,
                role: user.role
            }
        });

    } catch (error) {
        console.error("Login error:", error.message);

        res.status(500).json({
            message: "Unable to log in. Please try again."
        });
    }
});

// ==========================================
// FORGOT PASSWORD
// ==========================================

router.post("/forgot-password", async (req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({
                message: "Please enter your email address."
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const user = await User.findOne({
            email: normalizedEmail
        });

        // Use the same response whether the account exists or not.
        const genericMessage =
            "If an account exists with this email, a password reset link has been sent.";

        if (!user) {
            return res.status(200).json({
                message: genericMessage
            });
        }

        // Generate a secure random token
        const resetToken = crypto.randomBytes(32).toString("hex");

        // Store only the hashed token
        const hashedToken = crypto
            .createHash("sha256")
            .update(resetToken)
            .digest("hex");

        user.resetPasswordToken = hashedToken;
        user.resetPasswordExpires = Date.now() + 15 * 60 * 1000; // 15 minutes

        await user.save();

        const resetLink =
            `${process.env.FRONTEND_URL}/#reset-password?token=${resetToken}`;

        try {
            await sendPasswordResetEmail(user.email, resetLink);
        } catch (emailError) {
            // Remove the token if email sending fails
            user.resetPasswordToken = undefined;
            user.resetPasswordExpires = undefined;
            await user.save();

            console.error("Password reset email error:", emailError.message);

            return res.status(500).json({
                message: "Unable to send reset email. Please try again later."
            });
        }

        res.status(200).json({
            message: genericMessage
        });

    } catch (error) {
        console.error("Forgot password error:", error.message);

        res.status(500).json({
            message: "Unable to process request. Please try again."
        });
    }
});

// ==========================================
// RESET PASSWORD
// ==========================================

router.post("/reset-password", async (req, res) => {
    try {
        const { token, password } = req.body;

        if (!token || !password) {
            return res.status(400).json({
                message: "Token and new password are required."
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                message: "Password must contain at least 8 characters."
            });
        }

        const hashedToken = crypto
            .createHash("sha256")
            .update(token)
            .digest("hex");

        const user = await User.findOne({
            resetPasswordToken: hashedToken,
            resetPasswordExpires: { $gt: Date.now() }
        }).select("+resetPasswordToken +resetPasswordExpires +password");

        if (!user) {
            return res.status(400).json({
                message: "Invalid or expired password reset link."
            });
        }

        user.password = await bcrypt.hash(password, 12);

        user.resetPasswordToken = undefined;
        user.resetPasswordExpires = undefined;

        await user.save();

        res.status(200).json({
            message: "Password reset successfully. Please log in."
        });

    } catch (error) {
        console.error("Reset password error:", error.message);

        res.status(500).json({
            message: "Unable to reset password. Please try again."
        });
    }
});

// ==========================================
// GET CURRENTLY LOGGED-IN USER
// ==========================================

router.get("/me", protect, (req, res) => {

    res.json({
        message: "User authenticated successfully.",
        user: {
            id: req.user._id,
            name: req.user.name,
            email: req.user.email,
            PRN: req.user.PRN,
            phone: req.user.phone,
            gender: req.user.gender,
            year: req.user.year,
            section: req.user.section,
            course: req.user.course,
            role: req.user.role
        }
    });

});

// ==========================================
// UPDATE PROFILE
// ==========================================

router.put("/profile", protect, async (req, res) => {

    try {

        const {
            name,
            phone,
            gender,
            year,
            section,
            course
        } = req.body;

        if (
            !name ||
            !phone ||
            !gender ||
            !year ||
            !section ||
            !course
        ) {
            return res.status(400).json({
                message: "Please fill in all profile fields."
            });
        }

        const normalizedName = name.trim();
        const normalizedPhone = phone.trim();
        const normalizedCourse = course.trim();

        if (!normalizedName) {
            return res.status(400).json({
                message: "Name cannot be empty."
            });
        }

        if (!/^[6-9]\d{9}$/.test(normalizedPhone)) {
            return res.status(400).json({
                message: "Please enter a valid 10-digit Indian phone number."
            });
        }

        if (!["Male", "Female", "Other"].includes(gender)) {
            return res.status(400).json({
                message: "Please select a valid gender."
            });
        }

        const numericYear = Number(year);

        if (
            !Number.isInteger(numericYear) ||
            numericYear < 1 || numericYear > 4
        ) {
            return res.status(400).json({
                message: "Please select a valid year."
            });
        }

        const numericSection = Number(section);

        if (!Number.isInteger(numericSection) || numericSection < 1) {
            return res.status(400).json({
                message: "Please enter a valid section."
            });
        }

        if (!normalizedCourse) {
            return res.status(400).json({
                message: "Course cannot be empty."
            });
        }

        const updatedUser = await User.findByIdAndUpdate(
            req.user._id,
            {
                name: normalizedName,
                phone: normalizedPhone,
                gender,
                year: numericYear,
                section: numericSection,
                course: normalizedCourse
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!updatedUser) {
            return res.status(404).json({
                message: "User not found."
            });
        }

        res.status(200).json({
            message: "Profile updated successfully!",
            user: {
                id: updatedUser._id,
                name: updatedUser.name,
                email: updatedUser.email,
                PRN: updatedUser.PRN,
                phone: updatedUser.phone,
                gender: updatedUser.gender,
                year: updatedUser.year,
                section: updatedUser.section,
                course: updatedUser.course,
                role: updatedUser.role
            }
        });

    } catch (error) {

        console.error("Profile update error:", error.message);

        res.status(500).json({
            message: "Unable to update profile. Please try again."
        });

    }

});

// ==========================================
// LOGOUT
// ==========================================

router.post("/logout", (req, res) => {

    res.clearCookie("token", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict"
    });

    res.json({
        message: "Logged out successfully."
    });

});

module.exports = router;
