import { it, expect, vi } from "vitest";
import { lookup } from "../server/services/products.js";
import request from "supertest";
import { memoryStore } from "./memoryStore.js";
import { createApp } from "../server/app.js";
import { ApiError } from "../server/analysis.js";
process.env.SESSION_SECRET = "isolated-test-session-secret-000000";
function authenticated(store, get) {
  const app = createApp({ ...memoryStore(), ...store }, get);
  const agent = request.agent(app);
  const ready = agent
    .post("/api/auth/register")
    .send({
      email: "test@example.com",
      password: "test password",
    })
    .expect(201)
    .then(() => agent);
  return ready;
}
const barcode = "3017620422003";
it("rejects unsupported sample fields before lookup or storage", async () => {
  const add = vi.fn();
  const get = vi.fn();
  await (
    await authenticated({ add }, get)
  )
    .post("/api/analyses")
    .send({ sample: "orange" })
    .expect(400, { error: "Invalid analysis request." });
  expect(get).not.toHaveBeenCalled();
  expect(add).not.toHaveBeenCalled();
});

it("returns a safe 429 without saving a throttled lookup", async () => {
  const add = vi.fn();
  const upstream = vi.fn(
    async () => new Response("internal details", { status: 429 }),
  );
  await (
    await authenticated({ add }, (code) => lookup(code, upstream))
  )
    .post("/api/analyses")
    .send({ barcode })
    .expect(429, { error: "Too many lookups. Please try again later." });
  expect(upstream).toHaveBeenCalledTimes(1);
  expect(add).not.toHaveBeenCalled();
});

it("rejects repeated page parameters before querying history", async () => {
  const list = vi.fn();
  await (
    await authenticated({ list })
  )
    .get("/api/history?page=1&page=2")
    .expect(400, { error: "Invalid history filters." });
  expect(list).not.toHaveBeenCalled();
});

const api = (
  get = async (code) => ({
    name: code === barcode ? "Oats" : "Milk",
    code,
    ingredients: "oats",
  }),
  store = memoryStore(),
) => authenticated(store, get);
it("checks health", async () => {
  await (await api()).get("/api/health").expect(200);
});
it("registers, isolates analysis history and revokes sessions on logout", async () => {
  const store = memoryStore();
  const app = createApp(store, async (code) => ({
    name: "Oats",
    code,
    ingredients: "oats",
  }));
  const alice = request.agent(app),
    bob = request.agent(app);
  await alice
    .post("/api/auth/register")
    .send({ email: "alice@example.com", password: "correct horse battery" })
    .expect(201);
  await bob
    .post("/api/auth/register")
    .send({ email: "bob@example.com", password: "another secure password" })
    .expect(201);
  const { body } = await alice
    .post("/api/analyses")
    .send({ barcode })
    .expect(201);
  expect((await bob.get("/api/history").expect(200)).body.total).toBe(0);
  await bob.get(`/api/analyses/${body._id}`).expect(404);
  await bob.delete(`/api/analyses/${body._id}`).expect(404);
  await alice.post("/api/auth/logout").expect(204);
  await alice.get("/api/history").expect(401);
});
it.each([null, 123, "1234", "3017620422004"])(
  "rejects invalid %s",
  async (barcode) => {
    await (await api()).post("/api/analyses").send({ barcode }).expect(400);
  },
);
it.each([404, 502, 504])("reports upstream %s", async (status) => {
  await (
    await api(async () => {
      throw new ApiError(status, "unavailable");
    })
  )
    .post("/api/analyses")
    .send({ barcode })
    .expect(status);
});
it("marks incomplete data", async () => {
  const r = await (
    await api(async () => ({ name: "unknown" }))
  )
    .post("/api/analyses")
    .send({ barcode })
    .expect(201);
  expect(r.body.verdict).toBe("Insufficient Data");
});
it("creates, filters, reads and deletes a snapshot", async () => {
  const a = await api(),
    path = "/api/analyses";
  const { body } = await a.post(path).send({ barcode }).expect(201);
  await a.post(path).send({ barcode: "8901262010016" }).expect(201);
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
    await (await api()).get("/api/analyses" + suffix).expect(400);
  },
);
it("hides storage errors", async () => {
  const r = await (
    await api(undefined, {
      add: () => {
        throw Error("private");
      },
    })
  )
    .post("/api/analyses")
    .send({ barcode })
    .expect(503);
  expect(r.text).not.toContain("private");
});
it("accepts 3-character passwords with any combination and rejects shorter ones", async () => {
  const app = createApp(memoryStore(), async (code) => ({
    name: "Oats",
    code,
    ingredients: "oats",
  }));
  const agent = request.agent(app);
  await agent
    .post("/api/auth/register")
    .send({ email: "short@example.com", password: "12" })
    .expect(400);
  await agent
    .post("/api/auth/register")
    .send({ email: "short@example.com", password: "123" })
    .expect(201);
  await agent
    .post("/api/auth/login")
    .send({ email: "short@example.com", password: "123" })
    .expect(200);
});
