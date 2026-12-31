import mongoose from "mongoose";
import userModel from "../models/user.model.js";
import Profile from "../models/profile.model.js";
import sessionModel from "../models/session.model.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import crypto from "crypto";
import { validateUsername } from "../utils/validateUsername.js";

const isProd = process.env.NODE_ENV === "production";
const accessTokenExpiry = 15 * 60 * 1000;
const refreshTokenExpiry = 7 * 24 * 60 * 60 * 1000;

function getAuthCookieOptions(maxAge) {
  const options = {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? "none" : "lax",
    path: "/",
  };

  if (maxAge !== undefined) {
    options.maxAge = maxAge;
  }

  return options;
}

function setAccessTokenCookie(res, accessToken) {
  res.cookie("accessToken", accessToken, getAuthCookieOptions(accessTokenExpiry));
}

function setRefreshTokenCookie(res, refreshToken) {
  res.cookie("refreshToken", refreshToken, getAuthCookieOptions(refreshTokenExpiry));
}

function clearAuthCookies(res) {
  const options = getAuthCookieOptions();
  res.clearCookie("refreshToken", options);
  res.clearCookie("accessToken", options);
}

function generateAccessToken(user) {
  return jwt.sign(
    {
      userId: user._id,
      type: "access",
      tokenVersion: user.tokenVersion ?? 0,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: "15m",
    }
  );
}

function generateRefreshToken() {
  return crypto.randomBytes(64).toString("hex");
}

function hashRefreshToken(token) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

async function refreshAccessToken(req, res, next) {
  let dbSession;

  try {
    // 1. Get refresh token from HTTP-only cookie
    const refreshToken = req.cookies?.refreshToken;

    if (!refreshToken) {
      return res.status(401).json({
        message: "Refresh token required.",
      });
    }

    // 2. Hash received refresh token
    const refreshTokenHash = hashRefreshToken(refreshToken);

    dbSession = await mongoose.startSession();

    const result = await dbSession.withTransaction(async () => {
      // 3. Find existing session
      const oldSession = await sessionModel.findOne({ refreshTokenHash }).session(dbSession);

      if (!oldSession) {
        return { invalid: true };
      }

      // 4. Detect refresh token reuse
      if (oldSession.revokedAt) {
        await sessionModel.updateMany(
          {
            user: oldSession.user,
            tokenFamily: oldSession.tokenFamily,
            revokedAt: null,
          },
          {
            $set: {
              revokedAt: new Date(),
            },
          },
          { session: dbSession }
        );

        return { reuseDetected: true };
      }

      // 5. Check expiration
      if (oldSession.expiresAt <= new Date()) {
        return { invalid: true };
      }

      // 6. Revoke old session atomically
      const revoked = await sessionModel.updateOne(
        {
          _id: oldSession._id,
          revokedAt: null,
          expiresAt: { $gt: new Date() },
        },
        {
          $set: {
            revokedAt: new Date(),
          },
        },
        { session: dbSession }
      );

      if (revoked.modifiedCount !== 1) {
        return { invalid: true };
      }

      // 7. Find user
      const user = await userModel.findById(oldSession.user).session(dbSession);

      if (!user) {
        return { invalid: true };
      }

      // 8. Generate new refresh token
      const newRefreshToken = generateRefreshToken();

      const newRefreshTokenHash = hashRefreshToken(newRefreshToken);

      // 9. Create new session in same token family
      const [newSession] = await sessionModel.create(
        [
          {
            user: user._id,
            refreshTokenHash: newRefreshTokenHash,
            tokenFamily: oldSession.tokenFamily,
            expiresAt: new Date(Date.now() + refreshTokenExpiry),
          },
        ],
        { session: dbSession }
      );

      // 10. Link old session to new session
      await sessionModel.updateOne(
        { _id: oldSession._id },
        {
          $set: {
            replacedBySession: newSession._id,
          },
        },
        { session: dbSession }
      );

      return {
        user,
        newRefreshToken,
      };
    });

    // 11. Handle invalid or reused token
    if (!result || result.invalid || result.reuseDetected) {
      return res.status(401).json({
        message: "Invalid or expired refresh token.",
      });
    }

    // 12. Generate new access token
    const accessToken = generateAccessToken(result.user);

    setAccessTokenCookie(res, accessToken);

    // 13. Set rotated refresh token cookie
    setRefreshTokenCookie(res, result.newRefreshToken);

    return res.status(200).json({
      message: "Token refreshed successfully.",
      accessToken,
    });
  } catch (error) {
    next(error);
  } finally {
    if (dbSession) {
      await dbSession.endSession();
    }
  }
}

// Register User
async function registerUser(req, res, next) {
  const { username, email, password } = req.body || {};

  const normalizedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";

  if (
    typeof username !== "string" ||
    !username.trim() ||
    !normalizedEmail ||
    typeof password !== "string" ||
    !password
  ) {
    return res.status(400).json({
      message: "Username, email and password are required.",
    });
  }

  const usernameCheck = validateUsername(username);
  if (!usernameCheck.valid) {
    return res.status(400).json({
      message: usernameCheck.error,
    });
  }
  const normalizedUsername = usernameCheck.username;

  if (normalizedEmail.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    return res.status(400).json({
      message: "Please provide a valid email address.",
    });
  }

  if (password.length < 8) {
    return res.status(400).json({
      message: "Password must be at least 8 characters long.",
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

    // Generate tokens before transaction
    const refreshToken = generateRefreshToken();
    const refreshTokenHash = hashRefreshToken(refreshToken);
    const tokenFamily = crypto.randomUUID();

    const expiresAt = new Date(Date.now() + refreshTokenExpiry);

    let user;

    await session.withTransaction(async () => {
      // 1. Create User
      const [newUser] = await userModel.create(
        [
          {
            username: normalizedUsername,
            email: normalizedEmail,
            password,
          },
        ],
        { session }
      );

      user = newUser;

      // 2. Create Profile
      await Profile.create(
        [
          {
            user: user._id,
          },
        ],
        { session }
      );

      // 3. Create Refresh Session
      await sessionModel.create(
        [
          {
            user: user._id,
            refreshTokenHash,
            tokenFamily,
            expiresAt,
          },
        ],
        { session }
      );
    });

    // Transaction successfully committed

    const accessToken = generateAccessToken(user);

    setAccessTokenCookie(res, accessToken);

    setRefreshTokenCookie(res, refreshToken);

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
      (username != null && typeof username !== "string") ||
      (email != null && typeof email !== "string") ||
      (!username?.trim() && !email?.trim()) ||
      typeof password !== "string" ||
      !password
    ) {
      return res.status(400).json({
        message: "Valid username/email and password are required.",
      });
    }

    const normalizedUsername = username?.trim().toLowerCase();
    const normalizedEmail = email?.trim().toLowerCase();

    const user = await userModel
      .findOne({
        $or: [
          ...(normalizedUsername ? [{ username: normalizedUsername }] : []),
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
    const tokenFamily = crypto.randomUUID();

    // Hash Refresh Token
    const refreshTokenHash = hashRefreshToken(refreshToken);

    // Set common expiry
    // Create database session
    await sessionModel.create({
      user: user._id,
      refreshTokenHash,
      tokenFamily,
      expiresAt: new Date(Date.now() + refreshTokenExpiry),
    });

    setAccessTokenCookie(res, accessToken);

    // Set Refresh Token Cookie
    setRefreshTokenCookie(res, refreshToken);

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

async function logoutUser(req, res, next) {
  try {
    const refreshToken = req.cookies?.refreshToken;

    if (refreshToken) {
      const refreshTokenHash = hashRefreshToken(refreshToken);

      await sessionModel.updateOne(
        {
          refreshTokenHash,
          revokedAt: null,
        },
        {
          $set: {
            revokedAt: new Date(),
          },
        }
      );
    }

    clearAuthCookies(res);

    return res.status(200).json({
      message: "Logout successful.",
    });
  } catch (error) {
    next(error);
  }
}

async function revokeOtherSessions(user, req, res) {
  const refreshToken = req.cookies?.refreshToken;
  const currentRefreshTokenHash = refreshToken ? hashRefreshToken(refreshToken) : null;
  const sessionFilter = {
    user: user._id,
    revokedAt: null,
  };
  if (currentRefreshTokenHash) {
    sessionFilter.refreshTokenHash = { $ne: currentRefreshTokenHash };
  }

  const result = await sessionModel.updateMany(sessionFilter, {
    $set: {
      revokedAt: new Date(),
    },
  });

  const accessToken = generateAccessToken(user);
  setAccessTokenCookie(res, accessToken);

  return {
    accessToken,
    revokedCount: result.modifiedCount ?? 0,
  };
}

async function logoutAllOtherDevices(req, res, next) {
  try {
    const user = await userModel.findById(req.userId);
    if (!user) {
      return res.status(404).json({
        message: "User not found.",
      });
    }

    // Increment tokenVersion so every other device's access token fails immediately.
    user.tokenVersion = (user.tokenVersion || 0) + 1;
    await user.save();

    const { accessToken, revokedCount } = await revokeOtherSessions(user, req, res);

    return res.status(200).json({
      message:
        revokedCount > 0
          ? `Signed out of ${revokedCount} other ${revokedCount === 1 ? "device" : "devices"}.`
          : "All other sessions have been invalidated.",
      accessToken,
      revokedCount,
    });
  } catch (error) {
    return next(error);
  }
}

export {
  generateAccessToken,
  setAccessTokenCookie,
  clearAuthCookies,
  hashRefreshToken,
  revokeOtherSessions,
};

export default {
  registerUser,
  loginUser,
  logoutUser,
  logoutAllOtherDevices,
  refreshAccessToken,
};
