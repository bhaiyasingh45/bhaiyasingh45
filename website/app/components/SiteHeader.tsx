"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { links, navigation } from "../lib/site";
import { CloseIcon, MenuIcon, MoonIcon, SearchIcon, SunIcon, YouTubeIcon } from "./Icons";
import { toggleTheme } from "./theme";

const noSubscribe = () => () => {};
const isApple = () => /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);

export function openPalette() {
  window.dispatchEvent(new Event("bs-palette-open"));
}

export function ThemeToggle() {
  // Both icons render; CSS shows the one for the active theme, so markup never mismatches.
  return (
    <button type="button" className="icon-button theme-toggle" onClick={toggleTheme} aria-label="Switch between dark and light theme" title="Switch theme">
      <span className="theme-icon-light"><SunIcon size={17} /></span>
      <span className="theme-icon-dark"><MoonIcon size={17} /></span>
    </button>
  );
}

/** Footer shortcut: the palette lives on the client, so the trigger must too. */
export function SearchHint() {
  const apple = useSyncExternalStore(noSubscribe, isApple, () => true);
  return (
    <button type="button" onClick={openPalette}>
      Search everything <kbd>{apple ? "⌘K" : "Ctrl K"}</kbd>
    </button>
  );
}

export default function SiteHeader() {
  const pathname = usePathname();
  // The menu belongs to the route it was opened on, so navigating closes it.
  const [openFor, setOpenFor] = useState<string | null>(null);
  const open = openFor === pathname;
  const apple = useSyncExternalStore(noSubscribe, isApple, () => true);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") setOpenFor(null); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const active = (href: string) => (href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`));

  return (
    <div className={open ? "header-bar menu-open" : "header-bar"}>
      <header className="site-header">
        <Link className="wordmark" href="/" aria-label="Bhaiya Singh home">
          <span className="wordmark-photo-wrap"><Image className="wordmark-photo" src="/bhaiya.png" alt="" width={40} height={40} priority /></span>
          <span className="wordmark-text">
            <span>Bhaiya Singh<span className="wordmark-dot">.</span></span>
            <small>AI ENGINEER · DUBAI</small>
          </span>
        </Link>
        <nav id="site-nav" className={open ? "main-nav is-open" : "main-nav"} aria-label="Main navigation">
          {navigation.map((item) => (
            <Link key={item.href} href={item.href} aria-current={active(item.href) ? "page" : undefined} onClick={() => setOpenFor(null)}>
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="header-actions">
          <button type="button" className="search-trigger" onClick={openPalette} aria-label="Search the site" aria-keyshortcuts="Control+K Meta+K">
            <SearchIcon size={15} />
            <span className="search-label">Search</span>
            <kbd>{apple ? "⌘K" : "Ctrl K"}</kbd>
          </button>
          <ThemeToggle />
          <a className="header-link" href={links.youtube} target="_blank" rel="noreferrer">
            <YouTubeIcon size={16} /><span>Tech with Bhaiya</span>
          </a>
          <button
            type="button"
            className="icon-button menu-toggle"
            aria-expanded={open}
            aria-controls="site-nav"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpenFor(open ? null : pathname)}
          >
            {open ? <CloseIcon size={18} /> : <MenuIcon size={18} />}
          </button>
        </div>
      </header>
    </div>
  );
}
