import test from "node:test";
import assert from "node:assert/strict";
import { db, deliver } from "../lib/server";
if (!process.env.DATABASE_URL?.match(/@127\.0\.0\.1:55439\/qa_\d+$/))
  throw Error("QA only");
test("Store first, retry after failure, accept once", async (t) => {
  const id = crypto.randomUUID();
  await db`insert into inbox.leads(id,kind,name,email,phone,details) values(${id},'contact','Queue test','test@example.com','2025550144','{}')`;
  await db`insert into inbox.mail(lead,target) values(${id},'owner')`;
  process.env.RESEND_API_KEY = crypto.randomUUID();
  process.env.MAIL_FROM = "test@example.com";
  let attempts = 0;
  const keys = new Set();
  t.mock.method(
    globalThis,
    "fetch",
    async (url: string, options: RequestInit) => {
      assert.equal(url, "https://api.resend.com/emails");
      keys.add(new Headers(options.headers).get("Idempotency-Key"));
      return new Response("", { status: ++attempts === 1 ? 503 : 200 });
    },
  );
  await deliver();
  const [pending] = await db`select state from inbox.mail where lead=${id}`;
  assert.equal(pending.state, "pending");
  await db`update inbox.mail set due=now() where lead=${id}`;
  await Promise.all([deliver(), deliver()]);
  const [accepted] = await db`select state from inbox.mail where lead=${id}`;
  assert.equal(accepted.state, "accepted");
  assert.equal(keys.size, 1);
  assert.equal(attempts, 2);
});
test.after(() => db.end());
