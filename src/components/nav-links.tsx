"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/", label: "Board" },
  { href: "/jobs", label: "Jobs" },
  { href: "/picking", label: "Picking" },
  { href: "/dispatch", label: "Dispatch" },
  { href: "/gangs", label: "Gangs" },
];

const MOBILE_LINKS = [
  { href: "/", label: "Board" },
  { href: "/jobs", label: "Jobs" },
  { href: "/picking", label: "Pick" },
  { href: "/dispatch", label: "Dispatch" },
  { href: "/gangs", label: "Crews" },
];

function current(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function RailNav() {
  const pathname = usePathname();
  return (
    <nav className="ops-nav" aria-label="Primary">
      {LINKS.map((link) => (
        <Link key={link.href} href={link.href} aria-current={current(pathname, link.href) ? "page" : undefined}>
          {link.label}
        </Link>
      ))}
      <Link href="/operatives" aria-current={current(pathname, "/operatives") ? "page" : undefined}>
        Operatives
      </Link>
    </nav>
  );
}

export function BottomNav() {
  const pathname = usePathname();
  return (
    <nav className="bottom-nav no-print" aria-label="Mobile">
      {MOBILE_LINKS.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          aria-current={
            current(pathname, link.href) || (link.href === "/gangs" && current(pathname, "/operatives"))
              ? "page"
              : undefined
          }
        >
          {link.label}
        </Link>
      ))}
    </nav>
  );
}
