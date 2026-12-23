import { History } from "./History";
import type { Resume } from "@/features/resume/schema";

const heading = "text-xl font-semibold text-gray-900";

export default function ModernTemplate({ data }: { data: Resume }) {
  return (
    <div className="max-w-4xl mx-auto grid grid-cols-3 @max-lg:block print:grid bg-gray-50 text-gray-800 rounded-lg shadow-lg overflow-hidden">
      <aside className="bg-gray-900 text-white p-6 col-span-1">
        <h1 className="text-2xl font-bold mb-2">{data.name}</h1>
        <p className="text-sm">{data.email}</p>
        <p className="text-sm">{data.phone}</p>
        <p className="text-sm">{data.address}</p>

        {data.skills.length > 0 && <><h2 className="mt-6 font-semibold border-b border-gray-700 pb-1">
          Skills
        </h2>
        <ul className="mt-2 list-disc list-inside text-sm space-y-1">
          {data.skills.map((skill, idx) => (
            <li key={idx}>{skill}</li>
          ))}
        </ul></>}
      </aside>

      <div className="col-span-2 p-6">
        {data.summary.trim() && (<section className="mb-4">
          <h2 className={heading}>Summary</h2>
          <p>{data.summary}</p>
        </section>)}

        <History data={data} heading={heading} date="text-sm text-gray-600" separator=" @ " />
      </div>
    </div>
  );
}
