"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Circle, Logs } from "lucide-react";
import { Sheet, SheetContent, SheetFooter } from "@/components/ui/sheet";
import { Separator } from "@/components/ui/separator";
import TimeBadge from "./TimeBadge";

export default function TopBar() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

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

  const linkClass =
    "font-mono text-[11px] font-medium uppercase tracking-[0.086em] text-obsidian dark:text-bone-white";

  return (
    <>
      <header
        className={`fixed top-0 inset-x-0 z-[100] py-6 transition-colors duration-300 ${
          scrolled
            ? "bg-pure-black border-b border-bone-white/15"
            : "bg-transparent"
        }`}
      >
        <div className="container grid grid-cols-[1fr_auto_1fr] items-center">
          <Link
            href="/"
            className="justify-self-start font-mono text-[10px] font-semibold uppercase tracking-[0.109em] text-bone-white"
          >
            [TOTALLYNOTISLA]
          </Link>

          <nav className="flex phone:hidden items-center gap-6 font-mono text-[11px] font-medium uppercase tracking-[0.086em] text-bone-white">
            <Link href="/projects" className="inline-flex items-center gap-1.5">WORK <Circle className="size-2 fill-lavender text-lavender" /></Link>
            <Link href="/#about">ABOUT</Link>
            <Link href="/#contact">REACH OUT</Link>
          </nav>

          <div className="flex items-center gap-2 justify-self-end">
            <TimeBadge />
            <Link
              href="/#contact"
              className="inline-flex phone:hidden items-center gap-2 rounded-[4px] bg-bone-white text-pure-black px-[18px] py-[11px] font-mono text-[14px] font-medium uppercase transition hover:opacity-70"
            >
              BOOK A CALL <ArrowUpRight className="size-3.5" />
            </Link>
            <button
              onClick={() => setIsOpen(true)}
              className="hidden phone:block text-bone-white hover:opacity-65 transition"
              aria-label="Open menu"
            >
              <Logs className="size-6" />
            </button>
          </div>
        </div>
      </header>

      <Sheet onOpenChange={setIsOpen} open={isOpen} defaultOpen={false}>
        <SheetContent side="right" className="z-[101] bg-pure-black text-bone-white">
          <div className="flex flex-col h-full pt-6 gap-4">
            <Link className={linkClass} href="/projects" >
              WORK <Circle className="size-2 fill-current" />
            </Link>
            <Link className={linkClass} href="/#about">
              ABOUT
            </Link>
            <Link className={linkClass} href="/#contact">
              REACH OUT
            </Link>

            <Separator className="mt-auto" />

            <SheetFooter>
              <Link
                href="/#contact"
                className="font-mono text-[11px] font-semibold uppercase tracking-[0.086em] text-bone-white"
              >
                REACH OUT <ArrowUpRight className="size-3.5" />
              </Link>
            </SheetFooter>
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
