import express from "express";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { createApp } from "./app.ts";
import { openDb } from "./db.ts";

const port = Number(process.env.PORT ?? 3001);
const dbPath = process.env.DB_PATH ?? "data/cafe-review.db";

const app = createApp(openDb(dbPath));

// After `npm run build`, serve the built web app from the same server.
const distDir = fileURLToPath(new URL("../../web/dist", import.meta.url));
if (existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get(/^(?!\/api).*/, (_req, res) => res.sendFile("index.html", { root: distDir }));
}

app.listen(port, () => {
  console.log(`Cafe Review API listening on http://localhost:${port} (db: ${dbPath})`);
});
