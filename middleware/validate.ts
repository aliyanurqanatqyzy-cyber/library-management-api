import type { RequestHandler } from "express";
import { bookSchema, credentialsSchema, registrationSchema } from "../schemas";

export const validateId: RequestHandler = (req, res, next) => {
  const id = Number(req.params.id ?? req.params.loanId);
  if (!Number.isInteger(id) || id < 1) return void res.status(400).json({ message: "Invalid id" });
  next();
};

const check = (schema: { safeParse: (value: unknown) => any }): RequestHandler => (req, res, next) => {
  const result = schema.safeParse(req.body);
  if (!result.success) return void res.status(400).json({ message: "Invalid request fields" });
  req.body = result.data;
  next();
};

export const validateBook = check(bookSchema);
export const validateCredentials = check(credentialsSchema);
export const validateRegistration = check(registrationSchema);
