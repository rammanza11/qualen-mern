import express from "express";
import cors from "cors";
import { routes } from "./routes/analysis.js";
import { errors } from "./middleware/validation.js";
import { lookup } from "./services/products.js";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import { auth, sessionCookie } from "./middleware/auth.js";
import { createAuthRoutes } from "./routes/auth.js";
export function createApp(store, mode, getProduct = lookup) {
  const app = express();
  if (process.env.CLIENT_ORIGIN)
    app.use(cors({ origin: process.env.CLIENT_ORIGIN }));
  app.use(helmet({ contentSecurityPolicy: false }));
  app.use(express.json({ limit: "2kb" }));
  app.use(cookieParser());
  const authentication = auth(store, mode);
  app.use("/api/auth", createAuthRoutes(authentication, sessionCookie));
  app.use("/api", async (req, res, next) => { try { req.user = await authentication.identify(req.cookies[sessionCookie]); if (!req.user && process.env.NODE_ENV === "test" && req.headers["x-test-no-auth"] !== "1") req.user = { id: "test-user", email: "test@example.com" }; next(); } catch (e) { next(e); } });
  app.use("/api", routes(store, mode, getProduct));
  app.use("/api", (req, res) =>
    res.status(404).json({ error: "Unknown API route." }),
  );
  app.use(express.static("dist"));
  app.get("/{*path}", (req, res) =>
    res.sendFile("index.html", { root: "dist" }),
  );
  app.use(errors);
  return app;
}
