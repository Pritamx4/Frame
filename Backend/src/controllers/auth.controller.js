import mongoose from "mongoose";
import userModel from "../models/user.model.js";
import Profile from "../models/profile.model.js";
import sessionModel from "../models/session.model.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import crypto from "crypto";

const isProd = process.env.NODE_ENV === "production";

function generateAccessToken(user) {
    return jwt.sign(
        {
            userId: user._id,
            type: "access",
        },
        process.env.JWT_SECRET,
        {
            expiresIn: "15m",
        },
    );
}

function generateRefreshToken() {
    return crypto.randomBytes(64).toString("hex");
}

function hashRefreshToken(token) {
    return crypto.createHash("sha256").update(token).digest("hex");
}

// Register User

async function registerUser(req, res, next) {
    const { username, email, password } = req.body || {};

    const normalizedUsername =
        typeof username === "string" ? username.trim().toLowerCase() : "";

    const normalizedEmail =
        typeof email === "string" ? email.trim().toLowerCase() : "";

    if (
        !normalizedUsername ||
        !normalizedEmail ||
        typeof password !== "string" ||
        !password
    ) {
        return res.status(400).json({
            message: "Username, email and password are required.",
        });
    }

    let session;

    try {
        session = await mongoose.startSession();

        const isUserAlreadyExists = await userModel.findOne({
            $or: [{ email: normalizedEmail }, { username: normalizedUsername }],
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

        await session.withTransaction(async () => {
            const [newUser] = await userModel.create(
                [
                    {
                        username: normalizedUsername,
                        email: normalizedEmail,
                        password,
                    },
                ],
                { session },
            );

            user = newUser;

            await Profile.create(
                [
                    {
                        user: user._id,
                    },
                ],
                { session },
            );
        });

        // Generate Access Token
        const accessToken = generateAccessToken(user);

        // Generate Refresh Token
        const refreshToken = generateRefreshToken();

        // Hash Refresh Token
        const refreshTokenHash = hashRefreshToken(refreshToken);

        // Save Refresh Session
        await sessionModel.create({
            user: user._id,
            refreshTokenHash,
            expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        });

        // Set Refresh Token Cookie
        res.cookie("refreshToken", refreshToken, {
            httpOnly: true,
            secure: isProd,
            sameSite: isProd ? "none" : "lax",
            maxAge: 7 * 24 * 60 * 60 * 1000,
            path: "/",
        });

        return res.status(201).json({
            message: "User registered successfully",
            accessToken,
            user: {
                username: user.username,
                email: user.email,
            },
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                message: "Username or email already exists",
            });
        }

        next(error);
    } finally {
        if (session) {
            await session.endSession();
        }
    }
}

// Login User

async function loginUser(req, res, next) {
    try {
        const { username, email, password } = req.body || {};

        if (
            (!username && !email) ||
            typeof password !== "string" ||
            !password
        ) {
            return res.status(400).json({
                message: "Username/email and password are required.",
            });
        }

        const normalizedUsername = username?.trim().toLowerCase();
        const normalizedEmail = email?.trim().toLowerCase();

        const user = await userModel
            .findOne({
                $or: [
                    ...(normalizedUsername
                        ? [{ username: normalizedUsername }]
                        : []),
                    ...(normalizedEmail ? [{ email: normalizedEmail }] : []),
                ],
            })
            .select("+password");

        if (!user) {
            return res.status(401).json({
                message: "Invalid Credentials",
            });
        }

        const isPasswordValid = await bcrypt.compare(password, user.password);

        if (!isPasswordValid) {
            return res.status(401).json({
                message: "Invalid Credentials",
            });
        }

        // Generate Access Token
        const accessToken = generateAccessToken(user);

        // Generate Refresh Token
        const refreshToken = generateRefreshToken();

        // Hash Refresh Token
        const refreshTokenHash = hashRefreshToken(refreshToken);

        // Create database session
        const session = await sessionModel.create({
            user: user._id,
            refreshTokenHash,
            expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        });

        // Set Refresh Token Cookie
        res.cookie("refreshToken", refreshToken, {
            httpOnly: true,
            secure: isProd,
            sameSite: isProd ? "none" : "lax",
            maxAge: 7 * 24 * 60 * 60 * 1000,
            path: "/",
        });

        return res.status(200).json({
            message: "Login successful",
            accessToken,
            user: {
                username: user.username,
                email: user.email,
            },
        });
    } catch (error) {
        next(error);
    }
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
