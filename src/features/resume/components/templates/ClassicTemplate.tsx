import { History } from "./History";
import type { Resume } from "@/features/resume/schema";

const heading = "text-xl font-semibold border-b border-gray-400 mb-2";

export default function ClassicTemplate({ data }: { data: Resume }) {
  return (
    <div className="max-w-3xl mx-auto p-8 border border-gray-300 bg-white text-gray-900">
      <header className="text-center mb-6">
        <h1 className="text-3xl font-bold">{data.name}</h1>
        <p className="text-sm">
          {[data.email, data.phone, data.address].filter(Boolean).join(" | ")}
        </p>
      </header>

      {data.summary.trim() && (<section className="mb-4">
        <h2 className={heading}>
          Summary
        </h2>
        <p>{data.summary}</p>
      </section>)}

      <History data={data} heading={heading} date="text-sm italic" />

      {data.skills.length > 0 && <><section>
        <h2 className={heading}>
          Skills
        </h2>
        <p>{data.skills.join(", ")}</p>
      </section></>}
    </div>
  );
}
