import { ArrowRight, Mail, Plus } from "lucide-react";
import Link from "next/link";

export const metadata = { title: "Contact | Resume Builder" };

const questions = [
  ["How do I import an existing résumé?", "Sign in and choose Import on your dashboard. Select a text-based PDF or a UTF-8 text file up to 2 MB. Check the extracted details before saving a new draft."],
  ["Can I undo a saved change?", "Open the saved résumé in the editor and choose Version history. Preview a previous version, then select Restore version. You can revisit up to 20 previous saves."],
  ["How do I download a PDF?", "Choose Print in the editor or preview. If your browser offers Save as PDF, select it as the destination and save the file."],
];

export default function ContactPage() {
  return (
    <article className="mx-auto grid grid-cols-1 max-w-6xl gap-12 px-6 py-12 text-slate-950 sm:px-10 lg:grid-cols-2 lg:gap-20 lg:py-24">
      <div className="min-w-0">
        <p className="mb-5 text-xs font-bold uppercase tracking-[0.18em] text-brand-hover">Contact Resume Builder</p>
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">Get in touch</h1>
        <p className="mt-5 text-lg leading-8 text-slate-600">
          Have a question or an idea for Resume Builder? Our support inbox is coming soon.
        </p>
        <div className="mt-8 rounded-2xl bg-brand-soft p-6">
          <Mail aria-hidden="true" size={26} className="mb-4 text-brand-hover" />
          <p className="[overflow-wrap:anywhere] font-semibold sm:text-lg">support@resumebuilder.example</p>
          <p className="mt-2 text-sm leading-6 text-slate-600">This is a placeholder address. It can’t receive messages.</p>
        </div>
      </div>
      <section className="min-w-0 lg:pt-9">
        <h2 className="mb-5 text-2xl font-bold tracking-tight">Common questions</h2>
        <div className="divide-y divide-slate-200 border-y border-slate-200">
          {questions.map(([question, answer]) => (
            <details key={question} className="group py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-5 font-semibold hover:text-brand-hover">
                {question}
                <Plus size={20} aria-hidden="true" className="shrink-0 text-brand-hover group-open:rotate-45" />
              </summary>
              <p className="mt-3 leading-7 text-slate-600">{answer}</p>
            </details>
          ))}
        </div>
        <Link href="/about" className="mt-7 inline-flex items-center gap-2 font-semibold text-brand-hover hover:underline">
          About Resume Builder <ArrowRight aria-hidden="true" size={17} />
        </Link>
      </section>
    </article>
  );
}
