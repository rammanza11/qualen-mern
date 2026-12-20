import { it, expect } from "vitest";
import { MongoMemoryServer } from "mongodb-memory-server-core";
import { mongoStore } from "../server/config/database.js";
import { classify } from "../server/services/classification.js";
it("writes a snapshot and reads it after reconnecting", async () => {
  const db = await MongoMemoryServer.create();
  const uri = db.getUri("qualen_test");
  let store;
  try {
    store = await mongoStore(uri);
    const x = await store.add({
      name: "Oats",
      code: "0036000291452",
      ingredients: "oats",
      ...classify("oats"),
    });
    await store.close();
    store = await mongoStore(uri);
    expect((await store.find(x._id)).code).toBe("0036000291452");
    expect((await store.list({ q: "oat", limit: 1, page: 1 })).total).toBe(1);
    await store.remove(x._id);
    expect(await store.find(x._id)).toBeNull();
  } finally {
    await store?.close();
    await db.stop();
  }
}, 600000);
