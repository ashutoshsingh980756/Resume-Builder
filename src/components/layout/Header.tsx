import { FileText } from "lucide-react";
import Link from "next/link";
import NavBar from "./Navbar";

export default function Header() {
  return (
    <header className="relative z-20 border-b border-line bg-surface">
      <div className="page-width flex min-h-16 items-center justify-between gap-6 md:min-h-18">
        <Link href="/" className="inline-flex min-h-11 shrink-0 items-center gap-2.5 text-lg font-semibold tracking-tight">
          <FileText aria-hidden="true" className="text-brand" size={25} strokeWidth={2.2} />
          Resume Builder
        </Link>
        <NavBar />
      </div>
    </header>
  );
}
