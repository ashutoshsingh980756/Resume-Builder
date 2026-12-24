import Workspace from "@/features/resume/Workspace";
import { loadResumePage, type ResumePageProps } from "@/server/resume/load-page";

export default async function Page(props: ResumePageProps) {
  const { resume, owner } = await loadResumePage(props, "preview");
  return <Workspace owner={owner} key={resume.id} initial={resume} preview/>;
}
