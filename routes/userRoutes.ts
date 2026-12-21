import { Router } from "express";
import * as auth from "../controller/authController";
import { returnLoan } from "../controller/loanController";
import { requireAuth, requireLibrarian } from "../middleware/auth";
import { validateCredentials, validateId, validateRegistration } from "../middleware/validate";

const router = Router();
router.post("/register", validateRegistration, auth.register);
router.post("/login", validateCredentials, auth.login);
router.get("/me", requireAuth, auth.profile);
router.get("/debtors", requireAuth, requireLibrarian, auth.debtors);
router.post("/loans/:loanId/return", requireAuth, validateId, returnLoan);
export default router;
