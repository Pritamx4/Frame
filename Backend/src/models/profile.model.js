import mongoose from "mongoose";

const profileSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "user",
            required: true,
            unique: true,
        },
        nickname: {
            type: String,
            trim: true,
            maxlength: 50,
            default: "",
        },
        bio: {
            type: String,
            trim: true,
            maxlength: 200,
            default: "",
        },
        // Profile picture
        avatar: {
            type: String,
            default: "",
        },
        avatarFileId: {
            type: String,
            default: "",
        },
        // Profile banner / cover image
        banner: {
            type: String,
            default: "",
        },
        bannerFileId: {
            type: String,
            default: "",
        },
        location: {
            type: String,
            trim: true,
            default: "",
        },
        skills: {
            type: [String],
            default: [],
        },
    },
    { timestamps: true },
);

const profileModel = mongoose.model("Profile", profileSchema);

export default profileModel;
