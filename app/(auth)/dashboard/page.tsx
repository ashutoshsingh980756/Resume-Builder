import { redirect } from "next/navigation";
import GoogleButton from "@/components/auth/GoogleButton";
import { googleConfigured } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { currentUser } from "@/lib/session";

export default async function DashboardPage({ searchParams }: {
  searchParams: Promise<{ linkFailed?: string }>;
}) {
  const user = await currentUser();
  if (!user) redirect("/login");

  const { linkFailed } = await searchParams;
  const google = googleConfigured && await prisma.account.findFirst({
    where: { userId: user.id, providerId: "google" },
    select: { id: true },
  });

  return (
    <div className="mx-auto max-w-5xl px-6 py-12">
      <h1 className="text-2xl font-bold">Dashboard</h1>
      <p>Welcome, {user.name}!</p>
      {googleConfigured && (
        <section className="mt-8 max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="font-semibold">Google sign-in</h2>
          {google ? (
            <p role="status" className="mt-2 text-sm text-emerald-700">Google connected to {user.email}</p>
          ) : (
            <>
              <p className="my-3 text-sm text-slate-600">
                Choose {user.email} to use Google with this account. You can keep signing in with your password.
              </p>
              <GoogleButton enabled linkEmail={user.email} failed={linkFailed === "1"} />
            </>
          )}
        </section>
      )}
    </div>
  );
}
