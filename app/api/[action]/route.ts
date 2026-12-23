import { NextResponse, after } from "next/server";
import {
  db,
  limit,
  owner,
  authenticate,
  cookieName,
  hash,
  origin,
  local,
  challenge,
  deliver,
} from "@/lib/server";
import { login, inquiry, edit, csv } from "@/lib/schema";

const fail = (status = 400) => NextResponse.json({ error: true }, { status });
const done = () => NextResponse.json({ ok: true });
type Context = { params: Promise<{ action: string }> };
export async function POST(req: Request, { params }: Context) {
  try {
    const { action } = await params;
    if (
      req.headers.get("origin") !== origin ||
      !req.headers.get("content-type")?.startsWith("application/json") ||
      (!local && !origin.startsWith("https://"))
    )
      return fail(403);
    const n = Number(req.headers.get("content-length"));
    if (!n || n > 16384) return fail(413);
    const reader = req.body?.getReader();
    if (!reader) return fail();
    let data = Buffer.alloc(0);
    while (true) {
      const part = await reader.read();
      if (part.done) break;
      if (data.length + part.value.length > 16384) return fail(413);
      data = Buffer.concat([data, part.value]);
    }
    let body;
    try {
      body = JSON.parse(data.toString());
    } catch {
      return fail();
    }
    const ip = process.env.VERCEL
      ? req.headers.get("x-forwarded-for")?.split(",")[0] || "unknown"
      : "shared";
    if (action === "event") {
      if (
        process.env.ANALYTICS !== "true" ||
        ![
          "call",
          "email",
          "start",
          "form",
          "complete",
          "calculator",
          "equipment",
        ].includes(body?.event)
      )
        return fail();
      if (!(await limit("event" + ip, 100))) return fail(429);
      await db`insert into inbox.metrics(event) values(${body.event}) on conflict(day,event) do update set total=metrics.total+1`;
      return done();
    }
    if (action === "inquiry") {
      if (!(await limit(action + ip, 12))) return fail(429);
      const parsed = inquiry.safeParse(body);
      if (!parsed.success) return fail();
      if (!(await challenge(parsed.data.token))) return fail(403);
      const { id, kind, name, email, phone, ...rest } = parsed.data;
      const details = { ...rest, token: undefined, website: undefined };
      await db.begin(async (sql) => {
        const created =
          await sql`insert into inbox.leads(id,kind,name,email,phone,details) values(${id},${kind},${name},${email},${phone},${sql.json(JSON.parse(JSON.stringify(details)))}) on conflict do nothing returning id`;
        if (!created.length) return;
        await sql`insert into inbox.mail(lead,target) values(${id},'owner')`;
        if (process.env.SEND_RECEIPTS === "true")
          await sql`insert into inbox.mail(lead,target) values(${id},'receipt')`;
      });
      after(async () => {
        try {
          await deliver();
        } catch {
          console.warn("Mail queue unavailable");
        }
      });
      return done();
    }
    if (action === "login") {
      if (!(await limit(action + ip, 10))) return fail(429);
      const p = login.safeParse(body);
      if (!p.success) return fail();
      if (!(await limit("account" + p.data.email.toLowerCase(), 8)))
        return fail(429);
      const token = await authenticate(
        p.data.email,
        p.data.password,
        p.data.code,
      );
      if (!token) return fail(401);
      const response = done();
      response.cookies.set(cookieName, token, {
        secure: !local,
        httpOnly: true,
        sameSite: "strict",
        path: "/",
        maxAge: 28800,
      });
      return response;
    }
    const user = await owner();
    if (!user) return fail(401);
    if (action === "logout") {
      const { cookies } = await import("next/headers");
      const jar = await cookies();
      await db`delete from inbox.sessions where token=${hash(jar.get(cookieName)!.value)}`;
      jar.delete(cookieName);
      return done();
    }
    if (action === "edit") {
      const parsed = edit.safeParse(body);
      if (!parsed.success) return fail();
      const { id, status, follow, note } = parsed.data;
      const updated = await db.begin(async (sql) => {
        const [old] =
          await sql`select status from inbox.leads where id=${id} for update`;
        if (!old) return false;
        await sql`update inbox.leads set status=${status},follow=${follow || null} where id=${id}`;
        if (note)
          await sql`insert into inbox.notes(owner,lead,body) values(${user.id},${id},${note})`;
        await sql`insert into inbox.audit(owner,lead,event) values(${user.id},${id},${old.status + " → " + status + " · Follow-up " + (follow || "unset") + (note ? " · Note added" : "")})`;
        return true;
      });
      return updated ? done() : fail(404);
    }
    return fail(404);
  } catch {
    return fail(503);
  }
}
export async function GET(req: Request, { params }: Context) {
  try {
    const { action } = await params;
    if (action === "jobs") {
      if (
        !process.env.CRON_SECRET ||
        req.headers.get("authorization") !== "Bearer " + process.env.CRON_SECRET
      )
        return fail(401);
      await db`delete from inbox.limits where expires<now()`;
      await db`delete from inbox.sessions where expires<now()`;
      await db`update inbox.mail set state='failed' where attempts>=4 and due<now() and state='pending'`;
      await deliver();
      return done();
    }
    if (action !== "export") return fail(404);
    const user = await owner();
    if (!user) return fail(401);
    const rows =
      await db`select created,kind,name,email,phone,status,follow,details from inbox.leads order by created desc`;
    await db`insert into inbox.audit(owner,event) values(${user.id},'Exported CSV')`;
    const columns = [
      "created",
      "kind",
      "name",
      "email",
      "phone",
      "status",
      "follow",
      "company",
      "equipment",
      "trucks",
      "lanes",
      "identifier",
      "authority",
      "method",
      "availability",
      "interests",
      "message",
    ];
    return new Response(
      [
        columns.join(","),
        ...rows.map((r) =>
          columns.map((c) => csv(r[c] ?? r.details[c])).join(","),
        ),
      ].join("\r\n"),
      {
        headers: {
          "Content-Disposition": 'attachment; filename="inquiries.csv"',
          "Content-Type": "text/csv; charset=utf-8",
          "Cache-Control": "no-store",
        },
      },
    );
  } catch {
    return fail(503);
  }
}
