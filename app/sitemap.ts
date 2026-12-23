import { pages } from "@/lib/pages";
export default function sitemap() {
  return Object.keys(pages)
    .filter((k) => k !== "thank-you")
    .map((k) => ({
      url: (process.env.SITE_URL || "http://localhost:3000") + "/" + k,
    }));
}
