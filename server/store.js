import { Types } from "mongoose";
export function demoStore() {
  const records = new Map();
  return {
    health: () => true,
    add: (item) => {
      const _id = new Types.ObjectId().toString();
      const record = { ...item, _id, createdAt: new Date() };
      records.set(_id, record);
      if (records.size > 50) records.delete(records.keys().next().value);
      return record;
    },
    find: (id) => records.get(id),
    remove: (id) => records.delete(id),
    list: ({ q, verdict, page, limit }) => {
      const all = [...records.values()]
        .reverse()
        .filter(
          (x) =>
            (!verdict || x.verdict === verdict) &&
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
