import mongoose from "mongoose";
import { schema } from "../models/Analysis.js";
import { userSchema } from "../models/User.js";
export async function mongoStore(uri) {
  const db = await mongoose
    .createConnection(uri, {
      serverSelectionTimeoutMS: 5000,
      bufferCommands: false,
    })
    .asPromise();
  const Analysis = db.model("Analysis", schema);
  const User = db.model("User", userSchema);
  const Session = db.model(
    "Session",
    new mongoose.Schema(
      {
        userId: {
          type: mongoose.Schema.Types.ObjectId,
          required: true,
          index: true,
        },
        tokenHash: { type: String, required: true, unique: true },
        expiresAt: { type: Date, required: true, expires: 0 },
      },
      { timestamps: true },
    ),
  );
  return {
    health: () => db.db.command({ ping: 1 }),
    add: async (item, owner) =>
      (await Analysis.create({ ...item, owner })).toObject(),
    find: (id, owner) => Analysis.findOne({ _id: id, owner }).lean(),
    remove: async (id, owner) =>
      Boolean(await Analysis.findOneAndDelete({ _id: id, owner })),
    async list({ q, verdict, grade, page, limit }, owner) {
      const filter = { owner };
      if (verdict) filter.verdict = verdict;
      if (grade === "na")
        filter.$or = [{ grade: "" }, { grade: { $exists: false } }];
      else if (grade) filter.grade = grade;
      if (q) {
        const literal = new RegExp(q.replace(/[^a-z0-9 ]/gi, "\\$&"), "i");
        filter.$and = [
          ...(filter.$and || []),
          { $or: [{ name: literal }, { code: literal }] },
        ];
      }
      const items = await Analysis.find(filter)
        .sort({ createdAt: -1, _id: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean();
      return { items, total: await Analysis.countDocuments(filter) };
    },
    async register(email, passwordHash) {
      return (await User.create({ email, passwordHash })).toObject();
    },
    findUserByEmail(email) {
      return User.findOne({ email }).select("+passwordHash").lean();
    },
    saveSession(userId, tokenHash, expiresAt) {
      return Session.create({ userId, tokenHash, expiresAt });
    },
    async findSession(tokenHash) {
      const session = await Session.findOne({
        tokenHash,
        expiresAt: { $gt: new Date() },
      }).lean();
      if (!session) return null;
      const user = await User.findById(session.userId).select("email").lean();
      return user ? { id: user._id.toString(), email: user.email } : null;
    },
    removeSession(tokenHash) {
      return Session.deleteOne({ tokenHash });
    },
    close: () => db.close(),
  };
}
