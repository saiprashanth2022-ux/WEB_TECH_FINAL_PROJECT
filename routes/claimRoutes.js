
const express = require("express");
const router = express.Router();

const Claim = require("../models/Claim");
const Item = require("../models/Item");

const upload = require("../middleware/upload");

const {
    protect,
    authorizeRoles
} = require("../middleware/authMiddleware");


// ==========================================
// HELPER: GET CLAIM AND ITEM
// ==========================================

async function getClaimAndItem(claimId) {

    const claim = await Claim.findById(claimId);

    if (!claim) {
        return { claim: null, item: null };
    }

    const item = await Item.findById(claim.item);

    return { claim, item };
}


// ==========================================
// 1. SUBMIT A CLAIM FOR A FOUND ITEM
// ==========================================

router.post(
    "/",
    protect,
    authorizeRoles("student", "admin"),
    (req, res) => {

        upload.single("proofImage")(req, res, async function (error) {

            if (error) {
                return res.status(400).json({
                    message: error.message
                });
            }

            try {
                const { itemId, claimDescription } = req.body;

                if (
                    !itemId ||
                    !claimDescription ||
                    !claimDescription.trim()
                ) {
                    return res.status(400).json({
                        message: "Please provide the item ID and claim explanation."
                    });
                }

                const item = await Item.findOne({
                    _id: itemId.trim(),
                    type: "Found",
                    moderationStatus: "Approved",
                    status: "Open"
                });

                if (!item) {
                    return res.status(404).json({
                        message: "Found item not available for claiming."
                    });
                }

                const existingClaim = await Claim.findOne({
                    item: itemId.trim(),
                    claimedBy: req.user._id,
                    status: { $in: ["Pending", "Approved"] }
                });

                if (existingClaim) {
                    return res.status(409).json({
                        message: "You already have an active claim for this item."
                    });
                }

                const claim = await Claim.create({
                    item: itemId.trim(),
                    claimedBy: req.user._id,
                    claimDescription: claimDescription.trim(),
                    proofImage: req.file
                        ? "/uploads/" + req.file.filename
                        : "",
                    status: "Pending"
                });

                res.status(201).json({
                    message: "Claim submitted successfully. Waiting for admin approval.",
                    claim
                });

            } catch (error) {
                console.error("Submit claim error:", error.message);

                res.status(400).json({
                    message: error.message
                });
            }

        });

    }
);


// ==========================================
// 2. STUDENT: GET MY CLAIMS
// ==========================================

router.get(
    "/my-claims",
    protect,
    authorizeRoles("student", "admin"),
    async (req, res) => {

        try {
            const claims = await Claim.find({
                claimedBy: req.user._id
            })
                .populate("item")
                .populate("reviewedBy", "name email")
                .sort({ createdAt: -1 });

            res.status(200).json({
                message: "Your claims retrieved successfully.",
                count: claims.length,
                claims
            });

        } catch (error) {
            console.error("Get my claims error:", error.message);

            res.status(500).json({
                message: "Unable to retrieve your claims."
            });
        }

    }
);


// ==========================================
// 3. FINDER: GET CLAIMS RECEIVED ON MY ITEMS
// ==========================================

router.get(
    "/received-claims",
    protect,
    authorizeRoles("student", "admin"),
    async (req, res) => {

        try {

            // Find Found items reported by the logged-in user
            const reportedItems = await Item.find({
                reportedBy: req.user._id,
                type: "Found"
            }).select("_id");

            const itemIds = reportedItems.map(item => item._id);

            // Retrieve claims submitted for those items
            const claims = await Claim.find({
                item: { $in: itemIds }
            })
                .populate("item")
                .populate("claimedBy", "name email PRN")
                .populate("reviewedBy", "name email")
                .sort({ createdAt: -1 });

            res.status(200).json({
                message: "Received claims retrieved successfully.",
                count: claims.length,
                claims
            });

        } catch (error) {
            console.error("Get received claims error:", error.message);

            res.status(500).json({
                message: "Unable to retrieve received claims."
            });
        }

    }
);


// ==========================================
// 4. GET CONTACT CONSENT STATUS
// ==========================================

router.get(
    "/:id/contact-status",
    protect,
    authorizeRoles("student", "admin"),
    async (req, res) => {

        try {
            const { claim, item } = await getClaimAndItem(req.params.id);

            if (!claim || !item) {
                return res.status(404).json({
                    message: "Claim or item not found."
                });
            }

            const userId = String(req.user._id);
            const claimantId = String(claim.claimedBy);
            const finderId = String(item.reportedBy);

            if (userId !== claimantId && userId !== finderId) {
                return res.status(403).json({
                    message: "You are not involved in this claim."
                });
            }

            if (claim.status !== "Approved") {
                return res.status(403).json({
                    message: "Contact sharing is available only after claim approval."
                });
            }

            res.status(200).json({
                message: "Contact consent status retrieved successfully.",
                claimId: claim._id,
                status: claim.status,
                claimantConsent: claim.claimantContactConsent,
                finderConsent: claim.finderContactConsent,
                contactsShared:
                    claim.claimantContactConsent &&
                    claim.finderContactConsent
            });

        } catch (error) {
            console.error("Contact status error:", error.message);

            res.status(500).json({
                message: "Unable to retrieve contact status."
            });
        }

    }
);


// ==========================================
// 5. GIVE OR WITHDRAW CONTACT CONSENT
// ==========================================

router.patch(
    "/:id/contact-consent",
    protect,
    authorizeRoles("student", "admin"),
    async (req, res) => {

        try {
            const { consent } = req.body;

            if (typeof consent !== "boolean") {
                return res.status(400).json({
                    message: "Please provide consent as true or false."
                });
            }

            const { claim, item } = await getClaimAndItem(req.params.id);

            if (!claim || !item) {
                return res.status(404).json({
                    message: "Claim or item not found."
                });
            }

            if (claim.status !== "Approved") {
                return res.status(403).json({
                    message: "Contact consent is available only after claim approval."
                });
            }

            const userId = String(req.user._id);
            const claimantId = String(claim.claimedBy);
            const finderId = String(item.reportedBy);

            if (userId === claimantId) {

                claim.claimantContactConsent = consent;

            } else if (userId === finderId) {

                claim.finderContactConsent = consent;

            } else {

                return res.status(403).json({
                    message: "You are not involved in this claim."
                });

            }

            await claim.save();

            res.status(200).json({
                message: consent
                    ? "Contact-sharing consent recorded successfully."
                    : "Contact-sharing consent withdrawn successfully.",
                claimantConsent: claim.claimantContactConsent,
                finderConsent: claim.finderContactConsent,
                contactsShared:
                    claim.claimantContactConsent &&
                    claim.finderContactConsent
            });

        } catch (error) {
            console.error("Contact consent error:", error.message);

            res.status(500).json({
                message: "Unable to update contact consent."
            });
        }

    }
);


// ==========================================
// 6. GET CONTACT DETAILS
// ==========================================

router.get(
    "/:id/contacts",
    protect,
    authorizeRoles("student", "admin"),
    async (req, res) => {

        try {
            const claim = await Claim.findById(req.params.id)
                .populate({
                    path: "item",
                    populate: {
                        path: "reportedBy",
                        select: "name email phone year"
                    }
                })
                .populate("claimedBy", "name email phone year");

            if (!claim || !claim.item) {
                return res.status(404).json({
                    message: "Claim or item not found."
                });
            }

            const userId = String(req.user._id);
            const claimantId = String(claim.claimedBy._id);
            const finderId = claim.item.reportedBy
                ? String(claim.item.reportedBy._id)
                : "";

            if (userId !== claimantId && userId !== finderId) {
                return res.status(403).json({
                    message: "You are not involved in this claim."
                });
            }

            if (claim.status !== "Approved") {
                return res.status(403).json({
                    message: "Claim must be approved before contacts can be shared."
                });
            }

            if (
                !claim.claimantContactConsent ||
                !claim.finderContactConsent
            ) {
                return res.status(403).json({
                    message: "Both parties must consent before contact details are shared."
                });
            }

            res.status(200).json({
                message: "Contact details retrieved successfully.",
                item: claim.item.itemName,

                claimant: {
                    name: claim.claimedBy.name,
                    email: claim.claimedBy.email,
                    phone: claim.claimedBy.phone,
                    year: claim.claimedBy.year
                },

                finder: {
                    name: claim.item.reportedBy.name,
                    email: claim.item.reportedBy.email,
                    phone: claim.item.reportedBy.phone,
                    year: claim.item.reportedBy.year
                }
            });

        } catch (error) {
            console.error("Get contacts error:", error.message);

            res.status(500).json({
                message: "Unable to retrieve contact details."
            });
        }

    }
);


// ==========================================
// 7. CONFIRM ITEM HANDOVER OR RECEIPT
// ==========================================

router.patch(
    "/:id/confirm-handover",
    protect,
    authorizeRoles("student", "admin"),
    async (req, res) => {

        try {
            const { claim, item } = await getClaimAndItem(req.params.id);

            if (!claim || !item) {
                return res.status(404).json({
                    message: "Claim or item not found."
                });
            }

            const userId = String(req.user._id);
            const claimantId = String(claim.claimedBy);
            const finderId = String(item.reportedBy);

            if (userId !== claimantId && userId !== finderId) {
                return res.status(403).json({
                    message: "You are not involved in this claim."
                });
            }

            if (claim.status !== "Approved") {
                return res.status(403).json({
                    message: "Only approved claims can proceed to handover."
                });
            }

            if (
                !claim.claimantContactConsent ||
                !claim.finderContactConsent
            ) {
                return res.status(403).json({
                    message: "Both parties must consent to contact sharing before handover."
                });
            }

            if (item.status === "Handed Over") {
                return res.status(409).json({
                    message: "This item has already been handed over."
                });
            }

            if (item.status !== "Open") {
                return res.status(409).json({
                    message: "This item is not available for handover."
                });
            }

            if (userId === finderId) {

                claim.finderHandoverConfirmed = true;

            } else {

                claim.claimantHandoverConfirmed = true;

            }

            if (
                claim.finderHandoverConfirmed &&
                claim.claimantHandoverConfirmed
            ) {

                item.status = "Handed Over";
                claim.handoverCompletedAt = new Date();

                await item.save();

            }

            await claim.save();

            res.status(200).json({
                message:
                    claim.handoverCompletedAt
                        ? "Handover completed successfully. Both parties confirmed."
                        : "Your handover confirmation has been recorded. Waiting for the other party.",
                finderConfirmed: claim.finderHandoverConfirmed,
                claimantConfirmed: claim.claimantHandoverConfirmed,
                handoverCompleted: Boolean(claim.handoverCompletedAt),
                itemStatus: item.status,
                handoverCompletedAt: claim.handoverCompletedAt
            });

        } catch (error) {
            console.error("Handover confirmation error:", error.message);

            res.status(500).json({
                message: "Unable to record handover confirmation."
            });
        }

    }
);


// ==========================================
// 8. GET HANDOVER STATUS
// ==========================================

router.get(
    "/:id/handover-status",
    protect,
    authorizeRoles("student", "admin"),
    async (req, res) => {

        try {
            const { claim, item } = await getClaimAndItem(req.params.id);

            if (!claim || !item) {
                return res.status(404).json({
                    message: "Claim or item not found."
                });
            }

            const userId = String(req.user._id);
            const claimantId = String(claim.claimedBy);
            const finderId = String(item.reportedBy);

            if (userId !== claimantId && userId !== finderId) {
                return res.status(403).json({
                    message: "You are not involved in this claim."
                });
            }

            res.status(200).json({
                message: "Handover status retrieved successfully.",
                claimId: claim._id,
                item: item.itemName,
                finderConfirmed: claim.finderHandoverConfirmed,
                claimantConfirmed: claim.claimantHandoverConfirmed,
                handoverCompleted: Boolean(claim.handoverCompletedAt),
                handoverCompletedAt: claim.handoverCompletedAt,
                itemStatus: item.status
            });

        } catch (error) {
            console.error("Handover status error:", error.message);

            res.status(500).json({
                message: "Unable to retrieve handover status."
            });
        }

    }
);


// ==========================================
// 9. ADMIN: GET ALL PENDING CLAIMS
// ==========================================

router.get(
    "/admin/pending",
    protect,
    authorizeRoles("admin"),
    async (req, res) => {

        try {
            const claims = await Claim.find({
                status: "Pending"
            })
                .populate("item")
                .populate("claimedBy", "name email PRN")
                .sort({ createdAt: -1 });

            res.json({
                message: "Pending claims retrieved successfully.",
                count: claims.length,
                claims
            });

        } catch (error) {
            console.error("Get pending claims error:", error.message);

            res.status(500).json({
                message: "Unable to retrieve pending claims."
            });
        }

    }
);


// ==========================================
// 10. ADMIN: APPROVE A CLAIM
// ==========================================

router.patch(
    "/admin/:id/approve",
    protect,
    authorizeRoles("admin"),
    async (req, res) => {

        try {
            const claim = await Claim.findOne({
                _id: req.params.id,
                status: "Pending"
            });

            if (!claim) {
                return res.status(404).json({
                    message: "Pending claim not found."
                });
            }

            const item = await Item.findOne({
                _id: claim.item,
                type: "Found",
                moderationStatus: "Approved",
                status: "Open"
            });

            if (!item) {
                return res.status(400).json({
                    message: "This item is no longer available for claim approval."
                });
            }

            const anotherApprovedClaim = await Claim.findOne({
                item: claim.item,
                status: "Approved",
                _id: { $ne: claim._id }
            });

            if (anotherApprovedClaim) {
                return res.status(409).json({
                    message: "Another claim for this item has already been approved."
                });
            }

            claim.status = "Approved";
            claim.reviewedBy = req.user._id;
            claim.reviewedAt = new Date();
            claim.rejectionReason = "";

            claim.claimantContactConsent = false;
            claim.finderContactConsent = false;

            claim.finderHandoverConfirmed = false;
            claim.claimantHandoverConfirmed = false;
            claim.handoverCompletedAt = null;

            await claim.save();

            res.status(200).json({
                message: "Claim approved successfully.",
                claim
            });

        } catch (error) {
            console.error("Approve claim error:", error.message);

            res.status(500).json({
                message: "Unable to approve claim."
            });
        }

    }
);


// ==========================================
// 11. ADMIN: REJECT A CLAIM
// ==========================================

router.patch(
    "/admin/:id/reject",
    protect,
    authorizeRoles("admin"),
    async (req, res) => {

        try {
            const { reason } = req.body;

            if (!reason || !reason.trim()) {
                return res.status(400).json({
                    message: "Please provide a rejection reason."
                });
            }

            const claim = await Claim.findOne({
                _id: req.params.id,
                status: "Pending"
            });

            if (!claim) {
                return res.status(404).json({
                    message: "Pending claim not found."
                });
            }

            claim.status = "Rejected";
            claim.reviewedBy = req.user._id;
            claim.reviewedAt = new Date();
            claim.rejectionReason = reason.trim();

            await claim.save();

            res.status(200).json({
                message: "Claim rejected successfully.",
                claim
            });

        } catch (error) {
            console.error("Reject claim error:", error.message);

            res.status(500).json({
                message: "Unable to reject claim."
            });
        }

    }
);


module.exports = router;
