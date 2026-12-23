import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
const files = execFileSync("git", ["ls-files", "-z"])
  .toString()
  .split("\0")
  .filter(Boolean);
for (const f of files) {
  const unsafe = /(^|\/)\.env(?!\.example$)|\.pem$|\.key$|\.local\//.test(f);
  const key =
    /-----BEGIN (?:RSA |EC )?PRIVATE KEY-----|(?:ghp_|github_pat_|re_)[a-zA-Z0-9_]{30,}|postgres(?:ql)?:\/\/[^\s:]+:[a-zA-Z0-9_-]{15,}@/;
  if (unsafe || (!/\.(webp|jpg)$/.test(f) && key.test(readFileSync(f, "utf8"))))
    throw Error("Review sensitive file " + f);
}
console.log("Checked " + files.length + " tracked files");
