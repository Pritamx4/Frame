import mongoose from "mongoose";
import { POST_CATEGORIES } from "../constants/categories.js";

const postSchema = new mongoose.Schema(
  {
    image: {
      type: String,
      required: true,
    },
    caption: {
      type: String,
      trim: true,
      maxlength: 200,
    },
    category: {
      type: String,
      enum: POST_CATEGORIES,
      default: null,
    },
    tags: {
      type: [String],
      default: [],
    },
    imageFileId: {
      type: String,
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "user",
      required: true,
    },
  },
  { timestamps: true }
);

postSchema.index({ category: 1, createdAt: -1 });
postSchema.index({ tags: 1 });

const postModel = mongoose.model("post", postSchema);

export default postModel;
