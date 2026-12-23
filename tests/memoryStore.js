import { Types } from "mongoose";
export function memoryStore() {
  const records = new Map();
  const users = new Map(),
    sessions = new Map();
  return {
    health: () => true,
    register: async (email, passwordHash) => {
      if ([...users.values()].some((x) => x.email === email)) {
        const e = new Error();
        e.code = 11000;
        throw e;
      }
      const u = { id: new Types.ObjectId().toString(), email, passwordHash };
      users.set(u.id, u);
      return u;
    },
    findUserByEmail: async (email) =>
      [...users.values()].find((x) => x.email === email),
    saveSession: async (userId, tokenHash, expiresAt) =>
      sessions.set(tokenHash, { userId, expiresAt }),
    findSession: async (tokenHash) => {
      const s = sessions.get(tokenHash);
      if (!s || s.expiresAt <= new Date()) return null;
      const u = users.get(s.userId);
      return u && { id: u.id, email: u.email };
    },
    removeSession: async (tokenHash) => sessions.delete(tokenHash),
    add: (item, owner) => {
      const _id = new Types.ObjectId().toString();
      const record = { ...item, owner, _id, createdAt: new Date() };
      records.set(_id, record);
      if (records.size > 50) records.delete(records.keys().next().value);
      return record;
    },
    find: (id, owner) => {
      const x = records.get(id);
      return x?.owner === owner ? x : null;
    },
    remove: (id, owner) => {
      const x = records.get(id);
      return Boolean(x?.owner === owner && records.delete(id));
    },
    list: ({ q, verdict, grade, page, limit }, owner) => {
      const all = [...records.values()]
        .reverse()
        .filter(
          (x) =>
            (!verdict || x.verdict === verdict) &&
            (!grade || (grade === "na" ? !x.grade : x.grade === grade)) &&
            x.owner === owner &&
            [x.name, x.code || ""].some((s) =>
              s.toLowerCase().includes(q.toLowerCase()),
            ),
        );
      return {
        items: all.slice((page - 1) * limit, page * limit),
        total: all.length,
      };
    },
  };
}
