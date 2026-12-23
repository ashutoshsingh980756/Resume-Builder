import { ActionLink } from "@/components/ui/Action";
import { headers } from "next/headers";
import PasswordForm from "@/features/auth/components/PasswordForm";
import { addGooglePassword } from "@/server/auth/add-google-password";
import Link from "next/link";
import DeleteResume from "@/features/resume/components/DeleteResume";
import GoogleButton from "@/features/auth/components/GoogleButton";
import { googleConfigured } from "@/server/auth/auth";
import { accountProviders } from "@/server/auth/accounts";
import { listResumes } from "@/server/resume/repository";
import { requireUser } from "@/server/auth/session";

export default async function DashboardPage({ searchParams }: {
  searchParams: Promise<{ linkFailed?: string }>;
}) {
  const user = await requireUser("/dashboard");
  const [{ linkFailed }, providers, resumes] = await Promise.all([
    searchParams, accountProviders(user.id), listResumes(user.id),
  ]);
  const google = providers.has("google");
  const credential = providers.has("credential");

  async function setPassword(password: string) {
    "use server";
    return addGooglePassword(await headers(), password);
  }

  return (
    <div className="mx-auto max-w-5xl px-6 py-12">
      <h1 className="page-title">Dashboard</h1>
      <p>Welcome, {user.name}!</p>
      <section className="mt-8">
        <div className="flex flex-wrap items-center gap-4">
          <h2 className="w-full text-xl font-semibold sm:w-auto">My résumés</h2>
          <Link className="text-brand-hover sm:ml-auto sm:mr-4" href="/upload">Import</Link>
          <ActionLink href="/templates">New résumé</ActionLink>
        </div>
        {!resumes.length && <p className="mt-4 text-slate-600">Your saved résumés will appear here.</p>}
        <ul className="divide-y divide-slate-200">
          {resumes.map(resume => (
            <li key={resume.id} className="flex flex-wrap items-center gap-4 py-4">
              <Link className="mr-auto break-all font-medium" href={`/resumes/${resume.id}/edit`}>{resume.title}</Link>
              <Link className="text-brand-hover" href={`/resumes/${resume.id}/edit`}>Edit</Link>
              <Link href={`/resumes/${resume.id}/preview`}>Preview</Link>
              <DeleteResume id={resume.id} title={resume.title} />
            </li>
          ))}
        </ul>
      </section>
      {google && user.emailVerified && (
        <section className="mt-8 max-w-md rounded-2xl border border-slate-200 p-6 shadow-sm">
          <h2 className="font-semibold">Email and password</h2>
          <p className="mt-2 text-sm text-slate-600">
            {credential ? `You can sign in with ${user.email} and your password.` : `Set a password to sign in with ${user.email} without Google next time.`}
          </p>
          {!credential && <PasswordForm mode="setup" enabled setupAction={setPassword} />}
        </section>
      )}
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
