import { geminiApiKey } from "@/config/env.server";
import Workspace from "@/features/resume/Workspace";
import { loadResumePage, type ResumePageProps } from "@/server/resume/load-page";

export default async function Page(props: ResumePageProps) {
  const resume = await loadResumePage(props, "edit");
  return <Workspace aiEnabled={Boolean(geminiApiKey())} key={resume.id} initial={resume} />;
}
