import mongoose from "mongoose";
import "dotenv/config";

async function connectDB() {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("Connected to DB");
}

export default connectDB;
