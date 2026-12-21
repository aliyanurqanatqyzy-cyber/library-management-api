import { prisma } from "../db";

export const registerUser = (data: { firstName: string; lastName: string; group: string; email: string; passwordHash: string }) => prisma.user.create({ data });
export const findByEmail = (email: string) => prisma.user.findUnique({ where: { email } });

export const getProfile = (id: number) => prisma.user.findUnique({
  where: { id },
  select: {
    id: true, firstName: true, lastName: true, group: true, email: true, role: true,
    loans: { where: { returnedAt: null }, include: { book: true }, orderBy: { dueAt: "asc" } },
  },
});

export const getDebtors = () => prisma.loan.findMany({
  where: { returnedAt: null, dueAt: { lt: new Date() } },
  select: {
    id: true, borrowedAt: true, dueAt: true,
    user: { select: { id: true, firstName: true, lastName: true, group: true, email: true } },
    book: true,
  },
  orderBy: { dueAt: "asc" },
});
