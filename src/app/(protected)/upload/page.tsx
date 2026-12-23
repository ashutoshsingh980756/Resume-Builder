import { requireUser } from "@/server/auth/session";
import ImportResume from "@/features/resume/ImportResume";

export default async function UploadResume() {
  const owner = await requireUser("/upload");
  return <ImportResume owner={owner.id} />;
}
