import mongoose from "mongoose";

const sessionSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "user",
            required: true,
        },
        refreshTokenHash: {
            type: "String",
            required: true,
        },
        expiresAt: {
            type: Date,
            required: true,
        },
        revokedAt: {
            type: Date,
            default: null,
        },
        replacedBySession: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "session",
            defautl: null,
        },
    },
    { timestamps: true },
);

//user sessions efficiently find krne k liye

sessionSchema.index({ user: 1 });

//expired sessions mongodb khud se hi delete krega

sessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

const sessionModel = mongoose.model("sessions", sessionSchema);

export default sessionModel;