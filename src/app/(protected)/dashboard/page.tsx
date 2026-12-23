import { ActionLink } from "@/components/ui/Action";
import Link from "next/link";
import DeleteResume from "@/features/resume/components/DeleteResume";
import { listResumes } from "@/server/resume/repository";
import { requireUser } from "@/server/auth/session";

export default async function DashboardPage() {
  const user = await requireUser("/dashboard");
  const resumes = await listResumes(user.id);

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
    </div>
  );
}
