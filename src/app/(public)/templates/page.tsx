import { currentUser } from "@/server/auth/session";
import TemplateGallery from "@/features/resume/components/TemplateGallery";

export const metadata = { title: "Compare résumé templates · Resume Builder" };

export default async function TemplateListPage() {
  const user = await currentUser();
  return <TemplateGallery key={user?.id ?? "guest"} owner={user?.id} />;
}
