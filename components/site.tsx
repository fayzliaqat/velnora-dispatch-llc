"use client";
import { useState, useEffect, useRef } from "react";
import {
  ArrowRight,
  ArrowLeft,
  ChevronDown,
  Menu,
  X,
  Phone,
  ArrowDown,
  Calculator,
} from "lucide-react";
import { business as b, dial, entries } from "@/lib/business";
import { estimate, fields } from "@/lib/schema";
export function track(event: string) {
  if (
    document.body.dataset.metrics === "true" &&
    navigator.doNotTrack !== "1" &&
    !(navigator as Navigator & { globalPrivacyControl?: boolean })
      .globalPrivacyControl
  )
    void fetch("/api/event", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ event }),
      keepalive: true,
    }).catch(() => {});
}
export function Header() {
  const [open, set] = useState(false);
  const menu = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (location.pathname.startsWith("/truck-types/")) track("equipment");
    function click(e: MouseEvent) {
      const el = e.target as HTMLElement;
      document.querySelectorAll("nav details[open]").forEach((d) => {
        if (!d.contains(el)) d.removeAttribute("open");
      });
      const href = el.closest("a")?.getAttribute("href") || "";
      if (href) set(false);
      if (href.startsWith("tel:")) track("call");
      if (href.startsWith("mailto:")) track("email");
      if (href.startsWith("/get-started")) track("start");
    }
    document.addEventListener("click", click);
    return () => document.removeEventListener("click", click);
  }, []);
  return (
    <header
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          const d = document.querySelector("nav details[open]");
          if (d) {
            d.removeAttribute("open");
            d.querySelector("summary")?.focus();
          } else {
            set(false);
            menu.current?.focus();
          }
        }
      }}
    >
      <div className="wrap bar">
        <a href="/">
          <img src="/light.svg" alt={b.name} width="191" height="46" />
        </a>
        <nav className={open ? "visible" : ""} aria-label="Main" id="nav">
          <a href="/">Home</a>
          <a href="/about">About</a>
          {["services", "truck-types"].map(
            (g) =>
              entries(g).length > 0 && (
                <details key={g}>
                  <summary>
                    {g === "services" ? "Services" : "Truck Types"}{" "}
                    <ChevronDown size={15} />
                  </summary>
                  <div>
                    <a href={"/" + g}>Overview</a>
                    {entries(g).map(([k, [title]]) => (
                      <a key={k} href={"/" + g + "/" + k}>
                        {title}
                      </a>
                    ))}
                  </div>
                </details>
              ),
          )}
          <a href="/how-it-works">How It Works</a>
          <details>
            <summary>
              Resources <ChevronDown size={15} />
            </summary>
            <div>
              <a href="/resources">Trip Calculator</a>
              <a href="/faq">Carrier FAQ</a>
              <a href="/why-velnora">Why Velnora</a>
            </div>
          </details>
          <a href="/contact">Contact</a>
        </nav>
        <a className="call" aria-label={"Call " + b.phone} href={dial(b.phone)}>
          <Phone size={18} />
          <span>{b.phone.slice(3)}</span>
        </a>
        <a href="/get-started" className="btn small">
          Get Started <ArrowRight />
        </a>
        <button
          aria-label="Menu"
          ref={menu}
          aria-controls="nav"
          aria-expanded={open}
          className="menu"
          onClick={() => set(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>
    </header>
  );
}
export function Hero() {
  const [i, show] = useState(0);
  return (
    <section className="hero">
      <picture key={i}>
        <source media="(max-width:700px)" srcSet={"/small" + i + ".webp"} />
        <img
          src={"/road" + i + ".webp"}
          fetchPriority="high"
          alt={
            [
              "Orange semi on a mountain highway at sunset",
              "Interstate through a forest",
              "Chrome wheels of a highway tractor",
            ][i]
          }
        />
      </picture>
      <div className="wrap heroContent">
        <div className="eyebrow">Truck Dispatch Services</div>
        <h1>
          Your truck.
          <br />
          <em>Your terms.</em>
        </h1>
        <p>
          Nationwide truck dispatch and 24/7 driver support for owner-operators
          and small fleets. Stay in control of your lanes, your schedule, and
          your bottom line.
        </p>
        <div className="actions">
          <a className="btn" href="/get-started">
            Get Started <ArrowRight />
          </a>
          <a className="btn ghost" href={dial(b.phone)}>
            <Phone /> Talk to a Dispatcher
          </a>
        </div>
      </div>
      <div className="wrap slide">
        <a href="#approach">
          <ArrowDown size={17} /> Scroll to explore
        </a>
        <div>
          <span aria-live="polite">0{i + 1}</span>
          <i>
            <b style={{ left: i * 33.33 + "%" }} />
          </i>
          03
          <button aria-label="Previous image" onClick={() => show((i + 2) % 3)}>
            <ArrowLeft />
          </button>
          <button aria-label="Next image" onClick={() => show((i + 1) % 3)}>
            <ArrowRight />
          </button>
        </div>
      </div>
    </section>
  );
}
export function Trip() {
  const [values, set] = useState<string[]>(Array(8).fill(""));
  const result = estimate(values);
  return (
    <section id="calculator" className="pair trip">
      <div>
        <div className="eyebrow">
          <Calculator /> Driver tool
        </div>
        <h2>Trip calculator</h2>
        <p>
          Enter the offer and your operating costs. Include empty miles to see
          what each mile actually pays. Your numbers stay on this device.
        </p>
        <div className="grid">
          {fields.map((f, i) => (
            <label key={f}>
              {f}
              {[0, 2, 3, 4].includes(i) ? " *" : ""}
              <input
                inputMode="decimal"
                placeholder={[0, 2, 3, 4].includes(i) ? "Required" : "Optional"}
                value={values[i]}
                onChange={(e) => {
                  if (!values.some(Boolean)) track("calculator");
                  set(values.map((v, j) => (i === j ? e.target.value : v)));
                }}
              />
            </label>
          ))}
        </div>
      </div>
      <div className="panel dark">
        <div className="eyebrow">Trip estimate</div>
        <div aria-live="polite">
          {[
            "Total miles",
            "Gross / loaded mile",
            "Gross / all miles",
            "Fuel expense",
            "Dispatch expense",
            "Remaining revenue",
          ].map((label, i) => (
            <div className="row" key={label}>
              {label}
              <strong>
                {result
                  ? result[i].toLocaleString(
                      "en-US",
                      i ? { style: "currency", currency: "USD" } : {},
                    )
                  : "—"}
              </strong>
            </div>
          ))}
        </div>
        <p>
          {!result && values.some(Boolean)
            ? "Complete required fields with nonnegative numbers (up to 7 digits and 3 decimals). Loaded miles and MPG must exceed zero. Fee cannot exceed 100%."
            : "Estimates only. Remaining revenue excludes costs you leave out, including overhead and taxes."}
        </p>
        <a className="btn" href="/contact">
          Discuss dispatch <ArrowRight />
        </a>
      </div>
    </section>
  );
}
