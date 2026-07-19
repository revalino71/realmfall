import "dotenv/config";
import express from "express";
import cors from "cors";
import { createServer } from "http";
import { Server } from "@colyseus/core";
import { WebSocketTransport } from "@colyseus/ws-transport";
import { WorldRoom } from "./rooms/WorldRoom.js";
import { initDb, dbDialect } from "./db/init.js";
import { ensureDevAdmin, isDevSkipAuth } from "./dev/admin.js";
import authRouter from "./api/auth.js";
import charactersRouter from "./api/characters.js";
import retentionRouter from "./api/retention.js";
import shopRouter from "./api/shop.js";
import webhooksRouter from "./api/webhooks.js";

const PORT = Number(process.env.PORT || 2567);
const app = express();
const clientUrl = process.env.CLIENT_URL || "http://localhost:5173";
const corsOrigins = [
  ...clientUrl.split(",").map((o) => o.trim()).filter(Boolean),
  "http://localhost:5173",
  "http://localhost:5174",
  "http://127.0.0.1:5173",
  "http://127.0.0.1:5174",
  "https://realmfall.pages.dev",
];
app.use(cors({ origin: corsOrigins, credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/health", (_req, res) => res.json({ ok: true, game: "Realmfall", db: dbDialect }));
app.use("/api/auth", authRouter);
app.use("/api/characters", charactersRouter);
app.use("/api/retention", retentionRouter);
app.use("/api/shop", shopRouter);
app.use("/webhooks", webhooksRouter);

const httpServer = createServer(app);
const gameServer = new Server({ transport: new WebSocketTransport({ server: httpServer }) });
gameServer.define("world", WorldRoom);

initDb().then(async () => {
  if (isDevSkipAuth()) {
    await ensureDevAdmin();
    console.log("Dev mode: auto-login enabled (admin@realmfall.local, 999999 gems)");
  }
  httpServer.listen(PORT, () => {
    console.log(`Realmfall server listening on http://localhost:${PORT} (${dbDialect})`);
  });
}).catch((err) => {
  console.error("Database init failed:", err);
  process.exit(1);
});
