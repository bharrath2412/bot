/**
 * Local development database: a real PostgreSQL engine (PGlite, Postgres
 * compiled to WASM) exposed over the standard wire protocol on 127.0.0.1.
 *
 * Lets you run the app locally without installing PostgreSQL:
 *
 *   npm run db:dev          # starts postgres-compatible server on :5432
 *   npm run dev             # in another terminal
 *
 * Data persists in .pglite-dev/ (gitignored). Set PG_PORT to change the port.
 * This is for local development only — production uses a managed PostgreSQL
 * via DATABASE_URL (see DEPLOY.md).
 */
import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";

const port = Number(process.env.PG_PORT ?? 5432);

const db = await PGlite.create({ dataDir: ".pglite-dev" });
await db.waitReady;

const server = new PGLiteSocketServer({
  db,
  port,
  host: "127.0.0.1",
  // Match the app's pg Pool default (max 10). Queries from all connections
  // are multiplexed sequentially onto the single PGlite instance.
  maxConnections: 10,
});
await server.start();

console.log(`[dev-db] postgres-compatible server listening on 127.0.0.1:${port}`);
console.log(`[dev-db] connect with: postgresql://postgres:postgres@127.0.0.1:${port}/postgres`);

for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, async () => {
    console.log(`[dev-db] received ${signal}, shutting down`);
    await server.stop();
    await db.close();
    process.exit(0);
  });
}
