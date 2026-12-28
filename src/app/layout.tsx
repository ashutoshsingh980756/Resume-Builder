import { GeistSans } from "geist/font/sans";
import type { Metadata } from "next";
import AppFrame from "@/components/layout/AppFrame";
import { currentUser } from "@/server/auth/session";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import "../styles/globals.css";

// Never reuse a document nonce across requests.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Resume Builder",
  icons: { icon: "/folded-r.svg" },
  description: "Build and tailor résumés, download PDF or Word files and track job applications.",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const signedIn = Boolean(await currentUser());
  return (
    <html lang="en" className={GeistSans.variable}>
      <body className="flex min-h-dvh flex-col antialiased">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:bg-surface focus:p-3">Skip to content</a>
        <AppFrame signedIn={signedIn} header={<Header signedIn={signedIn} />} footer={<Footer />}>
          {children}
        </AppFrame>
      </body>
    </html>
  );
}
