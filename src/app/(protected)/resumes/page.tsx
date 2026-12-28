import { Suspense } from "react";
import LoadingLibrary from "@/features/resume/library/LoadingLibrary";
import ResumeLibrary from "@/features/resume/library/ResumeLibrary";
import { listResumes } from "@/server/resume/repository";
import { requireUser } from "@/server/auth/session";

export const metadata = { title: "My résumés · Resume Builder" };

async function Library({ owner, name }: { owner: string; name: string }) {
  return <ResumeLibrary key={owner} owner={owner} name={name} drafts={await listResumes(owner)} />;
}

export default async function ResumesPage() {
  const user = await requireUser("/resumes");
  return <Suspense fallback={<LoadingLibrary />}>
    <Library owner={user.id} name={user.name} />
  </Suspense>;
}
