import { Request, Response } from "express";
import User from "../models/User";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import config from "../config";

const signToken = (userId: string, role: string) =>
  jwt.sign({ userId, role }, config.jwtSecret, { expiresIn: "7d" });

const selfSignupRoles = ["student", "institution", "organization"];

export const registerUser = async (req: Request, res: Response) => {
  try {
    const { email, password, firstName, lastName, role } = req.body;
    if (!email || !password || !firstName || !lastName || !role) {
      return res.status(400).json({ message: "Missing required registration fields." });
    }
    if (!selfSignupRoles.includes(role)) {
      return res.status(400).json({ message: "Invalid registration role." });
    }
    if (password.length < 8) {
      return res.status(400).json({ message: "Password must be at least 8 characters." });
    }
    const normalizedEmail = String(email).trim().toLowerCase();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(409).json({ message: "Email already registered." });
    }

    const hashed = await bcrypt.hash(password, 12);
    const user = new User({ email: normalizedEmail, password: hashed, firstName, lastName, role });
    await user.save();

    const token = signToken(user.id, user.role);
    res.status(201).json({
      token,
      user: { id: user.id, email: user.email, firstName, lastName, role },
    });
  } catch (err) {
    res.status(500).json({ message: "Server error during registration." });
  }
};

export const loginUser = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password required." });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: "Invalid credentials." });
    }

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      return res.status(401).json({ message: "Invalid credentials." });
    }

    const token = signToken(user.id, user.role);
    res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
      },
    });
  } catch (err) {
    res.status(500).json({ message: "Server error during login." });
  }
};

export const getMe = async (req: any, res: Response) => {
  try {
    const user = await User.findById(req.user.userId).select("-password");
    if (!user) return res.status(404).json({ message: "User not found." });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: "Server error." });
  }
};

export const updateProfile = async (req: any, res: Response) => {
  try {
    const { firstName, lastName, bio, skills, interests, educationLevel, fieldOfStudy, locationPreference } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user.userId,
      { firstName, lastName, bio, skills, interests, educationLevel, fieldOfStudy, locationPreference },
      { new: true, runValidators: true }
    ).select("-password");
    if (!user) return res.status(404).json({ message: "User not found." });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: "Server error." });
  }
};
