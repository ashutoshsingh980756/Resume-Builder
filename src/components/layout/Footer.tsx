import Brand from "./Brand";
import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t border-line bg-surface text-sm text-muted">
      <div className="page-width flex flex-wrap items-center justify-between gap-x-6 py-3">
        <Brand compact />
        <Link className="action action-quiet" href="/about">About</Link>
        <Link className="inline-flex min-h-11 items-center underline-offset-4 hover:underline" href="/contact">Help &amp; support</Link>
      </div>
    </footer>
  );
}
