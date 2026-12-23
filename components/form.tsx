"use client";
import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import Script from "next/script";
import { inquiry } from "@/lib/schema";
import { track } from "./site";
import { ArrowRight } from "lucide-react";
const labels: Record<string, string> = {
  name: "Full name",
  company: "Company name",
  email: "Email",
  phone: "Phone",
  equipment: "Truck and trailer type",
  trucks: "Number of trucks",
  lanes: "Region or preferred lanes",
  identifier: "MC or DOT number",
  authority: "Authority status",
  method: "Preferred contact",
  availability: "Best time to reach you",
  interests: "Services of interest",
  message: "Message",
};
export async function send(action: string, data: object) {
  try {
    return (
      await fetch("/api/" + action, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      })
    ).status;
  } catch {
    return 0;
  }
}
type Widget = {
  render: (el: HTMLElement, opts: object) => string;
  reset: (id: string) => void;
};
export function Form({
  carrier,
  equipment,
  nonce,
}: {
  carrier: boolean;
  equipment: string;
  nonce?: string;
}) {
  const router = useRouter();
  const [step, go] = useState(0),
    [busy, wait] = useState(false),
    [error, warn] = useState(""),
    [data, set] = useState<Record<string, string>>({
      method: "Email",
      equipment,
      company: "",
      authority: "",
      identifier: "",
      availability: "",
      interests: "",
    }),
    [ready, load] = useState(false);
  const box = useRef<HTMLDivElement>(null),
    token = useRef(""),
    widget = useRef(""),
    id = useRef(""),
    started = useRef(false),
    heading = useRef<HTMLHeadingElement>(null);
  const key = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
  const last = carrier ? 3 : 0;
  const api = () => (window as Window & { turnstile?: Widget }).turnstile;
  useEffect(() => {
    if (step === last && key && ready && box.current && api())
      widget.current = api()!.render(box.current, {
        sitekey: key,
        action: "inquiry",
        size: "flexible",
        callback: (s: string) => (token.current = s),
        "expired-callback": () => (token.current = ""),
      });
  }, [key, step, last, ready]);
  function move(n: number) {
    warn("");
    token.current = "";
    go(n);
    requestAnimationFrame(() => heading.current?.focus());
  }
  const inputs = carrier
    ? [
        ["name", "company", "email", "phone"],
        ["equipment", "trucks", "lanes", "identifier", "authority"],
        ["method", "availability", "interests", "message"],
        [],
      ][step]
    : ["name", "email", "phone", "message"];
  return (
    <form
      className="panel"
      onChange={() => {
        if (!started.current) {
          track("form");
          started.current = true;
        }
      }}
      onSubmit={async (e) => {
        e.preventDefault();
        if (busy) return;
        if (step < last) {
          move(step + 1);
          return;
        }
        id.current ||= crypto.randomUUID();
        const payload = {
          ...(carrier
            ? data
            : {
                name: data.name,
                email: data.email,
                phone: data.phone,
                message: data.message,
              }),
          message: data.message || "",
          id: id.current,
          kind: carrier ? "carrier" : "contact",
          consent: true,
          website: new FormData(e.currentTarget).get("website"),
          token: token.current,
        };
        const parsed = inquiry.safeParse(payload);
        if (!parsed.success) {
          warn(
            "Please check " +
              (labels[String(parsed.error.issues[0].path[0])] ||
                "your entries") +
              ". Use a 10-digit US phone number and avoid angle brackets.",
          );
          return;
        }
        if (key && !token.current) {
          warn("Please complete the security check or call us.");
          return;
        }
        wait(true);
        warn("");
        const status = await send("inquiry", payload);
        if (status === 200) {
          track("complete");
          router.replace("/thank-you");
          return;
        }
        wait(false);
        if (widget.current) api()?.reset(widget.current);
        warn(
          status === 429
            ? "Too many attempts. Try again in ten minutes."
            : status === 403
              ? "Security check failed. Please try again."
              : "We couldn’t confirm submission. Retry here or call us.",
        );
      }}
    >
      {key && (
        <Script
          nonce={nonce}
          src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
          onReady={() => load(true)}
        />
      )}
      {carrier && <div className="eyebrow">Step {step + 1} of 4</div>}
      <h2 ref={heading} tabIndex={-1}>
        {carrier
          ? [
              "Contact details",
              "Carrier details",
              "Preferences",
              "Review inquiry",
            ][step]
          : "Send a message"}
      </h2>
      <p>Leave out sensitive documents and financial details. * Required</p>
      <div className="grid">
        {inputs.map((k) => {
          const props = {
            name: k,
            required:
              [
                "name",
                "email",
                "phone",
                "equipment",
                "lanes",
                "trucks",
                "method",
              ].includes(k) ||
              (!carrier && k === "message"),
            value: data[k] || "",
            onChange: (
              e: React.ChangeEvent<
                HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
              >,
            ) => set({ ...data, [k]: e.target.value }),
          };
          return (
            <label className={k === "message" ? "wide" : ""} key={k}>
              {labels[k]}
              {props.required ? " *" : ""}
              {k === "message" ? (
                <textarea {...props} rows={4} maxLength={1500} />
              ) : k === "method" ? (
                <select {...props}>
                  <option>Email</option>
                  <option>Phone</option>
                </select>
              ) : (
                <input
                  {...props}
                  type={
                    k === "email"
                      ? "email"
                      : k === "phone"
                        ? "tel"
                        : k === "trucks"
                          ? "number"
                          : "text"
                  }
                  pattern={
                    k === "phone"
                      ? "[+]?(1[ \\-]?)?\\(?[0-9]{3}\\)?[ \\-]?[0-9]{3}[ \\-]?[0-9]{4}"
                      : k === "identifier"
                        ? "([Mm][Cc]|[Uu]?[Ss]?[Dd][Oo][Tt])?[ \\-]?[0-9]{1,12}"
                        : k === "trucks"
                          ? undefined
                          : ".*[^\\s<>].*"
                  }
                  min={1}
                  max={9999}
                  maxLength={k === "email" ? 254 : 120}
                  title={
                    k === "phone"
                      ? "Enter a US phone number with area code"
                      : undefined
                  }
                />
              )}
            </label>
          );
        })}
      </div>
      {step === last && (
        <>
          {carrier &&
            Object.keys(labels).map(
              (k) =>
                data[k] && (
                  <div className="row" key={k}>
                    {labels[k]}
                    <strong>{data[k]}</strong>
                  </div>
                ),
            )}
          <input type="hidden" name="website" defaultValue="" />
          <label className="check">
            <input type="checkbox" required /> I agree to be contacted by phone
            or email about this inquiry. *
          </label>
          <p>
            See our{" "}
            <a href="/privacy-policy" target="_blank">
              privacy policy
            </a>
            . No marketing signup.
          </p>
          <div ref={box} />
        </>
      )}
      {error && <p role="alert">{error}</p>}
      <div className="actions">
        {step > 0 && (
          <button
            type="button"
            disabled={busy}
            className="link"
            onClick={() => move(step - 1)}
          >
            Back
          </button>
        )}
        <button key={step} disabled={busy} className="btn">
          {busy ? "Sending…" : step === last ? "Submit inquiry" : "Continue"}{" "}
          <ArrowRight />
        </button>
      </div>
    </form>
  );
}
