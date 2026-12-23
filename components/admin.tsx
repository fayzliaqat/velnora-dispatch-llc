"use client";
import { useState } from "react";
import { send } from "./form";
import { statuses } from "@/lib/business";
export default function AdminForm({
  action,
  id,
  status,
  follow,
}: {
  action: string;
  id?: string;
  status?: string;
  follow?: string;
}) {
  const [message, show] = useState(""),
    [busy, set] = useState(false);
  return (
    <form
      className={action === "logout" ? "" : "panel"}
      onSubmit={async (e) => {
        e.preventDefault();
        set(true);
        const result = await send(
          action,
          Object.fromEntries(new FormData(e.currentTarget)),
        );
        if (result === 200) {
          location.assign(
            action === "login"
              ? "/admin"
              : action === "logout"
                ? "/admin/login"
                : location.href,
          );
          return;
        }
        show(
          result === 429
            ? "Try again in ten minutes."
            : action === "login"
              ? "Sign-in failed. Check your credentials and use a fresh code."
              : "Unable to save. Check your connection and sign in again.",
        );
        set(false);
      }}
    >
      {action === "login" && (
        <>
          <label>
            Email
            <input required type="email" name="email" autoComplete="username" />
          </label>
          <label>
            Password
            <input
              required
              type="password"
              name="password"
              autoComplete="current-password"
            />
          </label>
          <label>
            Authenticator code
            <input
              required
              name="code"
              pattern="[0-9]{6}"
              autoComplete="one-time-code"
              inputMode="numeric"
            />
          </label>
        </>
      )}
      {action === "edit" && (
        <>
          <input type="hidden" name="id" value={id} />
          <label>
            Status
            <select name="status" defaultValue={status}>
              {statuses.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
          <label>
            Follow-up date
            <input name="follow" defaultValue={follow} type="date" />
          </label>
          <label>
            Internal note
            <textarea name="note" maxLength={1500} />
          </label>
        </>
      )}
      {message && <p role="alert">{message}</p>}
      <button className={action === "logout" ? "link" : "btn"} disabled={busy}>
        {busy
          ? "Working…"
          : action === "logout"
            ? "Sign out"
            : action === "login"
              ? "Sign in"
              : "Save changes"}
      </button>
    </form>
  );
}
