import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, unlinkSync } from "node:fs";
import postgres from "postgres";
process.loadEnvFile(".env.local");
const env = process.env;
if (
  env.LOCAL_ONLY !== "true" ||
  !env.DATABASE_URL.startsWith("postgres://dispatch:") ||
  !env.DATABASE_URL.endsWith("@127.0.0.1:55439/postgres") ||
  env.RESEND_API_KEY ||
  env.VERCEL
)
  throw Error("Local Docker only");
const opts = {
  host: "127.0.0.1",
  port: 55439,
  username: "postgres",
  password: env.POSTGRES_PASSWORD,
  database: "postgres",
  onnotice: () => {},
};
const root = postgres(opts);
const database = "qa_" + Date.now();
await root.unsafe("create database " + database);
await root.end();
const db = postgres({ ...opts, database });
await db.file("db/001.sql");
await db.end();
env.DATABASE_URL = env.DATABASE_URL.replace(/postgres$/, database);
env.SITE_URL = "http://localhost:3001";
mkdirSync(".local", { recursive: true });
const run = (args, options = {}) =>
  execFileSync(process.execPath, args, options);
run(["--import", "tsx", "--test", "tests/notifications.ts"], {
  stdio: "inherit",
});
run(["--import", "tsx", "--test", "tests/challenge.ts"], {
  stdio: "inherit",
  env: { ...env, SITE_URL: "https://preview.example.com" },
});
const invite = run(["scripts/admin.mjs", "qa@example.test"])
  .toString()
  .trim()
  .split(" ")
  .pop();
env.QA_LOGIN = readFileSync(invite, "utf8");
unlinkSync(invite);
run(["node_modules/@playwright/test/cli.js", "test"], { stdio: "inherit" });
