const url = new URL(process.argv[2] || "http://localhost:3000");
for (const path of [
  "/",
  "/contact",
  "/get-started",
  "/resources",
  "/faq",
  "/sitemap.xml",
  "/robots.txt",
  "/api/export",
  "/admin/login",
  "/not-a-page",
]) {
  const r = await fetch(new URL(path, url));
  const status =
    path === "/api/export" ? 401 : path === "/not-a-page" ? 404 : 200;
  if (r.status !== status || !r.headers.get("content-security-policy"))
    throw Error(path + " failed " + r.status);
  console.log(path, status);
}
