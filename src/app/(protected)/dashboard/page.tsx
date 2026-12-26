import { Suspense } from "react";
import LoadingLibrary from "@/features/resume/library/LoadingLibrary";
import ResumeLibrary from "@/features/resume/library/ResumeLibrary";
import { upcomingReminders } from "@/server/applications";
import { listResumes } from "@/server/resume/repository";
import { requireUser } from "@/server/auth/session";

export const metadata = { title: "My résumés · Resume Builder" };

async function Library({ owner, name }: { owner: string; name: string }) {
  const [drafts, reminders] = await Promise.all([listResumes(owner), upcomingReminders(owner)]);
  return <ResumeLibrary key={owner} reminders={reminders} owner={owner} name={name} drafts={drafts} />;
}

export default async function DashboardPage() {
  // Authorize before streaming a loading state so guests receive an HTTP redirect.
  const user = await requireUser("/dashboard");
  return (
    <Suspense fallback={<LoadingLibrary />}>
      <Library owner={user.id} name={user.name} />
    </Suspense>
  );
}
