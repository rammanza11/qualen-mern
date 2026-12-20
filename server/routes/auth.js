import { Router } from "express";
import { ApiError } from "../analysis.js";
import { cookieOptions } from "../middleware/auth.js";

export function createAuthRoutes(authentication, cookieName) {
  const router = Router();
  router.post("/register", async (req, res) => {
    const { email, password } = req.body || {};
    const user = await authentication.register(email, password);
    const token = await authentication.issue(user);
    res.cookie(cookieName, token, cookieOptions(7 * 86400000)).status(201).json({ user: { email: user.email } });
  });
  router.post("/login", async (req, res) => {
    const { email, password } = req.body || {};
    const user = await authentication.login(email, password);
    const token = await authentication.issue(user);
    res.cookie(cookieName, token, cookieOptions(7 * 86400000)).json({ user: { email: user.email } });
  });
  router.post("/logout", async (req, res) => {
    await authentication.revoke(req.cookies[cookieName]);
    res.clearCookie(cookieName, cookieOptions()).sendStatus(204);
  });
  router.get("/me", (req, res) => {
    if (!req.user) throw new ApiError(401, "Sign in to continue.");
    res.json({ user: req.user });
  });
  return router;
}
