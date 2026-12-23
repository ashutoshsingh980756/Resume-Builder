import { History } from "./History";
import type { Resume } from "@/features/resume/schema";

const heading = "text-xl font-bold text-blue-600";

export default function CreativeTemplate({ data }: { data: Resume }) {
  return (
    <div className="max-w-4xl mx-auto bg-white shadow-xl rounded-lg overflow-hidden">
      <header className="bg-gradient-to-r from-blue-500 to-purple-600 text-white p-6 text-center">
        <h1 className="text-3xl font-bold">{data.name}</h1>
        <p>
          {[data.email, data.phone, data.address].filter(Boolean).join(" | ")}
        </p>
      </header>

      <div className="p-6">
        {data.summary.trim() && (<section className="mb-6">
          <h2 className={heading}>Profile</h2>
          <p>{data.summary}</p>
        </section>)}

        <History
          data={data}
          heading={heading}
          date="text-sm text-gray-500"
          section="mb-6"
          job="mb-4 border-l-4 border-purple-500 pl-3"
          school="mb-4 border-l-4 border-blue-400 pl-3"
        />

        {data.skills.length > 0 && <><section>
          <h2 className={heading}>Skills</h2>
          <div className="flex flex-wrap gap-2 mt-2">
            {data.skills.map((skill, idx) => (
              <span
                key={idx}
                className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm"
              >
                {skill}
              </span>
            ))}
          </div>
        </section></>}
      </div>
    </div>
  );
}
