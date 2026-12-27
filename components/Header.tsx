"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { CallLink } from "@/components/CallLink";
import { SavedLink } from "@/components/SavedLink";
import { WhatsAppLink } from "@/components/WhatsAppLink";
import { CloseIcon, MenuIcon, PhoneIcon } from "@/components/icons";
import { nav } from "@/lib/nav";

/* eslint-disable @next/next/no-img-element -- the logos are small SVG files */
export function Header() {
  const path = usePathname();
  const menu = useRef<HTMLDivElement>(null);
  const close = () => menu.current?.matches(":popover-open") && menu.current.hidePopover();

  useEffect(() => {
    // Close the menu if the window grows into the desktop layout.
    const wide = window.matchMedia("(min-width: 1024px)");
    wide.addEventListener("change", close);
    return () => wide.removeEventListener("change", close);
  }, []);

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-white">
      <div className="wrap flex h-15 items-center justify-between gap-4 lg:h-20">
        <Link href="/" aria-label="Sarkar Realty, home" className="flex min-h-11 items-center">
          <img src="/brand/logo-small.svg" alt="" width={132} height={36} className="h-[36px] w-auto lg:hidden" />
          <img src="/brand/logo.svg" alt="" width={187} height={46} className="hidden h-[46px] w-auto lg:block" />
        </Link>
        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex xl:gap-2">
            {nav.map((n) => (
              <li key={n.href}>
                <Link
                  href={n.href}
                  aria-current={path === n.href ? "page" : undefined}
                  className="flex min-h-11 items-center px-2.5 font-medium decoration-leaf decoration-1 underline-offset-8 xl:px-3 hover:underline aria-[current=page]:underline"
                >
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-1 lg:gap-4">
          <CallLink place="header" className="num hidden min-h-11 items-center font-semibold whitespace-nowrap text-banyan hover:underline xl:flex" />
          <SavedLink />
          <Link href="/contact#visit" className="btn btn-solid px-5 whitespace-nowrap max-lg:hidden">
            Book a visit
          </Link>
          <CallLink place="header" label="Call Sarkar Realty" className="hidden size-11 items-center justify-center text-banyan md:flex lg:hidden">
            <PhoneIcon />
          </CallLink>
          <button
            type="button"
            popoverTarget="menu"
            aria-label="Open menu"
            className="-mr-2.5 flex size-11 items-center justify-center text-banyan lg:hidden"
          >
            <MenuIcon width={26} height={26} />
          </button>
        </div>
      </div>

      <div id="menu" popover="auto" ref={menu}>
        <div className="wrap flex h-15 items-center justify-between">
          <img src="/brand/logo-small.svg" alt="" width={132} height={36} className="h-[36px] w-auto" />
          <button
            type="button"
            popoverTarget="menu"
            popoverTargetAction="hide"
            aria-label="Close menu"
            className="-mr-2.5 flex size-11 items-center justify-center text-banyan"
          >
            <CloseIcon width={26} height={26} />
          </button>
        </div>
        <nav aria-label="Menu" className="wrap pt-4 pb-10">
          <ul>
            {[{ href: "/", label: "Home" }, ...nav].map((n) => (
              <li key={n.href} className="border-b border-line">
                <Link
                  href={n.href}
                  onClick={close}
                  aria-current={path === n.href ? "page" : undefined}
                  className="flex min-h-15 items-center font-display text-[1.75rem] aria-[current=page]:text-banyan"
                >
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-8 grid gap-3 sm:max-w-sm">
            <CallLink place="menu" className="btn btn-solid num" />
            <WhatsAppLink place="menu">WhatsApp Monotosh</WhatsAppLink>
          </div>
        </nav>
      </div>
    </header>
  );
}
