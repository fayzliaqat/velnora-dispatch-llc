import { redirect, notFound } from "next/navigation";
import { db, owner } from "@/lib/server";
import { business, statuses, dial } from "@/lib/business";
import AdminForm from "@/components/admin";
import { z } from "zod";
export const metadata = { title: "Private inbox", robots: { index: false } };
export default async function Admin({
  searchParams,
}: {
  searchParams: Promise<Record<string, string>>;
}) {
  const user = await owner();
  if (!user) redirect("/admin/login");
  const params = await searchParams;
  const p = Object.fromEntries(
    Object.entries(params).filter((x) => typeof x[1] === "string"),
  );
  if (p.id) {
    if (!z.uuid().safeParse(p.id).success) notFound();
    const [lead] =
      await db`select *,follow::text as reminder from inbox.leads where id=${p.id}`;
    if (!lead) notFound();
    const notes =
      await db`select * from inbox.notes where lead=${p.id} order by created desc`;
    const history =
      await db`select event,created from inbox.audit where lead=${p.id} order by created desc`;
    const mail =
      await db`select target,state,attempts from inbox.mail where lead=${p.id}`;
    return (
      <section className="admin wrap">
        <a href="/admin">← Inbox</a>
        <h1>{lead.name}</h1>
        <div className="actions">
          <a href={dial(lead.phone)}>{lead.phone}</a>
          <a href={"mailto:" + lead.email}>{lead.email}</a>
          <AdminForm action="logout" />
        </div>
        <div className="pair">
          <div>
            <h2>{lead.kind} inquiry</h2>
            {Object.entries(lead.details).map(([k, v]) =>
              v ? (
                <div className="row" key={k}>
                  {k}
                  <strong>{String(v)}</strong>
                </div>
              ) : null,
            )}
            {mail.map((m) => (
              <p key={m.target}>
                {m.target} notification · {m.state} ({m.attempts} attempts)
              </p>
            ))}
          </div>
          <div>
            <AdminForm
              action="edit"
              id={p.id}
              status={lead.status}
              follow={lead.reminder || ""}
            />
            <h2>Notes & history</h2>
            {[...notes, ...history].map((r, i) => (
              <p key={i}>
                {r.created.toISOString()} · {r.body || r.event}
              </p>
            ))}
          </div>
        </div>
      </section>
    );
  }
  const q = (p.q || "").trim().slice(0, 120),
    status = p.status || "",
    kind = p.kind || "",
    page = Math.min(100000, Math.max(1, parseInt(p.page) || 1));
  const filter = db`where position(lower(${q}) in lower(concat_ws(' ',name,phone,email,details->>'company'))) > 0 and (${status}='' or status=${status}) and (${kind}='' or kind=${kind})`;
  const order =
    p.sort === "oldest"
      ? db`created asc`
      : p.sort === "follow"
        ? db`follow asc nulls last,created desc`
        : db`created desc`;
  const rows =
    await db`select *,follow::text reminder from inbox.leads ${filter} order by ${order} limit 21 offset ${(page - 1) * 20}`;
  const counts =
    await db`select status,count(*) from inbox.leads group by status`;
  const audit =
    await db`select event,created from inbox.audit order by created desc limit 30`;
  const metrics =
    await db`select event,sum(total) total from inbox.metrics group by event`;
  const link = (n: number) =>
    "/admin?" + new URLSearchParams({ ...p, page: String(n) });
  return (
    <section className="wrap admin">
      <div className="row">
        <h1>Inquiry inbox</h1>
        <AdminForm action="logout" />
      </div>
      <div className="actions">
        {statuses.map((s) => (
          <strong key={s}>
            {s} {counts.find((c) => c.status === s)?.count || 0}
          </strong>
        ))}
      </div>
      <form className="actions">
        <input
          aria-label="Search"
          name="q"
          placeholder="Search inquiries"
          defaultValue={q}
        />
        <select aria-label="Filter status" name="status" defaultValue={status}>
          <option value="">All statuses</option>
          {statuses.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <select aria-label="Inquiry type" name="kind" defaultValue={kind}>
          <option value="">All inquiries</option>
          <option>contact</option>
          <option>carrier</option>
        </select>
        <select aria-label="Sort" name="sort" defaultValue={p.sort}>
          <option>newest</option>
          <option>oldest</option>
          <option value="follow">Follow-up date</option>
        </select>
        <button className="btn">Filter</button>
        <a href="/api/export">Export all CSV</a>
      </form>
      {!rows.length && <p>No matching inquiries.</p>}
      {rows.slice(0, 20).map((r) => (
        <a key={r.id} className="row" href={"/admin?id=" + r.id}>
          <b>{r.name}</b> {r.kind} · {r.created.toISOString().slice(0, 10)} ·{" "}
          {r.status} {r.reminder && " · Follow up " + r.reminder}
        </a>
      ))}
      <div className="actions">
        {page > 1 && <a href={link(page - 1)}>Previous</a>}
        {rows.length > 20 && <a href={link(page + 1)}>Next</a>}
      </div>
      <details>
        <summary>Recent audit history</summary>
        {audit.map((a, i) => (
          <p key={i}>
            {a.created.toISOString()} · {a.event}
          </p>
        ))}
      </details>
      <details>
        <summary>Business settings and activity</summary>
        {business.phone} · {business.email} · Changes require a reviewed
        configuration update.
        {metrics.map((m) => (
          <p key={m.event}>
            {m.event} {m.total}
          </p>
        ))}
      </details>
    </section>
  );
}
