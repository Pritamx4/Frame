import mongoose from "mongoose";

const profileSchema = new mongoose.Schema({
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
    },
    bio: {
        type: String,
        trim: true,
        maxlength: 200,
        default: "",
    },
    avatar: {
        type: String,
        default: "",
    },
    banner: {
        type: String,
        default: "",
    },
    location: {
        type: String,
        trim: true,
    },
    skills: {
        type: [String],
        default: [],
    },
},{timestamps: true});

const profileModel = mongoose.model("Profile", profileSchema);

export default profileModel;
