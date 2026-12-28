import { isAccent } from "../resume/accents";
import { isTemplate } from "../resume/catalog";

// Only known app routes may become authentication callbacks.
export function cvDestination(value: unknown): string {
  if (value === "/resumes" || value === "/applications" || value === "/settings" || value === "/templates" || value === "/upload" || value === "/resumes/new") return value;
  if (typeof value === "string") {
    if (/^\/resumes\/[a-z0-9]{20,32}\/(edit|preview)$/.test(value)) return value;
    const prefix = "/resumes/new?template=";
    if (value.startsWith(prefix)) {
      const parts = value.slice(prefix.length).split("&accent=");
      if (isTemplate(parts[0]) && (parts.length === 1 || (parts.length === 2 && isAccent(parts[1])))) return value;
    }
  }
  return "/dashboard";
}

export function authPath(path: string, destination: unknown) {
  const next = cvDestination(destination);
  if (next === "/dashboard") return path;
  return path + (path.includes("?") ? "&" : "?") + "next=" + encodeURIComponent(next);
}
