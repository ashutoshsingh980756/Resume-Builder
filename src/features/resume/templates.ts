import type { TemplateId } from "./catalog";

export type SectionId = "summary" | "education" | "experience" | "skills";
export const standardOrder: SectionId[] = ["summary", "experience", "education", "skills"];

export type Layout = {
  order?: SectionId[];
  page: string;
  header: string;
  name: string;
  contact?: string;
  body?: string;
  heading: string;
  date: string;
  section?: string;
  job?: string;
  school?: string;
  separator?: string;
  summary?: string;
  skills?: "tags" | "sidebar";
};

export const templateRegistry: Record<TemplateId, Layout> = {
  classic: {
    page: "max-w-3xl mx-auto p-8 border border-gray-300 bg-white text-gray-900",
    header: "text-center mb-6", name: "text-3xl font-bold", contact: "text-sm",
    heading: "text-xl font-semibold border-b border-gray-400 mb-2", date: "text-sm italic",
  },
  modern: {
    page: "max-w-4xl mx-auto grid grid-cols-3 @max-lg:block print:grid bg-gray-50 text-gray-800 rounded-lg shadow-lg overflow-hidden",
    header: "bg-gray-900 text-white p-6 col-span-1", name: "text-2xl font-bold mb-2",
    contact: "text-sm", body: "col-span-2 p-6", skills: "sidebar",
    heading: "text-xl font-semibold text-gray-900", date: "text-sm text-gray-600", separator: " @ ",
  },
  creative: {
    page: "max-w-4xl mx-auto bg-white shadow-xl rounded-lg overflow-hidden",
    header: "bg-gradient-to-r from-blue-500 to-purple-600 text-white p-6 text-center",
    name: "text-3xl font-bold", body: "p-6", summary: "Profile", skills: "tags",
    heading: "text-xl font-bold text-blue-600", date: "text-sm text-gray-500", section: "mb-6",
    job: "mb-4 border-l-4 border-purple-500 pl-3", school: "mb-4 border-l-4 border-blue-400 pl-3",
  },
  executive: {
    page: "bg-white p-10 text-stone-900",
    header: "mb-7 border-b-2 border-stone-800 pb-4", name: "font-serif text-4xl font-semibold",
    contact: "mt-2 text-sm text-stone-700", summary: "Leadership profile",
    heading: "mb-2 font-serif text-2xl text-stone-800", date: "text-sm italic text-stone-600", section: "mb-6",
  },
  developer: {
    page: "bg-white p-8 text-slate-900", header: "mb-5 border-l-4 border-teal-700 pl-4",
    name: "font-mono text-3xl font-bold tracking-tight", contact: "text-sm text-slate-600",
    heading: "font-mono font-bold text-teal-800 mb-2", date: "font-mono text-sm text-slate-600",
    separator: " / ", order: ["skills", "summary", "experience", "education"],
  },
  graduate: {
    page: "bg-white p-8 text-gray-900", header: "bg-indigo-50 text-indigo-950 p-5 mb-6",
    name: "text-3xl font-semibold", contact: "mt-1 text-sm",
    heading: "text-indigo-900 text-lg font-bold mb-2 border-b border-indigo-200", date: "text-sm text-indigo-800",
    order: ["education", "summary", "skills", "experience"],
  },
  minimal: {
    page: "bg-white p-10 text-zinc-900", header: "mb-8", name: "text-3xl font-medium tracking-tight",
    contact: "mt-1 text-sm", heading: "text-xs uppercase tracking-widest font-bold mb-2 text-zinc-600",
    date: "text-sm text-zinc-600", section: "mb-7",
  },
  compact: {
    page: "bg-white p-4 text-gray-900 text-sm leading-snug", header: "mb-3",
    name: "text-2xl font-bold text-sky-950", contact: "text-xs",
    heading: "bg-sky-50 text-sky-950 px-2 font-bold mb-1", date: "text-xs text-slate-700",
    section: "mb-3", job: "mb-2", school: "mb-2",
  },
};
