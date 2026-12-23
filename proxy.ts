import { NextRequest, NextResponse } from "next/server";
export function proxy(req: NextRequest) {
  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const dev = process.env.NODE_ENV === "development";
  const policy = `default-src 'self'; script-src 'self' 'nonce-${nonce}' 'strict-dynamic' ${dev ? "'unsafe-eval'" : ""} https://challenges.cloudflare.com; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self' https://challenges.cloudflare.com ${dev ? "ws:" : ""}; frame-src https://challenges.cloudflare.com; object-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'`;
  const h = new Headers(req.headers);
  h.set("Content-Security-Policy", policy);
  h.set("x-nonce", nonce);
  const r = NextResponse.next({ request: { headers: h } });
  r.headers.set("Content-Security-Policy", policy);
  r.headers.set("X-Content-Type-Options", "nosniff");
  r.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  r.headers.set(
    "Permissions-Policy",
    "camera=(), microphone=(), geolocation=()",
  );
  if (process.env.VERCEL)
    r.headers.set("Strict-Transport-Security", "max-age=31536000");
  if (
    process.env.PUBLIC_LAUNCH !== "true" ||
    /^\/(admin|api|thank-you)/.test(req.nextUrl.pathname)
  )
    r.headers.set("X-Robots-Tag", "noindex, nofollow");
  return r;
}
export const config = {
  matcher: ["/((?!_next/static|_next/image|.*\\.(?:svg|webp|jpg|woff2)$).*)"],
};
