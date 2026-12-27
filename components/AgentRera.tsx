import { agentStates, company } from "@/content/company";
import { formatDay } from "@/lib/format";
import { Rera } from "@/components/Rera";

/** Who an agent registration belongs to, and how long it runs. */
export const agentNote = (state: (typeof agentStates)[number]) => {
  const a = company.agentRera[state];
  return `Registered to ${a.registeredTo}. Valid until ${formatDay(a.validUntil)}.`;
};

/** Both of our own registrations as a real estate agent. Never to be mixed up with a project's number. */
export function AgentRera({ className = "" }: { className?: string }) {
  return (
    <dl className={className} data-agent-rera>
      {agentStates.map((state) => (
        <div key={state} className="border-t border-line py-3.5 last:border-b">
          <dt className="text-soft">Agent RERA, {company.agentRera[state].state}</dt>
          <dd>
            <span className="font-medium">
              <Rera value={company.agentRera[state].number} />
            </span>
            <span className="num block text-base leading-snug text-soft">{agentNote(state)}</span>
          </dd>
        </div>
      ))}
    </dl>
  );
}
