import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function PickTemplate() {
  return (
    <section className="mx-auto max-w-7xl px-4 pb-10">
      <div className="flex flex-wrap items-center justify-between gap-5 rounded-2xl bg-brand-soft p-6 sm:p-8">
        <div>
          <h2 className="text-xl font-semibold text-slate-950">Choose a résumé template</h2>
          <p className="mt-1 text-slate-600">Preview Classic, Modern and Creative before you start.</p>
        </div>
        <Link href="/templates" className="inline-flex items-center gap-2 font-semibold text-brand-hover hover:underline">
          Browse templates <ArrowRight aria-hidden="true" size={18} />
        </Link>
      </div>
    </section>
  );
}
