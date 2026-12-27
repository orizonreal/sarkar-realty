import type { SVGProps } from "react";

const Icon = (props: SVGProps<SVGSVGElement>) => (
  <svg
    width="22"
    height="22"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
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
export const HeartIcon = ({ filled, ...p }: P & { filled?: boolean }) => (
  <Icon {...p} fill={filled ? "currentColor" : "none"}>
    <path d="M12 20.2 4.700 13a4.700 4.700 0 0 1 0-6.700 4.600 4.600 0 0 1 6.600 0l.7.8.7-.8a4.600 4.600 0 0 1 6.600 0 4.700 4.700 0 0 1 0 6.700Z" />
  </Icon>
);
export const AskIcon = (p: P) => (
  <Icon {...p}>
    <path d="M4 4.500h16v12H11l-4.500 3.700v-3.700H4Z" />
    <path d="M9.700 8.900a2.300 2.300 0 1 1 3.400 2c-.8.4-1.100.8-1.100 1.500M12 14.300v.1" />
  </Icon>
);
export const CompareIcon = (p: P) => (
  <Icon {...p}>
    <path d="M4 4.500h6.500v15H4zM13.500 4.500H20v15h-6.500zM4 9.500h6.500M13.500 9.500H20" />
  </Icon>
);
export const VideoIcon = (p: P) => (
  <Icon {...p}>
    <path d="M3.500 6.500h11.500v11H3.500zM15 10.700l5.500-3v8.600l-5.500-3" />
  </Icon>
);
export const CheckIcon = (p: P) => (
  <Icon {...p}>
    <path d="m5 12.500 4.500 4.500L19 7.500" />
  </Icon>
);
export const RestartIcon = (p: P) => (
  <Icon {...p}>
    <path d="M5 12a7 7 0 1 0 2.200-5.100L4.500 9.500M4.500 4.800v4.700h4.700" />
  </Icon>
);
export const SendIcon = (p: P) => (
  <Icon {...p}>
    <path d="M12 19V5M6 11l6-6 6 6" />
  </Icon>
);
export const ShareIcon = (p: P) => (
  <Icon {...p}>
    <path d="M12 15V4M8 7.500 12 3.500l4 4M5 12.500V20h14v-7.500" />
  </Icon>
);
export const MapIcon = (p: P) => (
  <Icon {...p}>
    <path d="M12 21s7-6.200 7-11.500a7 7 0 1 0-14 0C5 14.800 12 21 12 21Z" />
    <circle cx="12" cy="9.500" r="2.400" />
  </Icon>
);
export const HomeIcon = (p: P) => (
  <Icon {...p}>
    <path d="M4 11.200 12 4.500l8 6.700V20h-5.500v-5.500h-5V20H4Z" />
  </Icon>
);
export const RupeeIcon = (p: P) => (
  <Icon {...p}>
    <path d="M7 5h10M7 9.200h10M7 5h2.800a4.200 4.200 0 0 1 0 8.400H7l7.500 6.600" />
  </Icon>
);
export const LoanIcon = (p: P) => (
  <Icon {...p}>
    <path d="M5.500 3.500h13v17h-13zM8.500 7h7v3h-7zM8.500 13.600v.1M12 13.600v.1M15.500 13.600v.1M8.500 17v.1M12 17v.1M15.500 17v.1" />
  </Icon>
);
