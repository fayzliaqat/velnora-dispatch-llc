import { randomBytes } from "node:crypto";
import { writeFileSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import postgres from "postgres";
const key = () => randomBytes(32).toString("hex");
if (!existsSync(".env.local"))
  writeFileSync(
    ".env.local",
    `POSTGRES_PASSWORD=${key()}
DATABASE_URL=postgres://dispatch:${key()}@127.0.0.1:55439/postgres
ADMIN_KEY=${key()}
SITE_URL=http://localhost:3000
LOCAL_ONLY=true
`,
    { flag: "wx", mode: 0o600 },
  );
process.loadEnvFile(".env.local");
const url = new URL(process.env.DATABASE_URL);
if (
  url.hostname !== "127.0.0.1" ||
  url.port !== "55439" ||
  !process.env.POSTGRES_PASSWORD ||
  !/^\w+$/.test(url.password)
)
  throw Error("Expected local setup");
execFileSync(
  "docker",
  ["compose", "--env-file", ".env.local", "up", "-d", "--wait"],
  { stdio: "inherit" },
);
const db = postgres({
  host: url.hostname,
  port: 55439,
  database: "postgres",
  username: "postgres",
  password: process.env.POSTGRES_PASSWORD,
  onnotice: () => {},
});
if (!(await db`select 1 from pg_roles where rolname='dispatch'`).length)
  await db.unsafe("CREATE ROLE dispatch LOGIN PASSWORD '" + url.password + "'");
await db.file("db/001.sql");
await db.end();
