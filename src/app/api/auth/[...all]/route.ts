import { auth } from "@/server/auth/auth";

function handleAuth(request: Request) {
  if (!auth) {
    return Response.json({ message: "Sign-in is unavailable" }, { status: 503 });
  }
  return auth.handler(request);
}

export { handleAuth as GET, handleAuth as POST };
