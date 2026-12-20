import express from "express";
import cors from "cors";
import { routes } from "./routes/analysis.js";
import { errors } from "./middleware/validation.js";
import { lookup } from "./services/products.js";
export function createApp(store, mode, getProduct = lookup) {
  const app = express();
  if (process.env.CLIENT_ORIGIN)
    app.use(cors({ origin: process.env.CLIENT_ORIGIN }));
  app.use(express.json({ limit: "2kb" }));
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
