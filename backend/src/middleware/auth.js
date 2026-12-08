import jwt from "jsonwebtoken";
import { dataService } from "../services/dataService.js";

const JWT_SECRET = process.env.JWT_SECRET || "educompass_dev_super_secret_change_in_production";

export function signToken(user) {
  return jwt.sign(
    { id: String(user._id), email: user.email, role: user.role || "parent" },
    JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
  );
}

export function extractToken(req) {
  if (req.cookies?.educompass_token) return req.cookies.educompass_token;
  const auth = req.headers.authorization;
  if (auth && auth.startsWith("Bearer ")) return auth.slice(7);
  return null;
}

export async function requireAuth(req, res, next) {
  try {
    const token = extractToken(req);
    if (!token) {
      return res.status(401).json({ error: "Authentication required. Please sign in." });
    }
    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await dataService.findUserById(decoded.id);
    if (!user) {
      return res.status(401).json({ error: "Session expired or user not found." });
    }
    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ error: "Invalid or expired authentication token." });
  }
}

export async function optionalAuth(req, _res, next) {
  try {
    const token = extractToken(req);
    if (token) {
      const decoded = jwt.verify(token, JWT_SECRET);
      req.user = await dataService.findUserById(decoded.id);
    }
  } catch {
    req.user = null;
  }
  next();
}
