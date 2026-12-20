import { Router } from "express";
import { controllers } from "../controllers/analysis.js";
import { query, input, validId } from "../middleware/validation.js";
export function routes(store, mode, lookup) {
  const r = Router(),
    c = controllers(store, mode, lookup);
  r.get("/health", c.health);
  r.post("/analyses", input(mode), c.create);
  r.get(["/analyses", "/history"], query, c.list);
  r.get("/analyses/:id", validId, c.detail);
  r.delete(["/analyses/:id", "/history/:id"], validId, c.remove);
  return r;
}
