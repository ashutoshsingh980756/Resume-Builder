import ResumeViewer from "../resume/components/ResumeViewer";
import type { Kind, Snapshot } from "./selection";

export default function Published({ snapshot, kind }: { snapshot: Snapshot; kind: Kind }) {
  return <article className="mx-auto max-w-4xl px-3 py-8">
    <p className="mb-4 text-sm font-semibold text-muted">{kind === "private" ? "Shared résumé · View only" : "Portfolio"}</p>
    <div className="@container [overflow-wrap:anywhere]">
      <ResumeViewer data={snapshot.content} template={snapshot.templateId} />
    </div>
  </article>;
}
