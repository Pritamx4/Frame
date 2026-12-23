import mongoose from "mongoose";
import userModel from "../models/user.model.js";
import Profile from "../models/profile.model.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";

const isProd = process.env.NODE_ENV === "production";

// Register User
async function registerUser(req, res, next) {
    const { username, email, password } = req.body;

    // Normalize input
    const normalizedUsername = username?.trim().toLowerCase();
    const normalizedEmail = email?.trim().toLowerCase();

    let session;

    try {
        // Start database session
        session = await mongoose.startSession();

        // Check existing user
        const isUserAlreadyExists = await userModel.findOne({
            $or: [
                { email: normalizedEmail },
                { username: normalizedUsername },
            ],
        });

        if (isUserAlreadyExists) {
            return res.status(409).json({
                message:
                    isUserAlreadyExists.email === normalizedEmail
                        ? "Email already registered"
                        : "Username already taken",
            });
        }

        let user;

        // Start transaction
        await session.withTransaction(async () => {

            // Create User
            const [newUser] = await userModel.create(
                [{
                    username: normalizedUsername,
                    email: normalizedEmail,
                    password,
                }],
                { session }
            );

            user = newUser;

            // Create Profile
            await Profile.create(
                [{
                    user: user._id,
                }],
                { session }
            );
        });

        // Generate JWT after successful transaction
        const token = jwt.sign(
            {
                userId: user._id,
                email: user.email,
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "24h",
            }
        );

        // Set authentication cookie
        res.cookie("token", token, {
            httpOnly: true,
            maxAge: 24 * 60 * 60 * 1000,
            sameSite: isProd ? "none" : "lax",
            secure: isProd,
        });

        res.status(201).json({
            message: "User registered successfully",
            token,
            user: {
                username: user.username,
                email: user.email,
            },
        });

    } catch (error) {

        // Handle duplicate key error
        if (error.code === 11000) {
            return res.status(409).json({
                message: "Username or email already exists",
            });
        }

        next(error);

    } finally {
        // Always close database session
        if (session) {
            await session.endSession();
        }
    }
}


// Login User
async function loginUser(req, res) {
    const { username, email, password } = req.body;

    if (!username && !email) {
        return res.status(400).json({
            message: "Please provide either username or email",
        });
    }

    const normalizedUsername = username?.trim().toLowerCase();
    const normalizedEmail = email?.trim().toLowerCase();

    const user = await userModel.findOne({
        $or: [
            { username: normalizedUsername },
            { email: normalizedEmail },
        ],
    }).select("+password");

    if (!user) {
        return res.status(401).json({
            message: "Invalid Credentials",
        });
    }

    const isPasswordValid = await bcrypt.compare(
        password,
        user.password
    );

    if (!isPasswordValid) {
        return res.status(401).json({
            message: "Invalid Credentials",
        });
    }

    const token = jwt.sign(
        {
            userId: user._id,
            email: user.email,
        },
        process.env.JWT_SECRET,
        {
            expiresIn: "24h",
        }
    );

    res.cookie("token", token, {
        httpOnly: true,
        maxAge: 24 * 60 * 60 * 1000,
        sameSite: isProd ? "none" : "lax",
        secure: isProd,
    });

    res.status(200).json({
        message: "Login successful",
        token,
        user: {
            username: user.username,
            email: user.email,
        },
    });
}


// Logout User
async function logoutUser(req, res) {
    res.clearCookie("token", {
        httpOnly: true,
        sameSite: isProd ? "none" : "lax",
        secure: isProd,
    });

    res.status(200).json({
        message: "Logout successful",
    });
}


export default {
    registerUser,
    loginUser,
    logoutUser,
};
