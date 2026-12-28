import { currentUser } from "@/server/auth/session";
import { ActionLink } from "@/components/ui/Action";
import HeroSection from "./homepage/heroSection";
import PickTemplate from "./homepage/pickTemplate";
import Features from "./homepage/Features";

const steps = [
  ["Choose a starting point", "Pick a layout or bring in an existing PDF or text file."],
  ["Make it yours", "Edit each section, choose a heading color and watch the page update."],
  ["Download and apply", "Review your résumé, export a PDF or Word file and track your application."],
];
const benefits = [
  ["Private drafts", "You choose when to share a link or publish a portfolio."],
  ["Flexible layouts", "Switch templates without retyping your details."],
  ["Two export formats", "Download a PDF for the designed layout or Word for editable text."],
];
const questions = [
  ["Can I use my existing résumé?", "Import a text-based PDF or plain text file and review the extracted details before saving."],
  ["Can I change templates later?", "Yes. Open Design in the editor to choose another template without losing your content."],
  ["How do I keep a separate résumé for each role?", "Open the actions menu on a saved résumé and choose Duplicate. Edit the copy for the next application."],
  ["Will my work be saved?", "Sign in to save private drafts. Check the save status before leaving the editor."],
];

function Highlights({ rows, numbered }: { rows: string[][]; numbered?: boolean }) {
  return <ol className="mt-7 grid gap-6 md:grid-cols-3">
    {rows.map(([title, description], index) => <li key={title} className="flex gap-3">
      <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-full bg-mint font-semibold text-teal">{numbered ? index + 1 : "✓"}</span>
      <div><h3 className="mt-1 text-lg font-semibold tracking-tight">{title}</h3>
        <p className="mt-2 leading-relaxed text-muted">{description}</p></div>
    </li>)}
  </ol>;
}

export default async function Home() {
  const user = await currentUser();
  return <>
    <HeroSection signedIn={Boolean(user)} />
    <section id="steps" className="border-y border-line bg-canvas py-10">
      <div className="page-width"><h2 className="page-title">How it works</h2><Highlights rows={steps} numbered /></div>
    </section>
    <Features />
    <PickTemplate signedIn={Boolean(user)} />
    <section className="page-width py-12">
      <h2 className="page-title">Why Resume Builder?</h2><Highlights rows={benefits} />
    </section>
    <section id="faq" className="page-width grid gap-6 border-t border-line py-12 md:grid-cols-[1fr_1.5fr]">
      <h2 className="page-title">Frequently asked questions</h2>
      <div>{questions.map(([q,a]) => <details key={q} className="border-b border-line py-4">
        <summary className="font-semibold">{q}</summary><p className="mt-2 text-muted">{a}</p>
      </details>)}</div>
    </section>
    <div className="page-width pb-12">
      <section className="flex flex-wrap items-center justify-between gap-5 rounded-2xl bg-mint p-8">
        <h2 className="page-title">Ready to build your résumé?</h2><ActionLink href="/templates">Create a résumé</ActionLink>
      </section>
    </div>
  </>;
}
