import { NextResponse, type NextRequest } from "next/server";

// Next reads the request policy to nonce its bootstrap and hydration scripts.
// Keep enforcement separate until the policy has been verified on the host.
export function middleware(request: NextRequest) {
  if (process.env.NODE_ENV !== "production") return NextResponse.next();
  const nonce = btoa(crypto.randomUUID());
  const policy = "script-src 'self' 'nonce-" + nonce + "' 'strict-dynamic'; script-src-attr 'none'";
  const headers = new Headers(request.headers);
  // Next can read either request header. Overwrite both on every request.
  headers.set("Content-Security-Policy", policy);
  headers.set("Content-Security-Policy-Report-Only", policy);
  const response = NextResponse.next({ request: { headers } });
  response.headers.set("Content-Security-Policy-Report-Only", policy);
  return response;
}

export const config = { matcher: ["/((?!api/|_next/|favicon.ico).*)"] };
