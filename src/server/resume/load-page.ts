import { notFound } from "next/navigation";
import { requireUser } from "../auth/session";
import { getResume } from "./repository";

export type ResumePageProps = { params: Promise<{ resumeId: string }> };

export async function loadResumePage({ params }: ResumePageProps, mode: "edit" | "preview") {
  const { resumeId } = await params;
  const user = await requireUser(`/resumes/${resumeId}/${mode}`);
  const resume = await getResume(user.id, resumeId);
  if (!resume) notFound();
  return { resume, owner: user.id };
}
