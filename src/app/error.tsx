"use client";

import { ActionLink, Button } from "@/components/ui/Action";

export default function PageError({ reset }: { reset: () => void }) {
  return (
    <section className="mx-auto max-w-xl px-5 py-16">
      <h1 className="page-title">We couldn’t load this page</h1>
      <p role="alert" className="my-5 text-muted">Check your connection and try again. If you were editing a résumé, keep this tab open so it can recover your changes.</p>
      <div className="flex flex-wrap gap-3">
        <Button onClick={reset}>Try again</Button>
        <ActionLink href="/" variant="secondary">Go home</ActionLink>
      </div>
    </section>
  );
}
