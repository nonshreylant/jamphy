"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

// On a phone this is the way around the site, so it is the same on every page.
// A test, a practice set or a pop-up covers the whole screen, and globals.css hides the bar then.
const TABS = [
  { href: "/questions", label: "Practice", match: /^\/(questions|pyq)/, icon: <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5v-15ZM8 8h8M8 12h5" /> },
  { href: "/tests", label: "Tests", match: /^\/tests/, icon: <><circle cx="12" cy="13" r="8" /><path d="M12 9v4l2.5 2M9 2h6" /></> },
  { href: "/formulas", label: "Formulas", match: /^\/formulas/, icon: <path d="M17 5V4H7l6 8-6 8h10v-1" /> },
  { href: "/vault", label: "Mistakes", match: /^\/vault/, icon: <><path d="M3.5 12a8.5 8.5 0 1 0 2.6-6.1" /><path d="M3.5 3.5v4h4M12 8v4.5l3 1.5" /></> },
];

const MORE = [
  ["/sprint", "Sprint Mode"],
  ["/saved", "Saved Questions"],
  ["/analytics", "Analytics"],
  ["/pyq", "Previous Papers"],
  ["/friends", "Friends"],
  ["/profile", "Profile"],
  ["/purchases", "My Purchases"],
  ["/contact", "Contact"],
];

export const PRACTICE_HOME = "jamphy:practice-home";

function Icon({ children }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {children}
    </svg>
  );
}

export default function MobileBar() {
  const pathname = usePathname() || "/";
  // Remembers which page the menu was opened on, so going anywhere closes it.
  const [openedOn, setOpenedOn] = useState(null);
  const isMoreOpen = openedOn === pathname;
  const closeMore = () => setOpenedOn(null);
  const [isPastHero, setIsPastHero] = useState(false);
  const isHome = pathname === "/";

  // The first screen of the homepage stays clear. The bar comes up once somebody scrolls.
  useEffect(() => {
    if (!isHome) return;
    const update = () => setIsPastHero(window.scrollY > window.innerHeight * 0.6);
    const first = requestAnimationFrame(update);
    window.addEventListener("scroll", update, { passive: true });
    return () => {
      cancelAnimationFrame(first);
      window.removeEventListener("scroll", update);
    };
  }, [isHome]);

  if (/^\/(admin|share|room)(\/|$)/.test(pathname)) return null;

  const isShown = !isHome || isPastHero;
  const item = "flex h-14 flex-1 flex-col items-center justify-center gap-1 text-[11px] font-medium tracking-wide transition-colors";

  return (
    <div className="mobile-bar md:hidden">
      <div aria-hidden="true" className="h-[calc(3.5rem+env(safe-area-inset-bottom))]" />

      {isMoreOpen && (
        <button
          type="button"
          aria-label="Close menu"
          onClick={closeMore}
          className="fixed inset-0 z-[60] bg-black/60"
        />
      )}

      <nav
        aria-label="Main"
        className={`fixed inset-x-0 bottom-0 z-[70] border-t border-white/10 bg-zinc-950/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl transition-transform duration-300 ${isShown ? "" : "invisible translate-y-full"}`}
      >
        {isMoreOpen && (
          <div className="grid grid-cols-2 gap-2 border-b border-white/10 p-4">
            {MORE.map(([href, label]) => (
              <Link
                key={href}
                href={href}
                onClick={closeMore}
                className={`flex min-h-[48px] items-center rounded-2xl border border-white/10 px-4 text-sm ${pathname.startsWith(href) ? "bg-white/15 text-white" : "bg-white/[0.04] text-zinc-200 active:bg-white/10"}`}
              >
                {label}
              </Link>
            ))}
          </div>
        )}

        <div className="flex">
          {TABS.map(({ href, label, match, icon }) => {
            const isCurrent = !isMoreOpen && match.test(pathname);
            return (
              <Link
                key={href}
                href={href}
                aria-current={isCurrent ? "page" : undefined}
                onClick={(event) => {
                  closeMore();
                  // Already practising: go back to the list of subjects instead of loading the page again.
                  if (href === "/questions" && /^\/questions/.test(pathname)) {
                    event.preventDefault();
                    window.dispatchEvent(new Event(PRACTICE_HOME));
                    window.scrollTo(0, 0);
                  }
                }}
                className={`${item} ${isCurrent ? "text-white" : "text-zinc-500"}`}
              >
                <Icon>{icon}</Icon>
                {label}
              </Link>
            );
          })}
          <button
            type="button"
            aria-expanded={isMoreOpen}
            onClick={() => setOpenedOn(isMoreOpen ? null : pathname)}
            className={`${item} ${isMoreOpen ? "text-white" : "text-zinc-500"}`}
          >
            <Icon><path d="M4 7h16M4 12h16M4 17h16" /></Icon>
            More
          </button>
        </div>
      </nav>
    </div>
  );
}
