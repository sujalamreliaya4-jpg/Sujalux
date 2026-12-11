"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { X } from "lucide-react";
import { portfolio } from "@/lib/portfolio";

export function Header({ page = "home" }: { page?: "home" | "know-me" | "contact" | "our-work" }) {
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const reduceMotion = useReducedMotion();
  const close = () => setOpen(false);
  const home = page === "home" ? "" : "/";
  const activePage = page === "know-me" ? "Know Me" : page === "our-work" ? "Our Work" : undefined;
  const links = [
    ["Home", `${home}#home`],
    ["Know Me", "/know-me"],
    ["Our Work", "/our-work"],
  ];
  const resume = portfolio.resumeUrl ? (
    <a href={portfolio.resumeUrl} target="_blank" rel="noreferrer">
      Resume{" "}
      <Image src="/assets/external-link.svg" width={16} height={16} alt="" />
    </a>
  ) : (
    <button type="button" disabled title="Resume is not supplied yet">
      Resume{" "}
      <Image src="/assets/external-link.svg" width={16} height={16} alt="" />
    </button>
  );

  return (
    <header
      className="header"
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          close();
          toggleRef.current?.focus();
        }
      }}
    >
      <div className="header-brand">
        <button
          ref={toggleRef}
          className="menu-toggle"
          type="button"
          aria-label={open ? "Close navigation" : "Open navigation"}
          aria-expanded={open}
          aria-controls="mobile-navigation"
          onClick={() => setOpen(!open)}
        >
          {open ? (
            <X size={30} strokeWidth={1.6} />
          ) : (
            <Image src="/assets/menu.svg" width={30} height={30} alt="" />
          )}
        </button>
        <Link href={`${home}#home`} onClick={close} aria-label="Sujal Work home">
          <Image
            className="brand-logo"
            src="/assets/sujal-logo.svg"
            width={114}
            height={56}
            alt="Sujal"
            loading="eager"
          />
        </Link>
      </div>
      <nav className="desktop-nav" aria-label="Main navigation">
        {links.map(([label, href]) => (
          <Link key={href} href={href} aria-current={label === activePage ? "page" : undefined}>
            {label === activePage && <Image src={page === "our-work" ? "/assets/our-work/active-dot.svg" : "/assets/know-me/active-dot.svg"} width={11} height={11} alt="" />}
            {label}
          </Link>
        ))}
        {resume}
      </nav>
      <Link href="/contact" onClick={close} className="hire-button" aria-current={page === "contact" ? "page" : undefined}>
        Hire Me{" "}
        <Image src="/assets/arrow-white.svg" width={24} height={24} alt="" />
      </Link>
      <AnimatePresence>
        {open && (
          <motion.nav
            id="mobile-navigation"
            className="mobile-navigation"
            aria-label="Mobile navigation"
            initial={{ opacity: 0, y: reduceMotion ? 0 : -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: reduceMotion ? 0 : -10 }}
            transition={{ duration: reduceMotion ? 0 : 0.2 }}
          >
            {links.map(([label, href]) => (
              <Link key={href} href={href} onClick={close} aria-current={label === activePage ? "page" : undefined}>
                {label}
              </Link>
            ))}
            {resume}
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
