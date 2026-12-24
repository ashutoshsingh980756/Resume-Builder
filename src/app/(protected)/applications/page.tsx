import { requireUser } from "@/server/auth/session";
import { listResumes } from "@/server/resume/repository";
import { applications } from "@/server/applications";
import Tracker from "@/features/applications/Tracker";

export const metadata = { title: "Applications · Resume Builder" };

export default async function Applications() {
  const { id } = await requireUser("/applications");
  const [rows, resumes] = await Promise.all([applications(id), listResumes(id)]);
  return <Tracker key={id} initial={rows} resumes={resumes} owner={id} />;
}
