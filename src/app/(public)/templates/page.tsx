import { currentUser } from "@/server/auth/session";
import { authPath } from "@/features/auth/auth-paths";
import { ActionLink } from "@/components/ui/Action";
import { catalog, templateIds } from "@/features/resume/catalog";
import ResumeViewer from "@/features/resume/components/ResumeViewer";
import { resumeMockData } from "@/features/resume/sample";
import TemplatePreview from "@/features/resume/components/TemplatePreview";

export const metadata = { title: "Compare résumé templates · Resume Builder" };

export default async function TemplateListPage() {
  const user = await currentUser();
  return (
    <section className="page-width py-10 sm:py-14">
      <h1 className="page-title">Compare résumé templates</h1>
      <p className="mt-2 max-w-xl text-muted">
        Compare the same example in {templateIds.length} layouts. You can switch templates later without retyping your details.
      </p>
      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {templateIds.map(id => {
          const path = "/resumes/new?template=" + id;
          const template = catalog[id];
          return (
            <article key={id} className="flex min-w-0 flex-col">
              <TemplatePreview name={template.name}>
                <ResumeViewer template={id} data={resumeMockData} />
              </TemplatePreview>
              <h2 className="mt-4 text-xl font-semibold">{template.name}</h2>
              <p className="mt-1 mb-4 flex-1 text-muted">{template.description}</p>
              <ActionLink href={user ? path : authPath("/login", path)} prefetch={false}>Use {template.name}</ActionLink>
            </article>
          );
        })}
      </div>
    </section>
  );
}
