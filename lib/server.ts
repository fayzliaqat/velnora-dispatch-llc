import postgres from "postgres";
import {
  createHash,
  randomBytes,
  timingSafeEqual,
  scrypt,
  createDecipheriv,
} from "node:crypto";
import { TOTP, Secret } from "otpauth";
import { cookies } from "next/headers";
import { business } from "./business";
export const origin = process.env.SITE_URL || "http://localhost:3000";
export const local =
  process.env.LOCAL_ONLY === "true" &&
  !process.env.VERCEL &&
  ["http://localhost:3000", "http://localhost:3001"].includes(origin) &&
  process.env.DATABASE_URL?.startsWith("postgres://dispatch:") &&
  process.env.DATABASE_URL.includes("@127.0.0.1:55439/");
export const db = postgres(
  process.env.DATABASE_URL || "postgres://localhost:55439/postgres",
  {
    max: 4,
    prepare: false,
    connect_timeout: 5,
    idle_timeout: 15,
    ssl: local
      ? false
      : process.env.DATABASE_CA
        ? {
            ca: process.env.DATABASE_CA.replaceAll("\\n", "\n"),
            rejectUnauthorized: true,
          }
        : "verify-full",
  },
);
export const hash = (s: string) => createHash("sha256").update(s).digest("hex");
export const cookieName = local ? "owner" : "__Host-owner";
export async function owner() {
  const token = (await cookies()).get(cookieName)?.value;
  if (!token) return;
  const [a] =
    await db`select a.id,a.email from inbox.admins a join inbox.sessions s on s.owner=a.id where s.token=${hash(token)} and expires>now()`;
  return a;
}
export async function limit(key: string, max: number) {
  const [r] =
    await db`insert into inbox.limits(bucket,expires) values(${hash(key)},now()+interval '10 minutes') on conflict(bucket) do update set hits=case when limits.expires<now() then 1 else limits.hits+1 end,expires=case when limits.expires<now() then now()+interval '10 minutes' else limits.expires end returning hits`;
  return r.hits <= max;
}
export async function authenticate(
  email: string,
  password: string,
  code: string,
) {
  const [a] =
    await db`select * from inbox.admins where email=${email.toLowerCase()}`;
  const [salt, stored] = (a?.password || "missing:").split(":");
  const derived = await new Promise<Buffer>((resolve, reject) =>
    scrypt(
      password,
      salt,
      64,
      { N: 131072, maxmem: 256 * 1024 * 1024 },
      (e, b) => (e ? reject(e) : resolve(b)),
    ),
  );
  if (!a || !timingSafeEqual(derived, Buffer.from(stored, "hex"))) return;
  const [iv, tag, cipher] = a.factor
    .split(":")
    .map((x: string) => Buffer.from(x, "hex"));
  const aes = createDecipheriv(
    "aes-256-gcm",
    Buffer.from(process.env.ADMIN_KEY!, "hex"),
    iv,
  );
  aes.setAuthTag(tag);
  const otp = new TOTP({
    secret: Secret.fromBase32(
      aes.update(cipher, "binary", "utf8") + aes.final("utf8"),
    ),
  });
  const timestamp = Date.now(),
    delta = otp.validate({ token: code, window: 1, timestamp });
  if (delta === null) return;
  const step = Math.floor(timestamp / 30000) + delta,
    token = randomBytes(32).toString("hex");
  return db.begin(async (sql) => {
    if (
      !(
        await sql`update inbox.admins set last_step=${step} where id=${a.id} and last_step<${step} returning id`
      ).length
    )
      return;
    await sql`insert into inbox.sessions values(${hash(token)},${a.id},now()+interval '8 hours')`;
    await sql`insert into inbox.audit(owner,event) values(${a.id},'Signed in')`;
    return token;
  });
}
export async function challenge(token: string) {
  if (local) return true;
  if (!token || !process.env.TURNSTILE_SECRET) return false;
  const r = await fetch(
    "https://challenges.cloudflare.com/turnstile/v0/siteverify",
    {
      method: "POST",
      body: new URLSearchParams({
        secret: process.env.TURNSTILE_SECRET,
        response: token,
      }),
      signal: AbortSignal.timeout(7000),
    },
  );
  const data = await r.json();
  return (
    data.success === true &&
    data.hostname === new URL(origin).hostname &&
    data.action === "inquiry"
  );
}
export async function deliver() {
  const { RESEND_API_KEY, MAIL_FROM } = process.env;
  if (
    !RESEND_API_KEY ||
    !MAIL_FROM ||
    !/^\S+@[^\s@]+$/.test(MAIL_FROM) ||
    /@gmail\.com$/i.test(MAIL_FROM)
  )
    return;
  const batch =
    await db`update inbox.mail set attempts=attempts+1,due=now()+interval '10 minutes' where id in (select id from inbox.mail where state='pending' and attempts<4 and due<=now() order by due limit 2 for update skip locked) returning *`;
  for (const job of batch) {
    const [lead] = await db`select email from inbox.leads where id=${job.lead}`;
    if (!lead) continue;
    const receipt = job.target === "receipt";
    const subject = receipt
      ? "We received your inquiry"
      : "New Velnora inquiry";
    const body = receipt
      ? "Thank you for reaching out. Your inquiry is on file. No agreement has been created. For questions call " +
        business.phone +
        "."
      : "Sign in to your private inbox to review the inquiry.";
    let ok = false;
    try {
      const r = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: "Bearer " + RESEND_API_KEY,
          "Content-Type": "application/json",
          "Idempotency-Key": job.id,
        },
        body: JSON.stringify({
          from: MAIL_FROM,
          to: receipt ? lead.email : process.env.OWNER_EMAIL || business.email,
          subject,
          text: body,
          html:
            '<h2 style="color:#14263d">Velnora Dispatch LLC</h2><p>' +
            body +
            "</p>",
        }),
        signal: AbortSignal.timeout(4500),
      });
      ok = r.ok;
    } catch {}
    await db`update inbox.mail set state=${ok ? "accepted" : job.attempts >= 4 ? "failed" : "pending"} where id=${job.id}`;
  }
}
