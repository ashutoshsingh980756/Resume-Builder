import Link from "next/link";
import { ArrowRight, ArrowUpRight, Check } from "lucide-react";

export const metadata = { title: "About | Resume Builder" };

export default function AboutPage() {
  return (
    <article className="mx-auto max-w-6xl px-6 py-12 text-slate-950 sm:px-10 lg:py-20">
      <div className="grid items-center gap-12 lg:grid-cols-[1.15fr_1fr] lg:gap-20">
        <div>
          <p className="mb-5 text-xs font-bold uppercase tracking-[0.18em] text-violet-700">About Resume Builder</p>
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
                <Check aria-hidden="true" className="mt-0.5 shrink-0 text-violet-700" size={18} />
                {item}
              </li>
            ))}
          </ul>
          <Link href="/templates" className="mt-8 inline-flex items-center gap-3 rounded-lg bg-violet-700 px-5 py-3 font-semibold text-white hover:bg-violet-800">
            Explore templates <ArrowRight aria-hidden="true" size={18} />
          </Link>
        </div>

        <div aria-hidden="true" className="flex items-center justify-center overflow-hidden rounded-3xl bg-violet-100 px-7 py-12 sm:py-16">
          <div className="w-full max-w-xs rotate-3 rounded-md bg-white p-6 shadow-xl shadow-violet-950/15 sm:p-9">
            <div className="mb-5 h-1.5 w-10 bg-violet-700" />
            <p className="text-2xl font-bold tracking-tight">Alex Morgan</p>
            <p className="mt-1 text-sm text-violet-700">Product designer</p>
            {["Profile", "Experience", "Education"].map(label => (
              <div key={label} className="mt-6 space-y-2">
                <p className="text-xs font-bold uppercase tracking-widest">{label}</p>
                <div className="h-1.5 rounded-full bg-slate-200" />
                <div className="h-1.5 w-4/5 rounded-full bg-slate-200" />
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="mt-14 flex flex-wrap items-center justify-between gap-6 border-t border-slate-200 pt-8 lg:mt-20">
        <div className="flex items-center gap-4">
          <span aria-hidden="true" className="grid size-12 place-items-center rounded-full bg-slate-950 font-semibold text-white">AS</span>
          <div>
            <p className="text-sm text-slate-500">Created by</p>
            <a className="inline-flex items-center gap-1 font-semibold hover:text-violet-700" href="https://github.com/ashutoshsingh980756">
              Ashutosh Singh <ArrowUpRight aria-label="GitHub profile" size={16} />
            </a>
          </div>
        </div>
        <Link href="/contact" className="inline-flex items-center gap-2 font-semibold text-violet-700 hover:underline">Get in touch <ArrowRight aria-hidden="true" size={17} /></Link>
      </div>
    </article>
  );
}
