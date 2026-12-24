import { ArrowRight, Plus } from "lucide-react";
import Link from "next/link";

export const metadata = { title: "Contact | Resume Builder" };

const questions = [
  ["What if my résumé hasn’t saved?", "Keep the editor tab open and check your connection. Choose Save and wait for the Saved message. If another version exists, copy any unsaved changes before reloading."],
  ["Who can access my draft?", "Sign in with the same account to see your drafts. Import reads the file in your browser. Using writing help sends the selected section details to Google Gemini."],
  ["How do I import an existing résumé?", "Sign in and choose Import on your dashboard. Select a text-based PDF or a UTF-8 text file up to 2 MB. Check the extracted details before saving a new draft."],
  ["Can I undo a saved change?", "Open the saved résumé in the editor and choose Version history. Preview a previous version, then select Restore version. You can revisit up to 20 previous saves."],
  ["How do I download a PDF?", "Choose Print in the editor or preview. If your browser offers Save as PDF, select it as the destination and save the file."],
];

export default function ContactPage() {
  return (
    <article className="mx-auto grid grid-cols-1 max-w-6xl gap-12 px-6 py-12 text-slate-950 sm:px-10 lg:grid-cols-2 lg:gap-20 lg:py-24">
      <div className="min-w-0">
        <h1 className="page-title">Help and contact</h1>
        <p className="mt-4 text-muted">Find answers about saving, importing and printing your résumé.</p>
        <div className="mt-8 border-t border-line pt-5">
          <h2 className="font-semibold">Email support is unavailable</h2>
          <p className="mt-2 text-sm text-muted">The placeholder address <span className="[overflow-wrap:anywhere]">support@resumebuilder.example</span> can’t receive messages.</p>
        </div>
      </div>
      <section className="min-w-0 lg:pt-0">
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
