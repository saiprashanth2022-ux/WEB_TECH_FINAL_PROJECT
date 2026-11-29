
const express = require("express");
const router = express.Router();

const Item = require("../models/Item");
const upload = require("../middleware/upload");

const {
    protect,
    authorizeRoles
} = require("../middleware/authMiddleware");


// ==========================================
// 1. CREATE A LOST OR FOUND REPORT
// ==========================================

router.post(
    "/",
    protect,
    authorizeRoles("student", "admin"),
    (req, res) => {

        upload.single("image")(req, res, async function (error) {

            if (error) {
                return res.status(400).json({
                    message: error.message
                });
            }

            try {
                const {
                    type,
                    itemName,
                    category,
                    description,
                    location,
                    date
                } = req.body;

                if (
                    !type ||
                    !itemName ||
                    !category ||
                    !description ||
                    !location ||
                    !date
                ) {
                    return res.status(400).json({
                        message: "Please fill in all required fields."
                    });
                }

                if (!["Lost", "Found"].includes(type)) {
                    return res.status(400).json({
                        message: "Item type must be Lost or Found."
                    });
                }

                const item = await Item.create({
                    type,
                    itemName,
                    category,
                    description,
                    location,
                    date,

                    image: req.file
                        ? "/uploads/" + req.file.filename
                        : "",

                    status: "Open",

                    moderationStatus:
                        type === "Found" ? "Pending" : "Approved",

                    reportedBy: req.user._id
                });

                res.status(201).json({
                    message: type === "Found"
                        ? "Found report submitted successfully. Waiting for admin approval."
                        : "Lost report submitted successfully.",
                    item
                });

            } catch (error) {
                console.error("Create item error:", error.message);

                res.status(400).json({
                    message: error.message
                });
            }

        });

    }
);


// ==========================================
// 2. ADMIN: GET PENDING FOUND REPORTS
// ==========================================

router.get(
    "/admin/pending",
    protect,
    authorizeRoles("admin"),
    async (req, res) => {

        try {
            const items = await Item.find({
                type: "Found",
                moderationStatus: "Pending"
            })
                .populate("reportedBy", "name email PRN")
                .sort({ createdAt: -1 });

            res.json({
                message: "Pending found reports retrieved successfully.",
                count: items.length,
                items
            });

        } catch (error) {
            res.status(500).json({
                message: error.message
            });
        }

    }
);


// ==========================================
// 3. ADMIN: APPROVE A FOUND REPORT
// ==========================================

router.patch(
    "/admin/:id/approve",
    protect,
    authorizeRoles("admin"),
    async (req, res) => {

        try {
            const item = await Item.findOne({
                _id: req.params.id,
                type: "Found",
                moderationStatus: "Pending"
            });

            if (!item) {
                return res.status(404).json({
                    message: "Pending found report not found."
                });
            }

            item.moderationStatus = "Approved";
            item.reviewedBy = req.user._id;
            item.reviewedAt = new Date();
            item.rejectionReason = "";

            await item.save();

            res.json({
                message: "Found report approved successfully.",
                item
            });

        } catch (error) {
            res.status(400).json({
                message: error.message
            });
        }

    }
);


// ==========================================
// 4. ADMIN: REJECT A FOUND REPORT
// ==========================================

router.patch(
    "/admin/:id/reject",
    protect,
    authorizeRoles("admin"),
    async (req, res) => {

        try {
            const item = await Item.findOne({
                _id: req.params.id,
                type: "Found",
                moderationStatus: "Pending"
            });

            if (!item) {
                return res.status(404).json({
                    message: "Pending found report not found."
                });
            }

            item.moderationStatus = "Rejected";
            item.reviewedBy = req.user._id;
            item.reviewedAt = new Date();
            item.rejectionReason =
                req.body.reason || "Report rejected by admin.";

            await item.save();

            res.json({
                message: "Found report rejected successfully.",
                item
            });

        } catch (error) {
            res.status(400).json({
                message: error.message
            });
        }

    }
);


// ==========================================
// 5. GET MY REPORTS
// ==========================================

router.get(
    "/my-reports",
    protect,
    authorizeRoles("student", "admin"),
    async (req, res) => {

        try {
            const filter = {
                reportedBy: req.user._id
            };

            if (req.query.type) {

                if (!["Lost", "Found"].includes(req.query.type)) {
                    return res.status(400).json({
                        message: "Type must be Lost or Found."
                    });
                }

                filter.type = req.query.type;
            }

            const items = await Item.find(filter)
                .populate("reviewedBy", "name email")
                .sort({ createdAt: -1 });

            res.json({
                message: "Your reports retrieved successfully.",
                count: items.length,
                items
            });

        } catch (error) {
            console.error("Get my reports error:", error.message);

            res.status(500).json({
                message: "Unable to retrieve your reports."
            });
        }

    }
);


// ==========================================
// 6. GET AVAILABLE APPROVED ITEMS WITH FILTERS
// ==========================================

router.get("/", async (req, res) => {

    try {
        const filter = {
            $and: [
                {
                    status: "Open"
                },
                {
                    $or: [
                        { moderationStatus: "Approved" },
                        {
                            moderationStatus: { $exists: false },
                            type: "Lost"
                        }
                    ]
                }
            ]
        };

        if (req.query.type) {
            filter.$and.push({
                type: req.query.type
            });
        }

        if (req.query.category) {
            filter.$and.push({
                category: req.query.category
            });
        }

        if (req.query.location) {
            filter.$and.push({
                location: {
                    $regex: req.query.location,
                    $options: "i"
                }
            });
        }

        if (req.query.search) {
            filter.$and.push({
                itemName: {
                    $regex: req.query.search,
                    $options: "i"
                }
            });
        }

        const items = await Item.find(filter)
            .sort({ createdAt: -1 });

        res.json(items);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }

});


// ==========================================
// 7. GET ONE AVAILABLE APPROVED ITEM BY ID
// ==========================================

router.get("/:id", async (req, res) => {

    try {
        const item = await Item.findOne({
            _id: req.params.id,
            status: "Open",
            $or: [
                { moderationStatus: "Approved" },
                {
                    moderationStatus: { $exists: false },
                    type: "Lost"
                }
            ]
        });

        if (!item) {
            return res.status(404).json({
                message: "Available approved item not found."
            });
        }

        res.json(item);

    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }

});


// ==========================================
// 8. UPDATE AN ITEM
// ==========================================

router.put("/:id", protect, async (req, res) => {

    try {
        const item = await Item.findById(req.params.id);

        if (!item) {
            return res.status(404).json({
                message: "Item not found."
            });
        }

        const isAdmin = req.user.role === "admin";

        const isOwner =
            item.reportedBy &&
            item.reportedBy.toString() === req.user._id.toString();

        if (!isAdmin && !isOwner) {
            return res.status(403).json({
                message: "You cannot update this report."
            });
        }

        if (req.body.status && !isAdmin) {
            return res.status(403).json({
                message: "Only admins can change item recovery status."
            });
        }

        const allowedFields = [
            "itemName",
            "category",
            "description",
            "location",
            "date",
            "image"
        ];

        allowedFields.forEach(field => {
            if (req.body[field] !== undefined) {
                item[field] = req.body[field];
            }
        });

        if (isAdmin && req.body.status !== undefined) {
            item.status = req.body.status;
        }

        await item.save();

        res.json({
            message: "Item updated successfully.",
            item
        });

    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }

});


// ==========================================
// 9. DELETE AN ITEM
// ==========================================

router.delete("/:id", protect, async (req, res) => {

    try {
        const item = await Item.findById(req.params.id);

        if (!item) {
            return res.status(404).json({
                message: "Item not found."
            });
        }

        const isAdmin = req.user.role === "admin";

        const isOwner =
            item.reportedBy &&
            item.reportedBy.toString() === req.user._id.toString();

        if (!isAdmin && !isOwner) {
            return res.status(403).json({
                message: "You cannot delete this report."
            });
        }

        await Item.findByIdAndDelete(req.params.id);

        res.json({
            message: "Item deleted successfully."
        });

    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }

});


module.exports = router;
