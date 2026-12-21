import type { Request, Response } from "express";
import * as books from "../services/bookServices";
import type { TokenUser } from "../middleware/auth";

const userId = (req: Request) => (req as Request & { user: TokenUser }).user.id;

export async function take(req: Request, res: Response) {
  const loan = await books.takeBook(Number(req.params.id), userId(req));
  if (!loan) return void res.status(409).json({ message: "No copies available" });
  res.status(201).json(loan);
}

export async function returnLoan(req: Request, res: Response) {
  const returned = await books.returnBook(Number(req.params.loanId), userId(req));
  if (!returned) return void res.status(404).json({ message: "Active loan not found" });
  res.json({ message: "Book returned" });
}
