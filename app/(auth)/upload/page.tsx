import { requireUser } from "@/lib/session";
export default async function UploadResume() {
  await requireUser("/upload");
  return <h1>Upload your Resume</h1>;
}
