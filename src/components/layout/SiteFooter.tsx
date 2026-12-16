"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Github, Instagram, Linkedin, MessagesSquare } from "lucide-react";
import { gsap, SplitText, revealHeading } from "@/lib/motion";
import SocialLink from "@/components/design/SocialLink";
import BracketTag from "@/components/design/BracketTag";
import FooterScene, { type CoilAnchor } from "@/components/three/FooterScene";

const NAV_LINKS = [
  { label: "Work", href: "/#work" },
  { label: "Techstacks", href: "/#techstacks" },
  { label: "About", href: "/#about" },
  { label: "Contact", href: "/#contact" },
];

const SOCIALS = [
  {
    href: "https://www.linkedin.com/in/komang-adi-wirawan-b844802b5/",
    label: "Linkedin",
    icon: <Linkedin size={16} />,
  },
  {
    href: "https://github.com/totallynotisla",
    label: "Github",
    icon: <Github size={16} />,
  },
  {
    href: "https://www.instagram.com/mangadi3859/",
    label: "Instagram",
    icon: <Instagram size={16} />,
  },
  {
    href: "https://discordapp.com/users/678444178329305121",
    label: "Discord",
    icon: <MessagesSquare size={16} />,
  },
];

const EMAIL = "wkomangadi44@gmail.com";

/** Coil centre (the innermost ring) and outer radius. It hangs off the top-right corner with roughly
 *  an eighth of it out of view; on narrow screens it sits lower, faded, behind the top of the headline. */
const coilAnchor: CoilAnchor = (w) =>
  w >= 1024
    ? { x: w * 0.9, y: 300, radius: Math.min(w * 0.34, 500) }
    : { x: w * 0.86, y: 270, radius: Math.min(w * 0.46, 200), opacity: 0.4 };

const compactAnchor: CoilAnchor = (w) =>
  w >= 1024
    ? { x: w * 0.84, y: 295, radius: Math.min(w * 0.22, 310) }
    : { x: w * 0.86, y: 65, radius: Math.min(w * 0.31, 118), opacity: 0.4 };

export default function SiteFooter() {
  const compact = usePathname() !== "/";
  const footerRef = useRef<HTMLElement>(null);
  const introRef = useRef(0);

  useEffect(() => {
    const footer = footerRef.current;
    if (!footer) return;
    // The shared layout survives navigation. Inner pages should not depend on
    // scroll positions measured while the much longer homepage was mounted.
    if (compact) {
      introRef.current = 1;
      return;
    }
    const mm = gsap.matchMedia(footer);

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      introRef.current = 0;
      gsap.to(introRef, {
        current: 1,
        ease: "none",
        scrollTrigger: { trigger: footer, start: "top bottom", end: "top 25%", scrub: 0.6 },
      });

      const heading = footer.querySelector<HTMLElement>(".ft-heading");
      if (heading) revealHeading(heading);

      const tag = footer.querySelector<HTMLElement>(".ft-tag");
      if (tag) {
        gsap.to(tag, {
          duration: 0.8,
          scrambleText: { text: tag.textContent ?? "", chars: "ABCDEFGHIJKLMNOPQRSTUVWXYZ", speed: 0.6 },
          scrollTrigger: { trigger: tag, start: "top 85%", once: true },
        });
      }

      gsap.from(".ft-lead > *", {
        y: 24,
        autoAlpha: 0,
        duration: 0.8,
        stagger: 0.1,
        ease: "power3.out",
        delay: 0.35,
        scrollTrigger: { trigger: ".ft-lead", start: "top 88%", once: true },
      });

      gsap.from(".ft-rule", {
        scaleX: 0,
        duration: 1.2,
        ease: "expo.out",
        stagger: 0.1,
        scrollTrigger: { trigger: ".ft-cols", start: "top 90%", once: true },
      });
      gsap.from(".ft-col > *", {
        y: 18,
        autoAlpha: 0,
        duration: 0.6,
        stagger: 0.04,
        ease: "power2.out",
        scrollTrigger: { trigger: ".ft-cols", start: "top 88%", once: true },
      });

      const mark = footer.querySelector<HTMLElement>(".footer-mark");
      if (mark) {
        const split = SplitText.create(mark, { type: "chars", mask: "chars" });
        gsap.from(split.chars, {
          yPercent: 100,
          stagger: 0.04,
          ease: "none",
          scrollTrigger: { trigger: mark, start: "top bottom", end: "bottom bottom", scrub: true },
        });
      }
    });

    mm.add("(prefers-reduced-motion: reduce)", () => {
      introRef.current = 1;
    });

    return () => mm.revert();
  }, [compact]);

  return (
    <footer
      ref={footerRef}
      id="footer"
      data-compact={compact || undefined}
      className="relative isolate overflow-hidden border-t border-bone-white/10 bg-pure-black text-bone-white"
    >
      {/* ── background: smoke trail + dot grid + ring coil (WebGL) ── */}
      <FooterScene
        key={compact ? "compact" : "landing"}
        anchor={compact ? compactAnchor : coilAnchor}
        progressRef={introRef}
        className="pointer-events-none absolute inset-0 -z-10"
      />

      <div className={`container pb-6 ${compact ? "pt-40" : "pt-[380px] lg:pt-40"}`}>
        {/* ── call to action ── */}
        <div className="max-w-[46rem]">
          <BracketTag className="ft-tag mb-6 block text-bone-white/50">Ready to Start</BracketTag>
          <h2 className="ft-heading font-display text-[clamp(2.9rem,6.4vw,6.75rem)] leading-[0.88] tracking-[-0.06em]">
            Have an idea?
            <br />
            Let&apos;s make it <span className="text-lavender">real.</span>
          </h2>
          <div className="ft-lead mt-10 flex flex-col gap-6">
            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/#contact"
                data-magnetic
                className="inline-flex items-center gap-2 rounded-[4px] bg-bone-white px-[26px] py-[18px] font-mono text-caption text-obsidian transition-opacity hover:opacity-80"
              >
                Get in Touch <ArrowUpRight size={14} />
              </Link>
              <Link
                href="/projects"
                data-magnetic
                className="rounded-[4px] border border-bone-white/30 px-[26px] py-[18px] font-mono text-caption text-bone-white transition-colors hover:bg-bone-white hover:text-obsidian"
              >
                View All Work
              </Link>
            </div>
            <p className="max-w-[24rem] font-sans text-body leading-body text-bone-white/50">
              Fullstack engineer crafting modern digital products from Bali, Indonesia.
            </p>
          </div>
        </div>

        {/* ── link columns ── */}
        <div className="ft-cols mt-24 grid grid-cols-2 gap-x-6 gap-y-12 md:mt-40 md:grid-cols-12">
          <nav aria-label="Footer navigation" className="ft-col col-span-1 md:col-span-3">
            <ColumnHead>Navigation</ColumnHead>
            <ul className="flex flex-col gap-[10px]">
              {NAV_LINKS.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className="link-draw font-mono text-caption text-bone-white">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="ft-col col-span-1 md:col-span-3">
            <ColumnHead>Socials</ColumnHead>
            <ul className="flex flex-col gap-[10px]">
              {SOCIALS.map((s) => (
                <li key={s.label}>
                  <SocialLink className="text-bone-white" href={s.href} label={s.label} icon={s.icon} />
                </li>
              ))}
            </ul>
          </div>

          <div className="ft-col col-span-2 md:col-span-4 md:col-start-9">
            <ColumnHead>Contact</ColumnHead>
            <a href={`mailto:${EMAIL}`} className="link-draw font-mono text-caption text-bone-white">
              {EMAIL}
            </a>
            <p className="mt-6 flex items-center gap-2 font-mono text-caption uppercase tracking-[0.086em]">
              <span className="relative flex size-1.5" aria-hidden>
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-lavender opacity-75" />
                <span className="relative inline-flex size-1.5 rounded-full bg-lavender" />
              </span>
              <span className="text-lavender">Available for work</span>
            </p>
          </div>
        </div>

        {/* ── bottom bar ── */}
        <div className="mt-20 flex flex-col items-start justify-between gap-2 md:flex-row md:items-center">
          <p className="font-mono text-caption uppercase tracking-[0.086em] text-bone-white/30">
            © {new Date().getFullYear()} totallynotisla. All rights reserved.
          </p>
        </div>
      </div>

      <p
        aria-hidden
        className="footer-mark select-none overflow-hidden whitespace-nowrap px-5 pt-[5rem] text-center font-display text-[9vw] uppercase leading-[0.8] tracking-[-0.04em] text-bone-white md:px-[10px]"
      >
        totallynotisla
      </p>
    </footer>
  );
}

function ColumnHead({ children }: { children: string }) {
  return (
    <div className="mb-5">
      <p className="mb-3 flex items-center gap-2 font-mono text-caption text-bone-white/40">
        <span className="size-1 rounded-full bg-lavender" aria-hidden />
        {children}
      </p>
      <span aria-hidden className="ft-rule block h-px origin-left bg-bone-white/15" />
    </div>
  );
}
