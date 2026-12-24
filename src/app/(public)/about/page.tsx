import ResumeViewer from "@/features/resume/components/ResumeViewer";
import { resumeMockData } from "@/features/resume/sample";
import { ActionLink } from "@/components/ui/Action";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Check } from "lucide-react";

export const metadata = { title: "About | Resume Builder" };

export default function AboutPage() {
  return (
    <article className="mx-auto max-w-6xl px-6 py-12 text-slate-950 sm:px-10 lg:py-20">
      <div className="grid items-center gap-12 lg:grid-cols-[1.15fr_1fr] lg:gap-20">
        <div>
          <p className="mb-5 text-xs font-bold uppercase tracking-[0.18em] text-brand-hover">About Resume Builder</p>
          <h1 className="text-4xl font-bold tracking-tight text-balance sm:text-5xl lg:text-6xl">Make your experience easy to see.</h1>
          <p className="mt-6 text-lg leading-8 text-slate-600">
            Whether you’re applying for your first job or changing careers, Resume Builder helps you turn your experience into a résumé tailored to the role.
          </p>
          <ul className="mt-7 space-y-3 text-slate-700">
            {[
              "Start with a template or import a PDF or text file.",
              "Preview edits as you write, with optional AI suggestions.",
              "Revisit earlier drafts and print the version you like.",
            ].map(item => (
              <li key={item} className="flex items-start gap-3">
                <Check aria-hidden="true" className="mt-0.5 shrink-0 text-brand-hover" size={18} />
                {item}
              </li>
            ))}
          </ul>
          <ActionLink href="/templates" className="mt-8">
            Explore templates <ArrowRight aria-hidden="true" size={18} />
          </ActionLink>
        </div>

        <figure className="@container min-w-0 rounded-lg bg-canvas p-3 [overflow-wrap:anywhere]">
          <ResumeViewer template="modern" data={resumeMockData} />
          <figcaption className="mt-3 text-center text-sm text-muted">A sample résumé in the Modern layout</figcaption>
        </figure>
      </div>
      <div className="mt-14 flex flex-wrap items-center justify-between gap-6 border-t border-slate-200 pt-8 lg:mt-20">
        <div className="flex items-center gap-4">
          <span aria-hidden="true" className="grid size-12 place-items-center rounded-full bg-slate-950 font-semibold text-white">AS</span>
          <div>
            <p className="text-sm text-slate-500">Created by</p>
            <a className="inline-flex items-center gap-1 font-semibold hover:text-brand-hover" href="https://github.com/ashutoshsingh980756">
              Ashutosh Singh <ArrowUpRight aria-label="GitHub profile" size={16} />
            </a>
          </div>
        </div>
        <Link href="/contact" className="inline-flex items-center gap-2 font-semibold text-brand-hover hover:underline">Help and contact <ArrowRight aria-hidden="true" size={17} /></Link>
      </div>
    </article>
  );
}
