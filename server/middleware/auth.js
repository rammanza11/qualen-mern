import crypto from "node:crypto";
import jwt from "jsonwebtoken";
import { ApiError } from "../analysis.js";

export const sessionCookie = "qualen_session";
const hash = (value) => crypto.createHash("sha256").update(value).digest("hex");
export const cookieOptions = (maxAge) => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict",
  path: "/api",
  ...(maxAge ? { maxAge } : {}),
});
export function sessionSecret() {
  const secret = process.env.SESSION_SECRET;
  if (
    secret &&
    secret !== "replace-with-a-long-random-secret" &&
    secret.trim().length >= 32
  )
    return secret;
  throw new Error("SESSION_SECRET is required.");
}
export function auth(store) {
  const secret = sessionSecret();
  return {
    async register(email, password) {
      if (
        typeof email !== "string" ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
        email.length > 254 ||
        typeof password !== "string" ||
        password.length < 3 ||
        password.length > 200
      )
        throw new ApiError(
          400,
          "Enter a valid email and a password of 3 to 200 characters.",
        );
      try {
        const passwordHash = await import("bcryptjs").then(({ default: b }) =>
          b.hash(password, 12),
        );
        return await store.register(email.trim().toLowerCase(), passwordHash);
      } catch (e) {
        if (e.code === 11000)
          throw new ApiError(409, "An account with that email already exists.");
        throw e;
      }
    },
    async login(email, password) {
      const user =
        typeof email === "string"
          ? await store.findUserByEmail(email.trim().toLowerCase())
          : null;
      const bcrypt = await import("bcryptjs").then(({ default: b }) => b);
      if (
        !user ||
        typeof password !== "string" ||
        !(await bcrypt.compare(password, user.passwordHash))
      )
        throw new ApiError(401, "Email or password is incorrect.");
      return user;
    },
    async issue(user) {
      const token = jwt.sign(
        { sub: String(user.id || user._id), email: user.email },
        secret,
        { expiresIn: "7d", issuer: "qualen", jwtid: crypto.randomUUID() },
      );
      await store.saveSession(
        String(user.id || user._id),
        hash(token),
        new Date(Date.now() + 7 * 86400000),
      );
      return token;
    },
    async identify(token) {
      if (!token) return null;
      try {
        jwt.verify(token, secret, { issuer: "qualen" });
        return store.findSession(hash(token));
      } catch {
        return null;
      }
    },
    revoke: (token) =>
      token ? store.removeSession(hash(token)) : Promise.resolve(),
  };
}
export function requireUser(req, res, next) {
  if (!req.user) throw new ApiError(401, "Sign in to continue.");
  next();
}
