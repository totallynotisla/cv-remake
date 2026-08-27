"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Link from "next/link";
import SocialLink from "@/components/design/SocialLink";
import Brand from "@/components/master/Brand";
import { Github, Instagram, Linkedin, MessagesSquare } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

const NAV_LINKS = [
  { label: "Work", href: "#work" },
  { label: "Techstacks", href: "#techstacks" },
  { label: "About", href: "#about" },
  { label: "Contact", href: "#contact" },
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

export default function FooterBlock() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".ft-inner",
        { yPercent: 12, autoAlpha: 0 },
        {
          yPercent: 0,
          autoAlpha: 1,
          duration: 0.7,
          ease: "power3.out",
          scrollTrigger: {
            trigger: ".ft-inner",
            start: "top 90%",
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <footer
      ref={sectionRef}
      id="footer"
      className="border-t border-bone-white/15 bg-pure-black px-4 py-48 md:px-10"
    >
      <div className="ft-inner flex flex-col gap-48">
        {/* Top row */}
        <div className="flex flex-col gap-24 md:flex-row md:items-start md:justify-between">
          {/* Brand + tagline */}
          <div className="flex flex-col gap-16 max-w-[280px]">
            <Brand
              light
              className="h-12 w-12 p-1 aspect-square rounded-full bg-pure-black border border-bone-white/30"
            />
            <p className="font-sans text-body text-bone-white/50 leading-body">
              Fullstack engineer crafting modern digital products from Bali,
              Indonesia.
            </p>
          </div>

          {/* Quick links */}
          <nav aria-label="Footer navigation">
            <p className="mb-16 font-mono text-[11px] font-semibold uppercase tracking-[0.086em] text-bone-white/30">
              Navigation
            </p>
            <ul className="flex flex-col gap-10">
              {NAV_LINKS.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="font-mono text-[11px] font-semibold uppercase tracking-[0.086em] text-bone-white hover:opacity-70 hover:text-bone-white transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Socials */}
          <div>
            <p className="mb-16 font-mono text-[11px] font-semibold uppercase tracking-[0.086em] text-bone-white/30">
              Socials
            </p>
            <div className="flex flex-col gap-10">
              {SOCIALS.map((s) => (
                <SocialLink
                  key={s.label}
                  href={s.href}
                  label={s.label}
                  icon={s.icon}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="flex flex-col items-start justify-between gap-8 border-t border-bone-white/15 pt-24 md:flex-row md:items-center">
          <p className="font-mono text-caption text-bone-white/30 uppercase tracking-[0.086em]">
            © {new Date().getFullYear()} Komang Adi Wirawan. All rights reserved.
          </p>
          <p className="font-mono text-caption text-bone-white/30 uppercase tracking-[0.086em]">
            [MANGADI3859]
          </p>
        </div>
      </div>
    </footer>
  );
}
