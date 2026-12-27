"use client";

import { CallLink } from "@/components/CallLink";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="wrap section">
      <h1 className="h1">Something went wrong on this page</h1>
      <p className="mt-2.5 text-soft">Try again. If it keeps happening, please call us.</p>
      <div className="mt-5 flex flex-wrap gap-3">
        <button type="button" className="btn" onClick={reset}>
          Try again
        </button>
        <CallLink place="error" className="btn btn-line num" />
      </div>
    </div>
  );
}
