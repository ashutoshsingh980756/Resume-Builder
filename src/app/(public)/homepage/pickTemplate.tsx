import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { authPath } from "@/features/auth/auth-paths";
import { catalog, templateIds } from "@/features/resume/catalog";
import TemplateThumbnail from "@/features/resume/library/TemplateThumbnail";

export default function PickTemplate({ signedIn }: { signedIn: boolean }) {
  return <section className="bg-canvas py-10">
    <div className="page-width">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h2 className="page-title">Popular templates</h2>
        <Link href="/templates" className="text-link">View all {templateIds.length} →</Link>
      </div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {(["classic", "creative", "graduate", "developer"] as const).map(id => {
          const path = "/resumes/new?template=" + id;
          return <Link key={id} href={signedIn ? path : authPath("/login", path)} prefetch={false}
            className="overflow-hidden rounded-xl border border-line bg-surface hover:border-brand">
            <div className="flex h-36 justify-center bg-brand-soft pt-4 sm:h-56"><TemplateThumbnail template={id} /></div>
            <h3 className="flex items-center justify-between p-3 text-sm font-semibold">{catalog[id].name}<ArrowRight aria-hidden size={16} /></h3>
          </Link>;
        })}
      </div>
    </div>
  </section>;
}
