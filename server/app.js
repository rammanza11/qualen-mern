import express from "express";
import cors from "cors";
import { routes } from "./routes/analysis.js";
import { errors } from "./middleware/validation.js";
import { lookup } from "./services/products.js";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import { auth, sessionCookie } from "./middleware/auth.js";
import { createAuthRoutes } from "./routes/auth.js";
import { rateLimit } from "express-rate-limit";

export function createApp(store, getProduct = lookup) {
  const app = express();
  const origin = process.env.CLIENT_ORIGIN;
  app.use(helmet());
  if (origin) {
    const url = new URL(origin);
    if (
      url.origin !== origin ||
      !["http:", "https:"].includes(url.protocol) ||
      (process.env.NODE_ENV === "production" && url.protocol !== "https:")
    )
      throw new Error("Invalid client origin");
    app.use(cors({ origin, credentials: true }));
  }
  app.use(express.json({ limit: "2kb" }));
  app.use(cookieParser());
  const authentication = auth(store);
  app.use("/api", async (req, res, next) => {
    res.set("Cache-Control", "no-store");
    if (
      req.method === "POST" &&
      !req.is("application/json") &&
      req.path !== "/auth/logout"
    )
      return res.status(415).json({ error: "Send a JSON request." });
    req.user = await authentication.identify(req.cookies[sessionCookie]);
    next();
  });
  const throttle = (limit) =>
    rateLimit({
      windowMs: 60000,
      limit,
      standardHeaders: true,
      legacyHeaders: false,
      message: { error: "Too many requests. Please try again later." },
    });
  app.post(["/api/auth/register", "/api/auth/login"], throttle(10));
  app.post("/api/analyses", throttle(30));
  app.use("/api/auth", createAuthRoutes(authentication, sessionCookie));
  app.use("/api", routes(store, getProduct));
  app.use((req, res) => res.status(404).json({ error: "Unknown API route." }));
  app.use(errors);
  return app;
}
