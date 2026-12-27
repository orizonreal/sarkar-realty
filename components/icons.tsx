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
    <path d="M6 3.5h3.5L11 8 8.8 9.7a12 12 0 0 0 5.5 5.5L16 13l4.5 1.5V18a2.5 2.5 0 0 1-2.7 2.5A15.5 15.5 0 0 1 3.5 6.2 2.5 2.5 0 0 1 6 3.5z" />
  </Icon>
);
export const ChatIcon = (p: P) => (
  <Icon {...p}>
    <path d="M4 20l1.3-4A8 8 0 1 1 8.5 19zM9 11h6M9 14h4" />
  </Icon>
);
export const CalendarIcon = (p: P) => (
  <Icon {...p}>
    <path d="M4 6h16v14H4zM4 10h16M8 3v4M16 3v4" />
  </Icon>
);
export const MenuIcon = (p: P) => (
  <Icon {...p}>
    <path d="M4 7h16M4 12h16M4 17h16" />
  </Icon>
);
export const CloseIcon = (p: P) => (
  <Icon {...p}>
    <path d="m6 6 12 12M18 6 6 18" />
  </Icon>
);
export const PrevIcon = (p: P) => (
  <Icon {...p}>
    <path d="M14 5l-7 7 7 7" />
  </Icon>
);
export const NextIcon = (p: P) => (
  <Icon {...p}>
    <path d="M10 5l7 7-7 7" />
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
    <path d="M4 7h16M7 12h10M10 17h4" />
  </Icon>
);
export const VideoIcon = (p: P) => (
  <Icon {...p}>
    <path d="M3.5 6.5H15v11H3.5zM15 10.7l5.5-3v8.6l-5.5-3" />
  </Icon>
);
export const CheckIcon = (p: P) => (
  <Icon {...p}>
    <path d="m5 12.5 4.5 4.5L19 7.5" />
  </Icon>
);
export const RestartIcon = (p: P) => (
  <Icon {...p}>
    <path d="M5 12a7 7 0 1 0 2.2-5.1L4.5 9.5M4.5 4.8v4.7h4.7" />
  </Icon>
);
export const SendIcon = (p: P) => (
  <Icon {...p}>
    <path d="M12 19V5M6 11l6-6 6 6" />
  </Icon>
);
export const ShareIcon = (p: P) => (
  <Icon {...p}>
    <path d="M12 15V4M8 7.5 12 3.5l4 4M5 12v8h14v-8" />
  </Icon>
);
export const BrochureIcon = (p: P) => (
  <Icon {...p}>
    <path d="M12 4v11M7 11l5 5 5-5M5 20h14" />
  </Icon>
);
export const RupeeIcon = (p: P) => (
  <Icon {...p}>
    <path d="M7 5h10M7 9h10M7 5h3a4 4 0 0 1 0 8H7l7 7" />
  </Icon>
);
export const HouseIcon = (p: P) => (
  <Icon {...p}>
    <path d="m3 11 9-7 9 7M5.5 9.5V20h13V9.5M10 20v-6h4v6" />
  </Icon>
);
export const BuildingIcon = (p: P) => (
  <Icon {...p}>
    <path d="M5 21V4h9v17M14 9h5v12M3 21h18M8 8h3M8 12h3M8 16h3M16.5 13v0M16.5 17v0" />
  </Icon>
);
export const PlotIcon = (p: P) => (
  <Icon {...p}>
    <path d="m4 8 8-4 8 4v9l-8 4-8-4zM4 8l8 4 8-4M12 12v9" />
  </Icon>
);
export const ShopIcon = (p: P) => (
  <Icon {...p}>
    <path d="M4 9h16l-1.5-5h-13zM5 9v11h14V9M9 20v-6h6v6" />
  </Icon>
);
export const DocumentIcon = (p: P) => (
  <Icon {...p}>
    <path d="M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6" />
  </Icon>
);
/** A paper with a signature */
export const AgreementIcon = (p: P) => (
  <Icon {...p}>
    <path d="M6 3h12v18H6zM9 7h6M9 10.5h6M9 17c1.2-2.4 2-2.4 2.4-.6.3 1 1 .8 1.5 0 .5-.7 1.2-.4 2.1.4" />
  </Icon>
);
export const AreaIcon = (p: P) => (
  <Icon {...p}>
    <path d="M4 4h16v16H4zM4 9h4M4 14h4M9 4v4M14 4v4" />
  </Icon>
);
export const CalculatorIcon = (p: P) => (
  <Icon {...p}>
    <path d="M6 3h12v18H6zM9 7h6M9 12h0M12 12h0M15 12h0M9 16h0M12 16h0M15 16h0" />
  </Icon>
);
export const ClubIcon = (p: P) => (
  <Icon {...p}>
    <path d="M3 20h18M5 20V9l7-5 7 5v11M9 20v-5a3 3 0 0 1 6 0v5" />
  </Icon>
);
export const PoolIcon = (p: P) => (
  <Icon {...p}>
    <path d="M3 17c2 0 2 1.5 4.5 1.5S10 17 12 17s2 1.5 4.5 1.5S19 17 21 17M8 14V6a2.2 2.2 0 0 1 4.4 0M15 14V6a2.2 2.2 0 0 1 4.4 0M8 10h7" />
  </Icon>
);
export const TreeIcon = (p: P) => (
  <Icon {...p}>
    <path d="M3 19h18M6 19v-5M6 14c-2 0-3-1.5-3-3.5S4.5 6 6 6s3 2.5 3 4.5S8 14 6 14zM16 19V9l5 3v7M11 19v-7l5-3" />
  </Icon>
);
export const GymIcon = (p: P) => (
  <Icon {...p}>
    <path d="M4 9v6M7 7v10M17 7v10M20 9v6M7 12h10" />
  </Icon>
);
export const BallIcon = (p: P) => (
  <Icon {...p}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M3.5 12h17M12 3.5v17M6 6c3 3 3 9 0 12M18 6c-3 3-3 9 0 12" />
  </Icon>
);
export const MapIcon = (p: P) => (
  <Icon {...p}>
    <path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z" />
    <circle cx="12" cy="9.5" r="2.5" />
  </Icon>
);
export const BedIcon = (p: P) => (
  <Icon {...p}>
    <path d="M3 18v-5h18v5M3 13V6M21 13v-2a3 3 0 0 0-3-3h-7v5M3 18v1.5M21 18v1.5" />
    <circle cx="7" cy="10" r="1.7" />
  </Icon>
);
export const PeopleIcon = (p: P) => (
  <Icon {...p}>
    <path d="M3.5 19c0-3 2.4-5 5.5-5s5.5 2 5.5 5M15 14.3c3-.6 5.5 1.5 5.5 4.7" />
    <circle cx="9" cy="8.5" r="3" />
    <path d="M15 5.7a3 3 0 0 1 0 5.6" />
  </Icon>
);
export const HeartIcon = ({ filled, ...p }: P & { filled?: boolean }) => (
  <Icon {...p} fill={filled ? "currentColor" : "none"}>
    <path d="M12 20s-7.5-4.6-7.5-10A4.2 4.2 0 0 1 12 7.4 4.2 4.2 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z" />
  </Icon>
);
export const ArrowIcon = ({ back, ...p }: P & { back?: boolean }) => (
  <Icon {...p}>
    <path d={back ? "M19 12H5M11 6l-6 6 6 6" : "M5 12h14M13 6l6 6-6 6"} />
  </Icon>
);
/** Points down beside a menu name */
export const Chevron = () => (
  <svg width="11" height="7" viewBox="0 0 12 8" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
    <path d="m1 1 5 5 5-5" />
  </svg>
);
