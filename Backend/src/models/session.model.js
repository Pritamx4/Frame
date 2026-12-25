import mongoose from "mongoose";

const sessionSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "user",
            required: true,
        },

        refreshTokenHash: {
            type: String,
            required: true,
            unique: true,
        },

        expiresAt: {
            type: Date,
            required: true,
        },

        revokedAt: {
            type: Date,
            default: null,
        },
        tokenFamily: {
            type: String,
            required: true,
            index: true,
        },
        replacedBySession: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "sessions",
            default: null,
        },
    },
    { timestamps: true },
);

// User ke sessions efficiently find karne ke liye
sessionSchema.index({ user: 1 });

// Expired sessions automatically delete karne ke liye
sessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

const sessionModel = mongoose.model("sessions", sessionSchema);

export default sessionModel;
