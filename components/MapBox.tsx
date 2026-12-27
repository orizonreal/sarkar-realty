"use client";

import { useState } from "react";
import { mapUrl } from "@/lib/format";
import { MapIcon } from "@/components/icons";

/** Google's map loads only after a tap, so Google receives nothing from visitors who do not ask for it. */
export function MapBox({ query, name }: { query: string; name: string }) {
  const [show, setShow] = useState(false);
  return (
    <div data-map>
      <div className="flex flex-wrap gap-2.5">
        <a href={mapUrl(query)} target="_blank" rel="noopener noreferrer" className="btn btn-line btn-s">
          Open in Google Maps
        </a>
        {!show && (
          <button type="button" className="btn btn-line btn-s needs-js" onClick={() => setShow(true)}>
            <MapIcon width={18} height={18} /> Show the map here
          </button>
        )}
      </div>
      {show && (
        <iframe
          title={`Map of ${name}`}
          src={`https://www.google.com/maps?q=${encodeURIComponent(query)}&output=embed`}
          className="mt-4 aspect-[4/3] w-full rounded-xl border border-line bg-mist sm:aspect-[21/9]"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
      )}
    </div>
  );
}
