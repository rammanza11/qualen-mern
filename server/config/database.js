import mongoose from "mongoose";
import { schema } from "../models/Analysis.js";
export async function mongoStore(uri) {
  const db = await mongoose
    .createConnection(uri, {
      serverSelectionTimeoutMS: 5000,
      bufferCommands: false,
    })
    .asPromise();
  const Analysis = db.model("Analysis", schema);
  return {
    health: () => db.db.command({ ping: 1 }),
    add: (item) => Analysis.create(item),
    find: (id) => Analysis.findById(id).lean(),
    remove: (id) => Analysis.findByIdAndDelete(id),
    async list({ q, verdict, page, limit }) {
      const filter = {};
      if (verdict) filter.verdict = verdict;
      if (q) {
        const literal = new RegExp(q.replace(/[^a-z0-9 ]/gi, "\\$&"), "i");
        filter.$or = [{ name: literal }, { code: literal }];
      }
      const items = await Analysis.find(filter)
        .sort({ createdAt: -1, _id: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean();
      return { items, total: await Analysis.countDocuments(filter) };
    },
    close: () => db.close(),
  };
}
