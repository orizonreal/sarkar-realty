"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useEffect } from "react";
import { propertyTypes } from "@/lib/lead-options";

const byAddress: Record<string, (typeof propertyTypes)[number]> = { apartment: "Apartment", house: "House or villa", plot: "Plot", shop: "Shop or office" };

function Reader() {
  const type = byAddress[useSearchParams().get("property") ?? ""];
  useEffect(() => {
    const field = document.querySelector<HTMLSelectElement>('[data-source="Sell page"] [name="propertyType"]');
    if (type && field) field.value = type;
  }, [type]);
  return null;
}

/** Draws nothing. "/sell?property=plot" chooses "Plot" in the form, and it can still be changed. */
export const PropertyFromAddress = () => (
  <Suspense>
    <Reader />
  </Suspense>
);
