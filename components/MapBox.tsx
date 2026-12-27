"use client";

import { useState } from "react";
import { MapIcon } from "@/components/icons";

/** Google's map loads only after a tap, so Google receives nothing from visitors who do not ask for it. */
export function MapBox({ query, name }: { query: string; name: string }) {
  const [show, setShow] = useState(false);
  const q = encodeURIComponent(query);
  return (
    <div>
      <div className="relative aspect-[4/3] w-full border border-line bg-mist sm:aspect-[21/9]" data-map>
        {show ? (
          <iframe title={`Map of ${name}`} src={`https://www.google.com/maps?q=${q}&output=embed`} className="absolute inset-0 size-full border-0" referrerPolicy="no-referrer-when-downgrade" allowFullScreen />
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-5 text-center">
            <button type="button" className="btn btn-solid needs-js" onClick={() => setShow(true)}>
              <MapIcon /> Show the map
            </button>
            <p className="needs-js max-w-xs text-base leading-snug text-soft">This loads Google Maps on this page.</p>
          </div>
        )}
      </div>
      <a href={`https://www.google.com/maps/search/?api=1&query=${q}`} target="_blank" rel="noopener noreferrer" className="link link-row mt-2">
        Open in Google Maps
      </a>
    </div>
  );
}
