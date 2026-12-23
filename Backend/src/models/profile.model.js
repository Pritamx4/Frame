const mongoose = require("mongoose");

const profileSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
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
    posts: {
        type: Number,
        default: 0,
    },
    followers: {
        type: Number,
        default: 0,
    },
    following: {
        type: Number,
        default: 0,
    },
    skills: {
        type: [String],
        default: [],
    },
});

const profileModel = mongoose.model("Profile", profileSchema);

module.exports = profileModel;
