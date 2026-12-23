import { randomBytes, scryptSync, createCipheriv } from "node:crypto";
import { writeFileSync, mkdirSync } from "node:fs";
import { Secret } from "otpauth";
import postgres from "postgres";
const email = (process.argv[2] || process.env.ADMIN_EMAIL)?.toLowerCase();
if (!/^[^\s@]+@[^\s@]+\.\w+$/.test(email))
  throw Error("Supply the invited admin email");
const local =
  process.env.LOCAL_ONLY === "true" &&
  ["http://localhost:3000", "http://localhost:3001"].includes(
    process.env.SITE_URL,
  );
mkdirSync(".local", { recursive: true, mode: 0o700 });
if (!local && !process.env.MIGRATION_URL)
  throw Error("Missing operator database URL");
const sql = local
  ? postgres({
      host: "127.0.0.1",
      port: 55439,
      username: "postgres",
      password: process.env.POSTGRES_PASSWORD,
      database: new URL(process.env.DATABASE_URL).pathname.slice(1),
    })
  : postgres(process.env.MIGRATION_URL, {
      ssl: process.env.DATABASE_CA
        ? {
            ca: process.env.DATABASE_CA.replaceAll("\\n", "\n"),
            rejectUnauthorized: true,
          }
        : "verify-full",
    });
const password = randomBytes(24).toString("base64url"),
  salt = randomBytes(16).toString("hex");
const hash =
  salt +
  ":" +
  scryptSync(password, salt, 64, {
    N: 131072,
    maxmem: 256 * 1024 * 1024,
  }).toString("hex");
const secret = new Secret({ size: 20 }).base32,
  iv = randomBytes(12),
  aes = createCipheriv(
    "aes-256-gcm",
    Buffer.from(process.env.ADMIN_KEY, "hex"),
    iv,
  );
const cipher = Buffer.concat([aes.update(secret), aes.final()]);
const factor = [iv, aes.getAuthTag(), cipher]
  .map((b) => b.toString("hex"))
  .join(":");
const file = ".local/invite-" + Date.now() + ".json";
await sql.begin(async (db) => {
  let [a] = await db`select id from inbox.admins where email=${email}`;
  if (a) {
    if (process.argv[3] !== "--rotate") throw Error("Already invited");
    await db`update inbox.admins set password=${hash},factor=${factor},last_step=0 where id=${a.id}`;
    await db`delete from inbox.sessions where owner=${a.id}`;
  } else
    [a] =
      await db`insert into inbox.admins(email,password,factor) values(${email},${hash},${factor}) returning id`;
  await db`insert into inbox.audit(owner,event) values(${a.id},'Credentials provisioned')`;
  writeFileSync(file, JSON.stringify({ email, password, secret }), {
    flag: "wx",
    mode: 0o600,
  });
});
console.log("Private setup file", file);
await sql.end();
