import type { Resume } from "../../schema";

type Props = {
  data: Resume;
  heading: string;
  date: string;
  section?: string;
  job?: string;
  school?: string;
  separator?: string;
};

export function History({
  data, heading, date, section = "mb-4", job = "mb-3", school = "mb-3", separator = " - ",
}: Props) {
  return (
    <>
      <section className={section}>
        <h2 className={heading}>Experience</h2>
        {data.experience.map((item, index) => (
          <div key={index} className={job}>
            <h3 className="font-bold">{[item.jobTitle, item.company].filter(Boolean).join(separator)}</h3>
            <p className={date}>{[item.startDate, item.endDate].filter(Boolean).join(" - ")}</p>
            <p>{item.description}</p>
          </div>
        ))}
      </section>
      <section className={section}>
        <h2 className={heading}>Education</h2>
        {data.education.map((item, index) => (
          <div key={index} className={school}>
            <h3 className="font-bold">{[item.degree, item.school].filter(Boolean).join(" - ")}</h3>
            <p className={date}>{[item.startDate, item.endDate].filter(Boolean).join(" - ")}</p>
            <p>{item.institution}</p>
            <p>{item.description}</p>
          </div>
        ))}
      </section>
    </>
  );
}
