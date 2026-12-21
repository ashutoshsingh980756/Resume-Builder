// Only known CV routes may become authentication callbacks.
export function cvDestination(value: unknown): string {
  if (value === "/templates" || value === "/upload" || value === "/resumes/new") return value;
  if (typeof value === "string" && /^\/resumes\/new\?template=(classic|modern|creative)$/.test(value)) {
    return value;
  }
  return "/dashboard";
}

export function authPath(path: string, destination: unknown) {
  const next = cvDestination(destination);
  if (next === "/dashboard") return path;
  return path + (path.includes("?") ? "&" : "?") + "next=" + encodeURIComponent(next);
}
