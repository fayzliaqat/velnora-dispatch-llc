import { Equipment } from "@/components/equipment";
import { notFound } from "next/navigation";
import { headers } from "next/headers";
import {
  ArrowRight,
  Phone,
  Mail,
  Route,
  CalendarDays,
  Truck,
} from "lucide-react";
import {
  business as b,
  dial,
  faqs,
  entries,
  onboarding,
  terms,
} from "@/lib/business";
import { pages } from "@/lib/pages";
import { Hero, Trip } from "@/components/site";
import { Form } from "@/components/form";
type Props = {
  params: Promise<{ path?: string[] }>;
  searchParams: Promise<{ equipment?: string }>;
};
export async function generateMetadata({ params }: Props) {
  const slug = (await params).path?.join("/") || "";
  if (!Object.hasOwn(pages, slug)) return {};
  const [name, description] = pages[slug],
    title = name + " | " + b.name,
    url = new URL("/" + slug, process.env.SITE_URL || "http://localhost:3000");
  return {
    title,
    description,
    alternates: { canonical: url.href },
    openGraph: {
      url: url.href,
      title,
      description,
      images: [new URL("/share.jpg", url).href],
    },
    verification: { google: process.env.SEARCH_CONSOLE },
  };
}
function Steps() {
  return (
    <section className="steps wrap">
      <div className="eyebrow">How it works</div>
      <h2>From inquiry to dispatch</h2>
      <div className="stepsGrid">
        {[
          [
            "Tell us about your truck",
            "Share contact details and the equipment you run.",
          ],
          [
            "Talk through your lanes",
            "Discuss schedules, home time and preferred routes.",
          ],
          [
            "Review the terms",
            "Confirm scope, fees and any required agreement.",
          ],
          [
            "Plan your first run",
            "If you move forward, agree on check-ins and load approval.",
          ],
        ].map(([h, p], i) => (
          <div key={h}>
            <b>0{i + 1}</b>
            <h3>{h}</h3>
            <p>{p}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
function FAQ() {
  return (
    <section className="wrap faq">
      {faqs.map(([q, a]) => (
        <details key={q}>
          <summary>{q}</summary>
          <p>{a}</p>
        </details>
      ))}
    </section>
  );
}
function Contact() {
  return (
    <div className="contact">
      <strong>{b.coverage}</strong>
      <p>{b.hours}</p>
      <address>{b.address}</address>
      <a href={dial(b.secondary)}>
        <Phone /> {b.secondaryLabel} · Additional line
      </a>
      <div className="actions">
        <a href={"sms:" + dial(b.phone).slice(4)}>Text dispatch</a>
        <a href={"https://wa.me/" + b.phone.replace(/\D/g, "")}>WhatsApp</a>
      </div>
      <a href={dial(b.phone)}>
        <Phone />
        {b.phone}
      </a>
      <a href={"mailto:" + b.email}>
        <Mail />
        {b.email}
      </a>
    </div>
  );
}
function CTA({ equipment = "" }) {
  return (
    <section className="cta dark">
      <div className="wrap">
        <h2>Let’s talk dispatch.</h2>
        <a
          className="btn"
          href={"/get-started" + (equipment ? "?equipment=" + equipment : "")}
        >
          Get Started <ArrowRight />
        </a>
      </div>
    </section>
  );
}
export default async function Page({ params, searchParams }: Props) {
  const slug = (await params).path?.join("/") || "";
  if (!Object.hasOwn(pages, slug)) notFound();
  if (!slug)
    return (
      <>
        <Hero />
        <div className="wrap row">
          <a href="/services">
            <strong>Explore dispatch services →</strong>
          </a>
          <a href="/truck-types">
            <strong>Supported equipment →</strong>
          </a>
        </div>
        <section className="wrap approach" id="approach">
          <div className="eyebrow">Why Velnora</div>
          <h2>Dispatch built around you.</h2>
          <div className="features">
            {[
              [
                Truck,
                "Your equipment",
                "Start with the truck you run, its capacity and the freight you prefer.",
              ],
              [
                Route,
                "Your lanes",
                "Talk through pickup areas, deadhead limits and where you want to end up.",
              ],
              [
                CalendarDays,
                "Your schedule",
                "Set expectations for availability, home time and check-ins.",
              ],
            ].map(([Icon, h, p]) => (
              <article key={String(h)}>
                <Icon />
                <h3>{String(h)}</h3>
                <p>{String(p)}</p>
              </article>
            ))}
          </div>
        </section>
        <div className="landscape">
          <img
            src="/road1.webp"
            loading="lazy"
            alt="A highway winding through the mountains"
          />
          <div className="wrap">
            <h2>
              Know your rate
              <br />
              across every mile.
            </h2>
            <a className="btn" href="/resources">
              Trip Calculator <ArrowRight />
            </a>
          </div>
        </div>
        <Steps />
        <div className="wrap">
          <div className="eyebrow">Carrier FAQ</div>
          <h2>Common questions</h2>
        </div>
        <FAQ />
        <CTA />
      </>
    );
  const [name, description, ...blocks] = pages[slug],
    equipment = entries("truck-types").find(
      ([k]) =>
        k ===
        (slug.startsWith("truck-types/") ? slug.split("/")[1] : undefined),
    )?.[0];
  const selected = (await searchParams).equipment;
  const form = ["contact", "get-started"].includes(slug);
  const legal = ["privacy-policy", "terms-of-use", "accessibility"].includes(
    slug,
  );
  return (
    <>
      <div className={"wrap inside " + (form ? "pair" : "")}>
        <div>
          <div className="eyebrow">
            <a href="/">Home</a> /{" "}
            {legal && process.env.PUBLIC_LAUNCH !== "true"
              ? "Review draft"
              : b.name}
          </div>
          <h1>{name}</h1>
          <p className="intro">{description}</p>
          {(form || legal || slug === "thank-you") && <Contact />}
        </div>
        {form && (
          <Form
            nonce={(await headers()).get("x-nonce") || undefined}
            carrier={slug === "get-started"}
            equipment={
              entries("truck-types").find(([k]) => k === selected)?.[1][0] || ""
            }
          />
        )}
        {slug === "resources" && <Trip />}
        {blocks.length > 0 && (
          <article className="copy">
            {equipment === "power-only" ? (
              <img src="/road2.webp" alt="Tractor wheels and fuel tank" />
            ) : equipment ? (
              <Equipment name={name} kind={equipment} />
            ) : (
              !legal && (
                <img src="/road2.webp" alt="Detail of a tractor on the road" />
              )
            )}
            {equipment && (
              <>
                <h2>Planning your run</h2>
                <p>
                  Bring your equipment dimensions, pickup radius and preferred
                  lanes to the dispatch conversation. Ask how appointment
                  changes and equipment-specific instructions will be shared.
                </p>
              </>
            )}
            {blocks.map((v, i) =>
              i % 2 ? <p key={v}>{v}</p> : <h2 key={v}>{v}</h2>,
            )}
            {slug.startsWith("services/") && (
              <>
                <h2>For owner-operators and fleets</h2>
                <p>
                  Describe your equipment, preferred lanes and who approves each
                  load. Agree on the tasks to be handled, instructions to
                  communicate and the point at which you need a call back. Ask
                  about compatibility and fees before signing.
                </p>
              </>
            )}
            {slug === "privacy-policy" && process.env.ANALYTICS === "true" && (
              <p>
                We count daily interactions without storing contact details in
                analytics. We respect browser Do Not Track and Global Privacy
                Control signals.
              </p>
            )}
          </article>
        )}
        {["services", "truck-types"].includes(slug.split("/")[0]) &&
          entries(slug.split("/")[0]).map(([k, [title]]) => (
            <a
              className="row"
              key={k}
              href={"/" + slug.split("/")[0] + "/" + k}
            >
              {title}
              <ArrowRight />
            </a>
          ))}
      </div>
      {slug === "faq" && <FAQ />}
      {slug === "how-it-works" && (
        <>
          <Steps />
          <section className="wrap faq">
            <h2>Carrier onboarding</h2>
            <p>{onboarding}</p>
            <p>{terms}</p>
          </section>
        </>
      )}
      {!form && !legal && slug !== "thank-you" && <CTA equipment={equipment} />}
    </>
  );
}
