import { once } from "node:events";
import { mongoStore } from "./config/database.js";
import { createApp } from "./app.js";
import { sessionSecret } from "./middleware/auth.js";

const host =
  process.env.HOST ||
  (process.env.NODE_ENV === "production" ? "0.0.0.0" : "127.0.0.1");
const port = Number(process.env.PORT || 3000);
async function start() {
  if (
    !process.env.MONGODB_URI ||
    !Number.isInteger(port) ||
    port < 1 ||
    port > 65535
  )
    throw new Error("Invalid configuration");
  sessionSecret();
  const store = await mongoStore(process.env.MONGODB_URI);
  try {
    const server = createApp(store).listen(port, host);
    await once(server, "listening");
    console.log("Qualen API listening on", host, port);
    for (const signal of ["SIGINT", "SIGTERM"])
      process.once(signal, () => server.close(() => store.close()));
  } catch (error) {
    await store.close();
    throw error;
  }
}
start().catch((error) => {
  console.error(
    error.code === "EADDRINUSE"
      ? "API port already in use."
      : error.name === "MongooseServerSelectionError"
        ? "MongoDB connection failed. Check the URI, Atlas network access, database credentials and TLS connectivity."
      : "Cannot start Qualen. Check HOST, PORT, CLIENT_ORIGIN, SESSION_SECRET and MongoDB connectivity.",
  );
  process.exitCode = 1;
});
