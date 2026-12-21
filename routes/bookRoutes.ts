import { Router } from "express";
import * as books from "../controller/bookController";
import * as loans from "../controller/loanController";
import { requireAuth, requireLibrarian } from "../middleware/auth";
import { validateBook, validateId } from "../middleware/validate";

const router = Router();
router.get("/", books.list);
router.get("/:id", validateId, books.get);
router.post("/", requireAuth, requireLibrarian, validateBook, books.create);
router.put("/:id", requireAuth, requireLibrarian, validateId, validateBook, books.update);
router.delete("/:id", requireAuth, requireLibrarian, validateId, books.remove);
router.post("/:id/take", requireAuth, validateId, loans.take);
export default router;
