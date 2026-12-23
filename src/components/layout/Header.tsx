import { FilePenLine } from "lucide-react";
import Link from "next/link";
import NavBar from "./Navbar";

export default function Header() {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-4 sm:flex-row sm:px-8 sm:py-5">
        <Link href="/" className="flex items-center gap-2 text-xl font-bold tracking-tight text-slate-950">
          <FilePenLine aria-hidden="true" className="text-violet-700" size={26} />
          Resume Builder
        </Link>
        <NavBar />
      </div>
    </header>
  );
}
