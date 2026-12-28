import { geminiApiKey } from "@/config/env.server";
import { requireUser } from "@/server/auth/session";
import { resolveTemplate } from "@/features/resume/catalog";
import { isAccent } from "@/features/resume/accents";
import { defaults } from "@/features/resume/design";
import Workspace from "@/features/resume/Workspace";

export default async function NewResume({ searchParams }: {
  searchParams: Promise<{ template?: string | string[]; accent?: string | string[] }>;
}) {
  const params = await searchParams;
  const templateId = resolveTemplate(params.template);
  const accent = isAccent(params.accent) ? params.accent : undefined;
  const destination = `/resumes/new?template=${templateId}` + (accent ? `&accent=${accent}` : "");
  const user = await requireUser(destination);
  const draft = {
    title: "Untitled résumé",
    templateId,
    content: {
      name: user.name, email: user.email, phone: "", address: "", summary: "",
      design: accent ? { ...defaults, accent } : undefined,
      skills: [], experience: [], education: [],
    },
  };
  return <Workspace owner={user.id} key={user.id + destination} initial={draft} aiEnabled={Boolean(geminiApiKey())} />;
}
