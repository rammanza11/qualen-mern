import { Router } from "express";
import { controllers } from "../controllers/analysis.js";
import { query, input, validId } from "../middleware/validation.js";
import { requireUser } from "../middleware/auth.js";
export function routes(store, mode, lookup) {
  const r = Router(),
    c = controllers(store, mode, lookup);
  r.get("/health", c.health);
  r.post("/analyses", requireUser, input(mode), c.create);
  r.get(["/analyses", "/history"], requireUser, query, c.list);
  r.get("/analyses/:id", requireUser, validId, c.detail);
  r.delete(["/analyses/:id", "/history/:id"], requireUser, validId, c.remove);
  return r;
}
