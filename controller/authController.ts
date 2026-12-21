import type { Request, Response } from "express";
import bcrypt from "bcryptjs";
import { findByEmail, getDebtors, getProfile, registerUser } from "../services/userServices";
import { signToken, type TokenUser } from "../middleware/auth";

const userId = (req: Request) => (req as Request & { user: TokenUser }).user.id;

export async function register(req: Request, res: Response) {
  const { firstName, lastName, group, email, password } = req.body;
  const user = await registerUser({
    firstName, lastName, group, email,
    passwordHash: await bcrypt.hash(password, 10),
  });
  res.status(201).json({ id: user.id, email: user.email, role: user.role });
}

export async function login(req: Request, res: Response) {
  const user = await findByEmail(req.body.email);
  if (!user?.passwordHash || !(await bcrypt.compare(req.body.password, user.passwordHash)))
    return void res.status(401).json({ message: "Email or password is incorrect" });
  res.json({ token: signToken({ id: user.id, role: user.role }), user: { id: user.id, email: user.email, role: user.role } });
}

export async function profile(req: Request, res: Response) {
  const user = await getProfile(userId(req));
  if (!user) return void res.status(404).json({ message: "User not found" });
  res.json({ ...user, activeLoanCount: user.loans.length });
}

export async function debtors(_req: Request, res: Response) {
  res.json((await getDebtors()).map((loan) => ({ ...loan, overdue: true })));
}
