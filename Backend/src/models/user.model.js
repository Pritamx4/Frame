import mongoose from "mongoose";
import bcrypt from "bcrypt";

const userSchema = new mongoose.Schema({
    username: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
        minlength: 3,
        maxlength: 20,
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
    },
    password: {
        type: String,
        required: true,
        select: false, // Exclude password field from query results by default
        minlength: 6,
    }
}, { timestamps: true });

// Hash the password before saving the user
userSchema.pre("save", async function () {
    if(!this.isModified("password")) {
        return;
    }
    this.password = await bcrypt.hash(this.password, 10);
});


const userModel = mongoose.model("user", userSchema);

export default userModel;