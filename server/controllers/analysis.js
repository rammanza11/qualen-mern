import { analyze } from "../services/analysis.js";
import { ApiError } from "../analysis.js";
export function controllers(store, mode, lookup) {
  return {
    health: async (req, res) => {
      await store.health();
      res.json({
        mode,
        status: "ok",
        database: mode === "Demo" ? "memory" : "connected",
      });
    },
    create: async (req, res) =>
      res.status(201).json(await analyze(req.input, lookup, store, req.user.id)),
    list: async (req, res) =>
      res.json({ mode, ...(await store.list(req.filters, req.user.id)) }),
    detail: async (req, res) => {
      const item = await store.find(req.params.id, req.user.id);
      if (!item) throw new ApiError(404, "Analysis not found.");
      res.json(item);
    },
    remove: async (req, res) => {
      if (!(await store.remove(req.params.id, req.user.id)))
        throw new ApiError(404, "Analysis already removed.");
      res.sendStatus(204);
    },
  };
}
