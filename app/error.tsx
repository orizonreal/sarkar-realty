"use client";

import { CallLink } from "@/components/CallLink";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="wrap py-20">
      <h1 className="h1 max-w-3xl">Something went wrong on this page</h1>
      <p className="mt-4 max-w-xl">Try again. If it keeps happening, please call us.</p>
      <div className="mt-6 flex flex-wrap gap-3">
        <button type="button" className="btn btn-solid" onClick={reset}>
          Try again
        </button>
        <CallLink place="error" className="btn btn-line num" />
      </div>
    </div>
  );
}
