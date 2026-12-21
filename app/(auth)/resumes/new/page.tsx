import { requireUser } from "@/lib/session";
import { cvDestination } from "@/lib/auth-paths";

import { Suspense } from "react";
import PageWrapper from "./pageWrapper";
import Loading from "./loading";

export default async function NewResume({ searchParams }: {
  searchParams: Promise<{ template?: string }>;
}) {
  const { template } = await searchParams;
  const path = cvDestination(`/resumes/new?template=${template}`);
  await requireUser(path === "/dashboard" ? "/resumes/new" : path);

  return (
    <div className="p-6 min-h-screen bg-gray-50">
      <Suspense fallback={<Loading />}>
        <PageWrapper />
      </Suspense>
    </div>
  );
}
