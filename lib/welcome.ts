/** Sara's small welcome message: on every page, until the visitor closes it, uses her or sends an enquiry. */
const KEY = "sr:no-welcome";
let done = false;

export const welcomed = () => {
  try {
    return done || sessionStorage.getItem(KEY) !== null;
  } catch {
    return done;
  }
};
export const noWelcome = () => {
  done = true;
  try {
    sessionStorage.setItem(KEY, "1");
  } catch {}
};

/** `act` is the chat's own action, so her first reply is about the same thing. */
export interface Welcome {
  title: string;
  text: string;
  act: string;
}
export function welcomeFor(path: string, project?: string): Welcome {
  if (project) return { title: `Questions about ${project}?`, text: "Ask me about price, size or RERA.", act: "" };
  if (path === "/sell") return { title: "Want to sell your property?", text: "I can tell you the first step.", act: "sell" };
  const tools = path === "/" && document.getElementById("tools")?.getBoundingClientRect();
  if (tools && tools.top < window.innerHeight / 2 && tools.bottom > window.innerHeight / 2) return { title: "Need help with the numbers?", text: "Ask me about EMI and charges.", act: "emi" };
  if (path === "/projects" || path === "/compare") return { title: "Need help choosing?", text: "I can find homes for your budget.", act: "help" };
  return { title: "Looking for a home?", text: "Tell me your budget and area.", act: "help" };
}
