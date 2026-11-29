
const mongoose = require("mongoose");

const claimSchema = new mongoose.Schema({

    // Found item being claimed
    item: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Item",
        required: true
    },

    // Student who submitted the claim
    claimedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    // Explanation of ownership
    claimDescription: {
        type: String,
        required: true,
        trim: true
    },

    // Proof of ownership
    proofImage: {
        type: String,
        default: ""
    },

    // Admin review status
    status: {
        type: String,
        enum: ["Pending", "Approved", "Rejected"],
        default: "Pending"
    },

    reviewedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        default: null
    },

    reviewedAt: {
        type: Date,
        default: null
    },

    rejectionReason: {
        type: String,
        default: ""
    },

    // Contact-sharing consent
    claimantContactConsent: {
        type: Boolean,
        default: false
    },

    finderContactConsent: {
        type: Boolean,
        default: false
    },

    // Handover confirmation
    finderHandoverConfirmed: {
        type: Boolean,
        default: false
    },

    claimantHandoverConfirmed: {
        type: Boolean,
        default: false
    },

    // Date when both parties confirmed handover
    handoverCompletedAt: {
        type: Date,
        default: null
    }

}, { timestamps: true });

module.exports = mongoose.model("Claim", claimSchema);
