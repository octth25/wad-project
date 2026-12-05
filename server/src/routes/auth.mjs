import { Router } from "express";
import { createAuth, issueToken } from "../middleware/auth.mjs";
import { HttpError, invalid } from "../middleware/errors.mjs";
import { verifyPassword } from "../services/passwords.mjs";
import { requiredText } from "../validation.mjs";

export function createAuthRouter({ pool, config }) {
  const router = Router({ caseSensitive: true });
  const { authenticate } = createAuth({ pool, config });
  router.post("/auth/login", async (req, res) => {
    const { email, password } = req.body ?? {};
    const fields = {};
    requiredText(fields, { email }, "email", 254);
    if (typeof password !== "string" || !password.length || password.length > 128) {
      fields.password = "Enter a password with 1–128 characters.";
    }
    invalid(fields);
    const {
      rows: [account],
    } = await pool.query(
      "SELECT id, name, email, role, password_hash FROM users WHERE email = $1",
      [email.trim().toLowerCase()],
    );
    if (!(await verifyPassword(password, account?.password_hash)) || !account) {
      throw new HttpError(401, "INVALID_CREDENTIALS", "Check the email and password.");
    }
    const { id, name, role } = account;
    const user = { id, name, email: account.email, role };
    res.json({ token: issueToken(user, config), user });
  });
  router.get("/auth/me", authenticate, (req, res) => res.json({ user: req.user }));
  return router;
}
