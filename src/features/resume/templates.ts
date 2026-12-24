import type { TemplateId } from "./catalog";

export type Layout = {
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
};
