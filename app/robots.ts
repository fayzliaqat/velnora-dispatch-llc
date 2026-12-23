export default function robots() {
  return {
    rules: {
      userAgent: "*",
      disallow:
        process.env.PUBLIC_LAUNCH === "true"
          ? ["/admin", "/api/", "/thank-you"]
          : "/",
    },
    sitemap: (process.env.SITE_URL || "http://localhost:3000") + "/sitemap.xml",
  };
}
