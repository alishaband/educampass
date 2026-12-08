import express from "express";
import bcrypt from "bcryptjs";
import { dataService } from "../services/dataService.js";
import { requireAuth, signToken } from "../middleware/auth.js";

const router = express.Router();

const cookieOptions = {
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

router.post("/register", async (req, res) => {
  try {
    const { name, email, password, phone = "", city = "Delhi" } = req.body || {};
    if (!name || !email || !password) {
      return res.status(400).json({ error: "Name, email, and password are required." });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: "Password must be at least 6 characters." });
    }
    const existing = await dataService.findUserByEmail(email);
    if (existing) {
      return res.status(409).json({ error: "An account with this email already exists." });
    }
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await dataService.createUser({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      phone: phone.trim(),
      city: city.trim(),
      passwordHash,
    });
    const token = signToken(user);
    res.cookie("educompass_token", token, cookieOptions);
    return res.status(201).json({ user, token });
  } catch (err) {
    return res.status(500).json({ error: "Registration failed.", details: err.message });
  }
});

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required." });
    }
    const userRecord = await dataService.findUserByEmail(email);
    if (!userRecord) {
      return res.status(401).json({ error: "Invalid email or password." });
    }
    const ok = await bcrypt.compare(password, userRecord.passwordHash);
    if (!ok) {
      return res.status(401).json({ error: "Invalid email or password." });
    }
    const user = await dataService.findUserById(userRecord._id);
    const token = signToken(user);
    res.cookie("educompass_token", token, cookieOptions);
    return res.json({ user, token });
  } catch (err) {
    return res.status(500).json({ error: "Login failed.", details: err.message });
  }
});

router.post("/logout", (_req, res) => {
  res.clearCookie("educompass_token", { ...cookieOptions, maxAge: 0 });
  return res.json({ message: "Logged out successfully." });
});

router.get("/me", requireAuth, (req, res) => {
  return res.json({ user: req.user });
});

router.put("/child-profile", requireAuth, async (req, res) => {
  try {
    const updated = await dataService.updateChildProfile(req.user._id, req.body || {});
    return res.json({ user: updated });
  } catch (err) {
    return res.status(500).json({ error: "Could not update child profile." });
  }
});

router.post("/shortlist/:schoolId", requireAuth, async (req, res) => {
  try {
    const shortlist = await dataService.toggleShortlist(req.user._id, req.params.schoolId);
    return res.json({ shortlist });
  } catch (err) {
    return res.status(500).json({ error: "Could not update shortlist." });
  }
});

export default router;
