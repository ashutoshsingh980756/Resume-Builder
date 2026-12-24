import type { Resume } from "../../schema";

function month(value: string) {
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(value)) return value;
  return new Date(value + "-01T00:00:00Z").toLocaleDateString("en-GB", {
    month: "short", year: "numeric", timeZone: "UTC",
  });
}

type Props = {
  kind: "education" | "experience";
  data: Resume;
  heading: string;
  date: string;
  section?: string;
  job?: string;
  school?: string;
  separator?: string;
};

export function History({
  kind, data, heading, date, section = "mb-4", job = "mb-3", school = "mb-3", separator = " - ",
}: Props) {
  return (
    <>
      {kind === "experience" && data.experience.length > 0 && <section className={section}>
        <h2 className={heading}>Experience</h2>
        {data.experience.map((item, index) => (
          <div key={index} className={job}>
            <h3 className="font-bold">{[item.jobTitle, item.company].filter(Boolean).join(separator)}</h3>
            <p className={date}>{[item.startDate, item.endDate].filter(Boolean).map(month).join(" - ")}</p>
            {item.role && <p>{item.role}</p>}
            <p className="whitespace-pre-line">{item.description}</p>
          </div>
        ))}
      </section>}
      {kind === "education" && data.education.length > 0 && <section className={section}>
        <h2 className={heading}>Education</h2>
        {data.education.map((item, index) => (
          <div key={index} className={school}>
            <h3 className="font-bold">{[item.degree, item.school].filter(Boolean).join(" - ")}</h3>
            <p className={date}>{[item.startDate, item.endDate].filter(Boolean).map(month).join(" - ")}</p>
            <p>{item.institution}</p>
            <p>{item.description}</p>
          </div>
        ))}
      </section>}
    </>
  );
}
