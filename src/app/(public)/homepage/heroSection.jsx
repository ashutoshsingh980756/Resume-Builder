import { ActionLink } from "@/components/ui/Action";
import { authPath } from "@/features/auth/auth-paths";
import ResumeViewer from "@/features/resume/components/ResumeViewer";
import { resumeMockData } from "@/features/resume/sample";

export default function HeroSection({ signedIn }) {
  const destination = path => signedIn ? path : authPath("/login", path);
  return (
    <section className="page-width grid items-center gap-10 py-10 lg:grid-cols-[.85fr_1.15fr] lg:py-16">
      <div>
        <h1 className="max-w-lg text-4xl font-semibold tracking-tight text-balance sm:text-5xl lg:text-6xl">
          Create a résumé for your next role.
        </h1>
        <p className="mt-5 max-w-md text-lg leading-8 text-muted">
          Start with a template or bring a résumé you already have. Edit each section and see how it fits on the page.
        </p>
        <div className="mt-7 flex flex-wrap gap-3">
          <ActionLink href={destination("/templates")}>Create a résumé</ActionLink>
          <ActionLink variant="secondary" href={destination("/upload")}>Import a résumé</ActionLink>
        </div>
        <p className="mt-5 max-w-md text-sm leading-6 text-muted">
          Drafts are private to your account. Use Print to save a PDF when you’re ready.
        </p>
      </div>
      <figure className="min-w-0 rounded-lg bg-canvas p-3 sm:p-6">
        <div className="@container [overflow-wrap:anywhere] [&_h1]:text-2xl [&_h2]:text-base [&_h3]:text-sm [&_p]:text-sm">
          <ResumeViewer template="classic" data={resumeMockData} />
        </div>
        <figcaption className="mt-3 text-center text-sm text-muted">Example résumé · Classic template</figcaption>
      </figure>
    </section>
  );
}
