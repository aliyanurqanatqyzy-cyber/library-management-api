import type { Request, Response } from "express";
import * as books from "../services/bookServices";

export async function list(req: Request, res: Response) {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));
  const items = await books.listBooks(String(req.query.search ?? ""), page, limit);
  res.json({ items, page, limit });
}

export async function get(req: Request, res: Response) {
  const book = await books.getBook(Number(req.params.id));
  if (!book) return void res.status(404).json({ message: "Book not found" });
  res.json(book);
}

export async function create(req: Request, res: Response) {
  res.status(201).json(await books.addBook(req.body));
}

export async function update(req: Request, res: Response) {
  res.json(await books.editBook(Number(req.params.id), req.body));
}

export async function remove(req: Request, res: Response) {
  await books.deleteBook(Number(req.params.id));
  res.sendStatus(204);
}
