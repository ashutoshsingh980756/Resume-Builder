"use client";

import { Button } from "@/components/ui/Action";

export default function LibraryError({ reset }: { reset: () => void }) {
  return (
    <div className="page-width py-12">
      <p role="alert" className="mb-4">We couldn’t load your résumés. Check your connection and try again.</p>
      <Button onClick={reset}>Try again</Button>
    </div>
  );
}
