import bcrypt from "bcryptjs";
import { prisma } from "../db";

const LIBRARIAN_EMAIL = "librarian@library.local";
const LIBRARIAN_PASSWORD = "Library123!";
const STUDENT_EMAIL = "student@library.local";
const STUDENT_PASSWORD = "Student123!";

async function seed() {
  const passwordHash = await bcrypt.hash(LIBRARIAN_PASSWORD, 10);
  const librarian = await prisma.user.upsert({
    where: { email: LIBRARIAN_EMAIL },
    update: { role: "LIBRARIAN", passwordHash },
    create: {
      firstName: "Library",
      lastName: "Admin",
      group: "Staff",
      email: LIBRARIAN_EMAIL,
      passwordHash,
      role: "LIBRARIAN",
    },
  });

  let student = await prisma.user.findUnique({
    where: { email: STUDENT_EMAIL },
  });
  if (!student)
    student = await prisma.user.create({
      data: {
        firstName: "Demo",
        lastName: "Student",
        group: "1A",
        email: STUDENT_EMAIL,
        passwordHash: await bcrypt.hash(STUDENT_PASSWORD, 10),
      },
    });

  if ((await prisma.book.count()) === 0) {
    await prisma.book.createMany({
      data: [
        {
          title: "The Little Prince",
          author: "Antoine de Saint-Exupery",
          available: 2,
        },
        { title: "Clean Code", author: "Robert C. Martin", available: 1 },
        { title: "1984", author: "George Orwell", available: 3 },
      ],
    });
  }

  if ((await prisma.loan.count()) === 0) {
    const book = await prisma.book.findFirst();
    if (book && book.available > 0) {
      const dueAt = new Date();
      dueAt.setDate(dueAt.getDate() - 1);
      await prisma.$transaction([
        prisma.book.update({
          where: { id: book.id },
          data: { available: { decrement: 1 } },
        }),
        prisma.loan.create({
          data: { userId: student.id, bookId: book.id, dueAt },
        }),
      ]);
    }
  }
  console.log(
    `Seeded librarian ${librarian.email}, demo student, books and a loan.`,
  );
}

seed()
  .catch((error) => {
    console.error(error);
    throw error;
  })
  .finally(() => prisma.$disconnect());
