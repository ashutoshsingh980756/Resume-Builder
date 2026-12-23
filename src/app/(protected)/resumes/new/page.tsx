import { geminiApiKey } from "@/config/env.server";
import { requireUser } from "@/server/auth/session";
import { resolveTemplate } from "@/features/resume/catalog";
import Workspace from "@/features/resume/Workspace";

export default async function NewResume({ searchParams }: {
  searchParams: Promise<{ template?: string | string[] }>;
}) {
  const templateId = resolveTemplate((await searchParams).template);
  const user = await requireUser(`/resumes/new?template=${templateId}`);
  const draft = {
    title: "Untitled résumé",
    templateId,
    content: {
      name: user.name, email: user.email, phone: "", address: "", summary: "",
      skills: [], experience: [], education: [],
    },
  };
  return <Workspace owner={user.id} key={user.id + templateId} initial={draft} aiEnabled={Boolean(geminiApiKey())} />;
}
