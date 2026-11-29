
const mongoose = require("mongoose");

const itemSchema = new mongoose.Schema({

    type: {
        type: String,
        enum: ["Lost", "Found"],
        required: true
    },

    itemName: {
        type: String,
        required: true,
        trim: true
    },

    category: {
        type: String,
        required: true
    },

    description: {
        type: String,
        required: true
    },

    location: {
        type: String,
        required: true
    },

    date: {
        type: Date,
        required: true
    },

    image: {
        type: String,
        default: ""
    },

    // Item recovery status
    status: {
        type: String,
        enum: ["Open", "Pending Handover", "Recovered", "Handed Over"],
        default: "Open"
    },

    // Admin approval status
    moderationStatus: {
        type: String,
        enum: ["Pending", "Approved", "Rejected"],
        default: function () {
            return this.type === "Found" ? "Pending" : "Approved";
        }
    },

    // Student who submitted the report
    reportedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        default: null
    },

    // Admin who reviewed the report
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
    }

}, { timestamps: true });

module.exports = mongoose.model("Item", itemSchema);
