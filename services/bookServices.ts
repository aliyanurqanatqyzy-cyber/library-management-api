import { prisma } from "../db";

const LOAN_DAYS = 14;
export type BookData = { title: string; author: string; available?: number; imageUrl?: string };

export const listBooks = (search = "", page = 1, limit = 20) => prisma.book.findMany({
  where: { OR: [
    { title: { contains: search, mode: "insensitive" } },
    { author: { contains: search, mode: "insensitive" } },
  ] },
  orderBy: { title: "asc" }, skip: (page - 1) * limit, take: limit,
});

export const getBook = (id: number) => prisma.book.findUnique({ where: { id } });
export const addBook = (data: BookData) => prisma.book.create({ data });
export const editBook = (id: number, data: BookData) => prisma.book.update({ where: { id }, data });
export const deleteBook = (id: number) => prisma.book.delete({ where: { id } });

export const takeBook = (bookId: number, userId: number) => prisma.$transaction(async (db) => {
  const changed = await db.book.updateMany({ where: { id: bookId, available: { gt: 0 } }, data: { available: { decrement: 1 } } });
  if (!changed.count) return null;
  const dueAt = new Date();
  dueAt.setDate(dueAt.getDate() + LOAN_DAYS);
  return db.loan.create({ data: { bookId, userId, dueAt } });
});

export const returnBook = (loanId: number, userId: number) => prisma.$transaction(async (db) => {
  const loan = await db.loan.findFirst({ where: { id: loanId, userId, returnedAt: null } });
  if (!loan) return false;
  const result = await db.loan.updateMany({ where: { id: loanId, returnedAt: null }, data: { returnedAt: new Date() } });
  if (!result.count) return false;
  await db.book.update({ where: { id: loan.bookId }, data: { available: { increment: 1 } } });
  return true;
});
