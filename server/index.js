import { mongoStore } from "./config/database.js";
import { createApp } from "./app.js";
import { demoStore } from "./store.js";
const demo = process.argv.includes("--demo");
const port = Number(process.env.PORT || 3000);
async function start() {
  if (!demo && !process.env.MONGODB_URI) throw new Error();
  const store = demo ? demoStore() : await mongoStore(process.env.MONGODB_URI);
  const server = createApp(store, demo ? "Demo" : "MongoDB").listen(
    port,
    "127.0.0.1",
    () => console.log("Qualen at http://127.0.0.1:" + port),
  );
  for (const signal of ["SIGINT", "SIGTERM"])
    process.once(signal, () => server.close(() => store.close?.()));
}
start().catch(() => {
  console.error(
    "Cannot start Qualen. Check PORT and MONGODB_URI in .env and confirm MongoDB is available, or run npm run demo.",
  );
  process.exitCode = 1;
});
