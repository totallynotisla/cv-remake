"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Circle, Logs } from "lucide-react";
import { Sheet, SheetClose, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { gsap, ScrollTrigger, prefersReducedMotion } from "@/lib/motion";
import TimeBadge from "./TimeBadge";

export default function TopBar() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const isOpenRef = useRef(false);

  useEffect(() => {
    isOpenRef.current = isOpen;
    if (isOpen && headerRef.current) {
      gsap.to(headerRef.current, { yPercent: 0, duration: 0.4, ease: "power3.out", overwrite: true });
    }
  }, [isOpen]);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const header = headerRef.current;
    if (!header) return;
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        start: 0,
        end: "max",
        onUpdate: (self) => {
          const hide = self.direction === 1 && self.scroll() > 200 && !isOpenRef.current;
          gsap.to(header, { yPercent: hide ? -100 : 0, duration: 0.4, ease: "power3.out", overwrite: true });
        },
      });
    }, header);
    return () => ctx.revert();
  }, []);

  useEffect(() => {
    const onScroll = () => {
      const hero = document.getElementById("hero");
      const heroBottom = hero ? hero.getBoundingClientRect().bottom : window.innerHeight * 0.25;
      setScrolled(heroBottom <= 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const menuLinks = [
    { label: "Work", href: "/projects" },
    { label: "About", href: "/#about" },
    { label: "Contact", href: "/#contact" },
  ];

  return (
    <>
      <header
        ref={headerRef}
        onFocus={() => gsap.to(headerRef.current, { yPercent: 0, duration: 0.4, ease: "power3.out", overwrite: true })}
        className={`fixed top-0 inset-x-0 z-[100] py-6 transition-colors duration-300 ${
          scrolled
            ? "bg-pure-black border-b border-bone-white/15"
            : "bg-transparent"
        }`}
      >
        <div className="container grid grid-cols-[1fr_auto_1fr] items-center below-lg:flex below-lg:justify-between">
          <Link
            href="/"
            className="justify-self-start font-mono text-[10px] font-semibold uppercase tracking-[0.109em] text-bone-white"
          >
            [TOTALLYNOTISLA]
          </Link>

          <nav className="flex below-lg:hidden items-center gap-6 font-mono text-[11px] font-medium uppercase tracking-[0.086em] text-bone-white">
            <Link href="/projects" className="link-draw inline-flex items-center gap-1.5">WORK <Circle className="size-2 fill-lavender text-lavender" /></Link>
            <Link href="/#about" className="link-draw">ABOUT</Link>
            <Link href="/#contact" className="link-draw">REACH OUT</Link>
          </nav>

          <div className="flex items-center gap-2 justify-self-end">
            <TimeBadge />
            <Link
              href="/#contact"
              data-magnetic
              className="inline-flex below-lg:hidden items-center gap-2 rounded-[4px] bg-bone-white text-pure-black px-[18px] py-[11px] font-mono text-[14px] font-medium uppercase transition-opacity hover:opacity-70"
            >
              BOOK A CALL <ArrowUpRight className="size-3.5" />
            </Link>
            <button
              type="button"
              onClick={() => setIsOpen(true)}
              className="hidden below-lg:inline-flex size-11 -mr-2.5 items-center justify-center text-bone-white hover:opacity-65 transition-opacity"
              aria-label="Open menu"
              aria-expanded={isOpen}
            >
              <Logs className="size-6" />
            </button>
          </div>
        </div>
      </header>

      <Sheet onOpenChange={setIsOpen} open={isOpen} defaultOpen={false}>
        <SheetContent
          side="right"
          aria-describedby={undefined}
          className="z-[101] flex w-full flex-col border-bone-white/15 bg-pure-black px-5 pb-8 pt-24 text-bone-white sm:max-w-sm"
        >
          <SheetTitle className="sr-only">Menu</SheetTitle>
          <nav aria-label="Mobile">
            <ol className="flex flex-col border-t border-bone-white/15">
              {menuLinks.map((link, i) => (
                <li key={link.href} className="border-b border-bone-white/15">
                  <SheetClose asChild>
                    <Link
                      href={link.href}
                      className="flex items-baseline justify-between gap-4 py-5 font-display text-[2.5rem] leading-none tracking-[-0.06em] text-bone-white transition-opacity hover:opacity-70"
                    >
                      {link.label}
                      <span className="font-mono text-caption tracking-[0.086em] text-bone-white/40">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                    </Link>
                  </SheetClose>
                </li>
              ))}
            </ol>
          </nav>

          <div className="mt-auto flex flex-col gap-4">
            <a
              href="mailto:wkomangadi44@gmail.com"
              className="font-mono text-caption tracking-[0.086em] text-bone-white/60"
            >
              wkomangadi44@gmail.com
            </a>
            <SheetClose asChild>
              <Link
                href="/#contact"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-[4px] bg-bone-white px-5 font-mono text-[14px] font-medium uppercase text-pure-black transition-opacity hover:opacity-80"
              >
                Book a call <ArrowUpRight className="size-3.5" />
              </Link>
            </SheetClose>
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
