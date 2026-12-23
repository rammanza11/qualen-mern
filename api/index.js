import { createApp } from "../server/app.js";
import { mongoStore } from "../server/config/database.js";
import { sessionSecret } from "../server/middleware/auth.js";

async function initialize() {
  sessionSecret();
  if (!process.env.MONGODB_URI) throw new Error("Missing MongoDB configuration");
  const store = await mongoStore(process.env.MONGODB_URI);
  try {
    const app = createApp(store);
    // Use the client address forwarded by Vercel for Express rate limits.
    app.set("trust proxy", 1);
    return app;
  } catch (error) {
    await store.close();
    throw error;
  }
}

// Concurrent requests on a warm instance share one connection pool.
let appPromise;

export default async function handler(req, res) {
  appPromise ??= initialize().catch((error) => {
    appPromise = undefined;
    console.error("Qualen API initialization failed", error.name);
    return null;
  });
  const app = await appPromise;
  if (!app) {
    res.writeHead(503, {
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
    });
    return res.end(JSON.stringify({ error: "API temporarily unavailable." }));
  }
  return app(req, res);
}
