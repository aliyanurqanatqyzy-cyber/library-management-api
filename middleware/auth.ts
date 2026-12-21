import type { RequestHandler } from "express";
import "dotenv/config";
import jwt from "jsonwebtoken";

export type TokenUser = { id: number; role: "STUDENT" | "LIBRARIAN" };
const JWT_SECRET = process.env.JWT_SECRET ?? "";
if (!JWT_SECRET) throw new Error("JWT_SECRET is not set. Copy .env.example to .env and fill it in.");

export const requireAuth: RequestHandler = (req, res, next) => {
  const token = req.headers.authorization?.replace(/^Bearer\s+/i, "");
  if (!token) return void res.status(401).json({ message: "Login required" });
  try {
    (req as typeof req & { user: TokenUser }).user = jwt.verify(token, JWT_SECRET) as TokenUser;
    next();
  } catch {
    res.status(401).json({ message: "Invalid token" });
  }
};

export const requireLibrarian: RequestHandler = (req, res, next) => {
  if ((req as typeof req & { user?: TokenUser }).user?.role !== "LIBRARIAN")
    return void res.status(403).json({ message: "Librarian access required" });
  next();
};

export const signToken = (user: TokenUser) => jwt.sign(user, JWT_SECRET, { expiresIn: "8h" });
