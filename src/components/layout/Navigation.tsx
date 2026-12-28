"use client";

import { Menu, X } from "lucide-react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";

const pages = [
  { href: "/#steps", label: "How it works" },
  { href: "/#features", label: "Features" },
  { href: "/templates", label: "Templates" },
  { href: "/#faq", label: "FAQs" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export default function Navigation({ children, accountOnly = false }: { children: ReactNode; accountOnly?: boolean }) {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const nav = useRef<HTMLElement>(null);
  const id = useId();
  const pathname = usePathname();

  useEffect(() => {
    if (!open) return;
    function outside(event: Event) {
      if (!nav.current?.contains(event.target as Node)) setOpen(false);
    }
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        button.current?.focus();
      }
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  return (
    <nav aria-label="Main" ref={nav} className="lg:flex-1">
      <button type="button" ref={button} aria-controls={id} aria-expanded={open}
        aria-label={open ? "Close navigation" : "Open navigation"}
        className="grid size-11 place-items-center rounded-lg hover:bg-canvas lg:hidden"
        onClick={() => setOpen(!open)}>
        {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
      </button>
      <div id={id} onClick={event => {
        if ((event.target as Element).closest("a")) setOpen(false);
      }} className={`${open ? "flex" : "hidden"} absolute inset-x-0 top-full flex-col border-y border-line bg-surface px-5 py-3 shadow-sm lg:static lg:flex lg:flex-row lg:items-center lg:gap-4 lg:border-0 lg:p-0 lg:shadow-none`}>
        {!accountOnly && pages.map(({ href, label }) => (
          <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined}
            className={`inline-flex min-h-11 items-center text-sm font-medium text-muted hover:text-ink aria-[current=page]:text-brand-hover lg:first:ml-5 ${href === "/about" || href === "/contact" ? "lg:hidden" : ""}`}>
            {label}
          </Link>
        ))}
        <div className="mt-2 flex flex-wrap items-center gap-2 border-t border-line pt-3 lg:mt-0 lg:ml-auto lg:border-0 lg:pt-0">
          {children}
        </div>
      </div>
    </nav>
  );
}
