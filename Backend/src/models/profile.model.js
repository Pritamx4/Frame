import mongoose from "mongoose";
import { DEFAULT_AVATAR, DEFAULT_BANNER } from "../constants/defaultImages.js";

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
      maxlength: 15,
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
      default: DEFAULT_AVATAR,
    },
    avatarFileId: {
      type: String,
      default: "",
    },
    // Profile banner / cover image
    banner: {
      type: String,
      default: DEFAULT_BANNER,
    },
    bannerFileId: {
      type: String,
      default: "",
    },
    location: {
      type: String,
      trim: true,
      default: "",
      maxlength: 30,
    },
    isPrivate: {
      type: Boolean,
      default: false,
    },
    allowDownloads: {
      type: Boolean,
      default: true,
    },
    showLocation: {
      type: Boolean,
      default: true,
    },
    notificationPrefs: {
      newFollowers: {
        type: Boolean,
        default: true,
      },
      followAccepted: {
        type: Boolean,
        default: true,
      },
      likes: {
        type: Boolean,
        default: true,
      },
      showBadge: {
        type: Boolean,
        default: true,
      },
    },
    skills: {
      type: [
        {
          type: String,
          trim: true,
          maxlength: 20,
        },
      ],
      default: [],
      validate: {
        validator: (skills) => skills.length <= 3,
        message: "Maximum 3 skills are allowed.",
      },
    },
  },
  { timestamps: true }
);

const profileModel = mongoose.model("Profile", profileSchema);

export default profileModel;
