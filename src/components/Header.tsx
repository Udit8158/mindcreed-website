"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { NAV, SITE } from "@/config/site";
import { Mark } from "./Mark";

export function Header() {
  const path = usePathname();
  const menu = useRef<HTMLDetailsElement>(null);
  useEffect(() => { if (menu.current) menu.current.open = false; }, [path]);
  const current = (href: string) => (path === href || path.startsWith(`${href}/`) ? "page" : undefined);
  const links = NAV.map((n) => <Link key={n.href} href={n.href} aria-current={current(n.href)}>{n.label}</Link>);
  return (
    <header className="head">
      <div className="wrap head-in">
        <Link href="/" className="logo"><Mark />{SITE.name}</Link>
        <nav className="nav" aria-label="Main">{links}</nav>
        {/* On /contact the link goes nowhere new, so take the reader back up to the form. */}
        <Link href="/contact" className="btn" onClick={() => { if (path === "/contact") window.scrollTo(0, 0); }}>Get a callback</Link>
        <details className="menu" ref={menu}>
          <summary>Menu</summary>
          <nav aria-label="Main">{links}</nav>
        </details>
      </div>
    </header>
  );
}
