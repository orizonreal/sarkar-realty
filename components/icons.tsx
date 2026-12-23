import type { SVGProps } from "react";

const Icon = (props: SVGProps<SVGSVGElement>) => (
  <svg
    width="22"
    height="22"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    focusable="false"
    {...props}
  />
);
type P = SVGProps<SVGSVGElement>;

export const PhoneIcon = (p: P) => (
  <Icon {...p}>
    <path d="M5 3.5h3.6l1.7 4.4-2.2 1.6a12.5 12.5 0 0 0 6.4 6.4l1.6-2.2 4.4 1.7V19a1.9 1.9 0 0 1-2 1.9A16.4 16.4 0 0 1 3.1 5.5 1.9 1.9 0 0 1 5 3.500Z" />
  </Icon>
);
export const ChatIcon = (p: P) => (
  <Icon {...p}>
    <path d="M12 3.500a8.5 8.5 0 0 1 0 17 8.7 8.7 0 0 1-4-1L3.5 20.500l1.1-4.300A8.5 8.5 0 0 1 12 3.500Z" />
    <path d="M8.5 10.500h7M8.5 13.800h4.5" />
  </Icon>
);
export const CalendarIcon = (p: P) => (
  <Icon {...p}>
    <path d="M4 6.500h16V20H4zM4 10.500h16M8 3.500v4M16 3.500v4" />
  </Icon>
);
export const MenuIcon = (p: P) => (
  <Icon {...p}>
    <path d="M3.5 7.500h17M3.5 16.500h17" />
  </Icon>
);
export const CloseIcon = (p: P) => (
  <Icon {...p}>
    <path d="m5.5 5.5 13 13M18.5 5.500l-13 13" />
  </Icon>
);
export const ArrowIcon = ({ back, ...p }: P & { back?: boolean }) => (
  <Icon {...p}>
    <path d={back ? "M19 12H5M11 6l-6 6 6 6" : "M5 12h14M13 6l6 6-6 6"} />
  </Icon>
);
export const PlusIcon = (p: P) => (
  <Icon {...p}>
    <path d="M12 5v14M5 12h14" />
  </Icon>
);
export const MinusIcon = (p: P) => (
  <Icon {...p}>
    <path d="M5 12h14" />
  </Icon>
);
export const FilterIcon = (p: P) => (
  <Icon {...p}>
    <path d="M4 7h9M17 7h3M4 17h3M11 17h9" />
    <circle cx="15" cy="7" r="2" />
    <circle cx="9" cy="17" r="2" />
  </Icon>
);
