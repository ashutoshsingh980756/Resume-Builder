import Link from "next/link";
import { authPath } from "@/features/auth/auth-paths";
import { catalog, templateIds } from "@/features/resume/catalog";
import TemplateThumbnail from "@/features/resume/library/TemplateThumbnail";

export default function PickTemplate({ signedIn }: { signedIn: boolean }) {
  return (
    <section className="page-width pb-16">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-2xl font-semibold tracking-tight">Choose a template</h2>
        <Link href="/templates" className="text-link">Compare templates</Link>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {templateIds.map(id => {
          const path = "/resumes/new?template=" + id;
          return (
            <Link key={id} href={signedIn ? path : authPath("/login", path)} prefetch={false}
              className="flex items-center gap-4 rounded-lg border border-line p-4 hover:border-brand">
              <div className="h-24 shrink-0"><TemplateThumbnail template={id} /></div>
              <div>
                <h3 className="font-semibold">{catalog[id].name}</h3>
                <p className="mt-2 text-sm text-muted">{catalog[id].description}</p>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
