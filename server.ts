import express from "express";
import cors from "cors";
import helmet from "helmet";
import { prisma } from "./db";
import bookRoutes from "./routes/bookRoutes";
import userRoutes from "./routes/userRoutes";
import { errorHandler } from "./middleware/errorhandler";
import { logger } from "./middleware/logger";

const PORT = Number(process.env.PORT) || 3001;
const CLIENT_URL = process.env.CLIENT_URL ?? "http://localhost:5173";

const app = express();
app.use(helmet(), cors({ origin: CLIENT_URL }), express.json(), logger);
app.get("/", (_req, res) => res.json({ name: "Library API", status: "ok" }));
app.use("/books", bookRoutes);
app.use("/users", userRoutes);
app.use(errorHandler);

prisma.$connect()
  .then(() => app.listen(PORT, () => console.log(`Library API: http://localhost:${PORT}`)))
  .catch(async (error) => {
    console.error("Could not start API:", error);
    await prisma.$disconnect();
  });
