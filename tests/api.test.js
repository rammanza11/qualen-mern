import { it, expect, vi } from "vitest";
import { lookup } from "../server/services/products.js";
import request from "supertest";
import { demoStore } from "../server/store.js";
import { createApp } from "../server/app.js";
import { ApiError } from "../server/analysis.js";
const barcode = "3017620422003";
it("rejects demo samples in MongoDB mode before lookup or storage", async () => {
  const add = vi.fn();
  const get = vi.fn();
  await request(createApp({ add }, "MongoDB", get))
    .post("/api/analyses")
    .send({ sample: "orange" })
    .expect(400, { error: "Invalid sample." });
  expect(get).not.toHaveBeenCalled();
  expect(add).not.toHaveBeenCalled();
});

it("returns a safe 429 without saving a throttled lookup", async () => {
  const add = vi.fn();
  const upstream = vi.fn(
    async () => new Response("internal details", { status: 429 }),
  );
  await request(createApp({ add }, "MongoDB", (code) => lookup(code, upstream)))
    .post("/api/analyses")
    .send({ barcode })
    .expect(429, { error: "Too many lookups. Please try again later." });
  expect(upstream).toHaveBeenCalledTimes(1);
  expect(add).not.toHaveBeenCalled();
});

it("rejects repeated page parameters before querying history", async () => {
  const list = vi.fn();
  await request(createApp({ list }, "MongoDB"))
    .get("/api/history?page=1&page=2")
    .expect(400, { error: "Invalid history filters." });
  expect(list).not.toHaveBeenCalled();
});

const api = (
  get = async (code) => ({ name: "Oats", code, ingredients: "oats" }),
  store = demoStore(),
) => request(createApp(store, "Demo", get));
it("checks health", async () => {
  await api().get("/api/health").expect(200);
});
it("registers, isolates analysis history and revokes sessions on logout", async () => {
  const store = demoStore();
  const app = createApp(store, "Demo", async (code) => ({ name: "Oats", code, ingredients: "oats" }));
  const alice = request.agent(app), bob = request.agent(app);
  await alice.post("/api/auth/register").send({ email: "alice@example.com", password: "correct horse battery" }).expect(201);
  await bob.post("/api/auth/register").send({ email: "bob@example.com", password: "another secure password" }).expect(201);
  const { body } = await alice.post("/api/analyses").send({ barcode }).expect(201);
  expect((await bob.get("/api/history").expect(200)).body.total).toBe(0);
  await bob.get(`/api/analyses/${body._id}`).expect(404);
  await bob.delete(`/api/analyses/${body._id}`).expect(404);
  await alice.post("/api/auth/logout").expect(204);
  await alice.get("/api/history").set("x-test-no-auth", "1").expect(401);
});
it.each([null, 123, "1234", "3017620422004"])(
  "rejects invalid %s",
  async (barcode) => {
    await api().post("/api/analyses").send({ barcode }).expect(400);
  },
);
it.each([404, 502, 504])("reports upstream %s", async (status) => {
  await api(async () => {
    throw new ApiError(status, "unavailable");
  })
    .post("/api/analyses")
    .send({ barcode })
    .expect(status);
});
it("marks incomplete data", async () => {
  const r = await api(async () => ({ name: "unknown" }))
    .post("/api/analyses")
    .send({ barcode })
    .expect(201);
  expect(r.body.verdict).toBe("Insufficient Data");
});
it("creates, filters, reads and deletes a snapshot", async () => {
  const a = api(),
    path = "/api/analyses";
  const { body } = await a.post(path).send({ barcode }).expect(201);
  await a.post(path).send({ sample: "orange" }).expect(201);
  expect((await a.get(path + "?q=oat&verdict=Eat%20It")).body.items).toEqual([
    body,
  ]);
  expect((await a.get(path + "?page=2&limit=1")).body.items).toEqual([body]);
  const url = path + "/" + body._id;
  await a.get(url).expect(200, body);
  await a.delete(url).expect(204);
  await a.get(url).expect(404);
});
it.each(["/bad", "?limit=100", "?page=0", "?verdict=bad"])(
  "rejects %s",
  async (suffix) => {
    await api()
      .get("/api/analyses" + suffix)
      .expect(400);
  },
);
it("hides storage errors", async () => {
  const r = await api(undefined, {
    add: () => {
      throw Error("private");
    },
  })
    .post("/api/analyses")
    .send({ barcode })
    .expect(503);
  expect(r.text).not.toContain("private");
});
