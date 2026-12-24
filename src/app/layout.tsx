import { GeistSans } from "geist/font/sans";
import type { Metadata } from "next";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import "../styles/globals.css";

// Never reuse a document nonce across requests.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Resume Builder",
  description: "Create, edit and print your résumé.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={GeistSans.variable}>
      <body className="flex min-h-dvh flex-col antialiased">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:bg-surface focus:p-3">Skip to content</a>
        <Header />
        <main id="main" tabIndex={-1} className="flex-1 focus:outline-none">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
