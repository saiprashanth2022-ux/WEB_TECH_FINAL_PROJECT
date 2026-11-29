const express = require("express");
const { protect, authorizeRoles } = require("../middleware/authMiddleware");

const router = express.Router();

// Student dashboard
// Both students and admins can access student features
router.get(
    "/student",
    protect,
    authorizeRoles("student", "admin"),
    (req, res) => {
        res.json({
            message: "Student dashboard access granted!",
            user: {
                id: req.user._id,
                name: req.user.name,
                email: req.user.email,
                PRN: req.user.PRN,
                role: req.user.role
            }
        });
    }
);

// Admin dashboard
// Only admins can access
router.get(
    "/admin",
    protect,
    authorizeRoles("admin"),
    (req, res) => {
        res.json({
            message: "Admin dashboard access granted!",
            user: {
                id: req.user._id,
                name: req.user.name,
                email: req.user.email,
                PRN: req.user.PRN,
                role: req.user.role
            }
        });
    }
);

module.exports = router;