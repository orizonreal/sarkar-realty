import { browserStore } from "@/lib/browserStore";
import { areaOptions, homeChoices, purposeOptions, whenOptions, type Needs } from "@/lib/needs";

const EMPTY: Needs = {};
const oneOf = <T extends string>(list: readonly { value: T }[], v: unknown): T | undefined => list.find((o) => o.value === v)?.value;

function check(value: unknown): Needs {
  if (!value || typeof value !== "object") return EMPTY;
  const v = value as Record<string, unknown>;
  const b = v.budget as { from?: unknown; to?: unknown; label?: unknown } | string | undefined;
  return {
    purpose: oneOf(purposeOptions, v.purpose),
    area: v.area === "any" ? "any" : oneOf(areaOptions, v.area),
    homes: v.homes === "any" ? "any" : oneOf(homeChoices, v.homes),
    budget:
      b === "any"
        ? "any"
        : b && typeof b === "object" && typeof b.from === "number" && typeof b.to === "number" && typeof b.label === "string"
          ? { from: b.from, to: b.to, label: b.label.slice(0, 40) }
          : undefined,
    when: oneOf(whenOptions, v.when),
  };
}

/** What the buyer told the home finder or the assistant. Forgotten when the tab is closed. */
export const needsStore = browserStore<Needs>("sr-needs", "session", EMPTY, check);
export const remember = (change: Partial<Needs>) => needsStore.write({ ...needsStore.read(), ...change });
export const forgetNeeds = () => needsStore.write(EMPTY);
