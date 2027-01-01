"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, type KeyboardEvent } from "react";
import { menus } from "@/lib/nav";
import { company } from "@/content/company";
import { show } from "@/content/visibility";
import { CallLink } from "@/components/CallLink";
import { EnquireButton } from "@/components/EnquireButton";
import { SavedLink } from "@/components/SavedLink";
import { Chevron, CloseIcon, MenuIcon, PhoneIcon } from "@/components/icons";

const closeMenus = (nav: HTMLElement | null) => nav?.querySelectorAll<HTMLDetailsElement>("details[open]").forEach((d) => (d.open = false));
const closeEverything = (nav: HTMLElement | null) => {
  closeMenus(nav);
  if (nav?.matches(":popover-open")) nav.hidePopover();
};

/** The six menus: in a row on large screens, one list behind the menu button on small ones. One is open at a time. */
export function Header() {
  const path = usePathname();
  const nav = useRef<HTMLElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  const closeAll = () => closeEverything(nav.current);

  useEffect(() => {
    const small = window.matchMedia("(width < 1024px)");
    // A click or a Tab to somewhere else closes a menu that hangs over the page
    const outside = (e: Event) => {
      if (!small.matches && !(e.target instanceof Node && nav.current?.contains(e.target))) closeMenus(nav.current);
    };
    const resized = () => closeEverything(nav.current);
    document.addEventListener("click", outside);
    document.addEventListener("focusin", outside);
    small.addEventListener("change", resized);
    return () => {
      document.removeEventListener("click", outside);
      document.removeEventListener("focusin", outside);
      small.removeEventListener("change", resized);
    };
  }, []);

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key !== "Escape") return;
    const open = nav.current?.querySelector<HTMLDetailsElement>("details[open]");
    if (nav.current?.matches(":popover-open")) {
      e.preventDefault();
      closeAll();
      button.current?.focus();
    } else if (open) {
      open.open = false;
      open.querySelector("summary")?.focus();
    }
  };

  return (
    <header className="site-head" data-header>
      {show.zeroBrokerage && (
        <a href={path === "/" ? "#zero-brokerage" : "/#zero-brokerage"} className="brokerage-line" onClick={closeAll}>
          0% Zero brokerage on new projects
        </a>
      )}
      <div className="wrap">
        <Link href="/" aria-label="Sarkar Realty, home" className="site-logo">
          {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized transparent WebP */}
          <img src={`/brand/horizontal-${company.headerLogo}.webp`} alt="" width={722} height={132} />
        </Link>
        <nav id="site-menu" popover="auto" ref={nav} aria-label="Main" onKeyDown={onKeyDown}>
          {menus.map((m) => (
            <details key={m.label} name="site-menu" className="menu">
              <summary>
                {m.label}
                <Chevron />
              </summary>
              <div className="menu-panel">
                {m.groups.map((g) => (
                  <div key={g.title}>
                    <p>{g.title}</p>
                    <ul>
                      {g.links.map((l) => (
                        <li key={l.href}>
                          <Link href={l.href} onClick={closeAll} aria-current={path === l.href ? "page" : undefined}>
                            {l.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </details>
          ))}
        </nav>
        <div className="head-right">
          {show.zeroBrokerage && (
            <span className="brokerage-badge">
              <b>0%</b><span>Zero brokerage</span>
            </span>
          )}
          <CallLink place="header" label={`Call ${company.phoneDisplay}`} className="head-tel num tap hover:underline">
            <span>{company.phoneDisplay}</span><PhoneIcon aria-hidden className="size-5" />
          </CallLink>
          <SavedLink />
          <EnquireButton source="Top enquiry button" className="btn max-md:min-h-11 max-md:px-3.5">
            <span>
              Enquire<span className="max-[359px]:sr-only"> now</span>
            </span>
          </EnquireButton>
          <button ref={button} type="button" popoverTarget="site-menu" aria-label="Menu" className="icon-btn menu-button">
            <MenuIcon width={24} height={24} />
            <CloseIcon width={24} height={24} />
          </button>
        </div>
      </div>
    </header>
  );
}
