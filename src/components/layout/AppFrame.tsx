"use client";

import { BriefcaseBusiness, FileText, LayoutDashboard, PanelsTopLeft } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import LogoutButton from "@/features/auth/components/LogoutButton";
import Brand from "./Brand";
import Navigation from "./Navigation";

const destinations = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/resumes", label: "My résumés", icon: FileText },
  { href: "/templates", label: "Templates", icon: PanelsTopLeft },
  { href: "/applications", label: "Applications", icon: BriefcaseBusiness },
];

function AccountLinks() {
  return (
    <>
      <Link href="/settings" className="action action-quiet">Settings</Link>
      <Link href="/contact" className="action action-quiet">Help &amp; support</Link>
      <LogoutButton />
    </>
  );
}

export default function AppFrame({ children, header, footer, signedIn }: {
  children: ReactNode; header: ReactNode; footer: ReactNode; signedIn: boolean;
}) {
  const path = usePathname();
  const main = <main id="main" tabIndex={-1} className="min-w-0 flex-1">{children}</main>;
  if (path.startsWith("/resumes/")) return main;
  const workspace = ["/dashboard", "/resumes", "/applications", "/settings", "/upload"].includes(path)
    || (path === "/templates" && signedIn);
  if (!workspace) return <>{header}{main}{footer}</>;

  return (
    <div className="flex min-h-dvh flex-col bg-canvas lg:flex-row">
      <header className="relative z-20 flex items-center justify-between border-b border-line bg-surface px-4 py-2 lg:hidden">
        <Brand compact />
        <Navigation accountOnly><AccountLinks /></Navigation>
      </header>
      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-surface p-1 pb-[max(0.25rem,env(safe-area-inset-bottom))] lg:sticky lg:top-0 lg:flex lg:h-dvh lg:w-56 lg:flex-col lg:overflow-y-auto lg:border-t-0 lg:border-r lg:p-4">
        <div className="mb-8 hidden lg:block"><Brand compact /></div>
        <nav aria-label="Workspace" className="grid grid-cols-4 lg:flex lg:flex-col lg:gap-1">
          {destinations.map(({ href, label, icon: Icon }) => (
            <Link key={href} href={href} aria-current={path === href ? "page" : undefined}
              className="flex min-h-11 flex-col items-center justify-center gap-1 rounded-lg py-2 text-[11px] font-medium text-muted hover:bg-canvas aria-[current=page]:bg-mint aria-[current=page]:text-teal lg:flex-row lg:justify-start lg:gap-3 lg:px-3 lg:text-sm">
              <Icon size={18} aria-hidden />{label}
            </Link>
          ))}
        </nav>
        <div className="mt-auto hidden flex-col items-start border-t border-line pt-3 lg:flex"><AccountLinks /></div>
      </div>
      <div className="min-w-0 flex-1 pb-[calc(5rem+env(safe-area-inset-bottom))] lg:pb-0">{main}</div>
    </div>
  );
}
