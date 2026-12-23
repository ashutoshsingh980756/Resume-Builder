import { ActionLink } from "@/components/ui/Action";
import { requireUser } from "@/server/auth/session";

import { catalog, templateIds } from "@/features/resume/catalog";
import ResumeViewer from "@/features/resume/components/ResumeViewer";
import { resumeMockData } from "@/features/resume/sample";

export default async function TemplateListPage() {
  await requireUser("/templates");
  return (
    <div className="max-w-6xl mx-auto py-16 px-4">
      <div className="text-center mb-12">
        <h1 className="page-title">
          Choose a Resume Template
        </h1>
        <p className="mt-3 text-gray-500">
          Pick a design — we&apos;ll drop your details straight in.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
        {templateIds.map(id => {
          const template = catalog[id];

          return (
            <div
              key={id}
              className="group rounded-2xl border border-gray-200 bg-white overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
            >
              <div
                className={`h-1.5 ${template.accent}`}
              />

              <div className="h-80 overflow-hidden bg-gray-100 flex items-center justify-center select-none">
                <div className="w-[896px] shrink-0 scale-[0.35] pointer-events-none shadow-lg">
                  <ResumeViewer template={id} data={resumeMockData} />
                </div>
              </div>

              <div className="p-5">
                <h2 className="text-lg font-semibold text-gray-900">
                  {template.name} Template
                </h2>
                <p className="text-sm text-gray-500 mt-1">
                  {template.description}
                </p>
                <ActionLink
                  href={`/resumes/new?template=${id}`}
                  className="mt-4 w-full"
                >
                  Use This Template
                </ActionLink>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
