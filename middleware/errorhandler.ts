import type { ErrorRequestHandler } from "express";
import { HttpError } from "../utils/httpError";

export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error instanceof HttpError) return void res.status(error.status).json({ message: error.message });
  const code = (error as { code?: string }).code;
  if (code === "P2025") return void res.status(404).json({ message: "Not found" });
  if (code === "P2002" || code === "P2003") return void res.status(409).json({ message: "Conflict" });
  console.error(error);
  res.status(500).json({ message: "Internal server error" });
};
