"use client";

import { useEffect, useRef } from "react";
import { gsap, revealHeading } from "@/lib/motion";
import BracketTag from "@/components/design/BracketTag";
import SectionHeading from "@/components/design/SectionHeading";
import SocialLink from "@/components/design/SocialLink";
import { ArrowUpRight, Github, Instagram, Linkedin, MessagesSquare } from "lucide-react";

const CONTACT_ROWS = [
  {
    label: "Email",
    value: "wkomangadi44@gmail.com",
    type: "email" as const,
  },
  {
    label: "Video Call",
    value: "Book a Call",
    href: "https://calendly.com",
    type: "cta" as const,
  },
];

export default function ContactBlock() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const mm = gsap.matchMedia(sectionRef.current ?? undefined);

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const heading = sectionRef.current?.querySelector<HTMLElement>(".ct-heading");
      if (heading) revealHeading(heading);

      gsap.from(".ct-line", {
        scaleX: 0,
        duration: 1.2,
        ease: "expo.out",
        stagger: 0.12,
        scrollTrigger: { trigger: ".ct-rows", start: "top 85%", once: true },
      });

      gsap.from(".ct-row > :not(.ct-line)", {
        y: 24,
        autoAlpha: 0,
        duration: 0.8,
        ease: "power3.out",
        stagger: 0.06,
        scrollTrigger: { trigger: ".ct-rows", start: "top 85%", once: true },
      });
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="contact"
      className="bg-pure-black px-5 py-12 md:px-[10px]"
    >
      <div className="container">
        {/* Heading */}
        <div className="mb-12">
          <div className="mb-2 overflow-hidden ct-heading-wrap">
            <SectionHeading className="ct-heading text-6xl text-bone-white">
              Contact Me
            </SectionHeading>
          </div>
          <BracketTag className="text-bone-white">
            Let&apos;s Build Something
          </BracketTag>
        </div>

        {/* Contact rows */}
        <div className="ct-rows flex flex-col">
          {CONTACT_ROWS.map((row) => (
            <div
              key={row.label}
              className="ct-row relative flex items-center justify-between py-6 gap-4 phone:flex-col phone:items-start"
            >
              <span
                aria-hidden
                className="ct-line pointer-events-none absolute inset-x-0 top-0 h-px origin-left bg-bone-white/15"
              />
              <span className="font-mono text-caption text-bone-white/50 w-6 shrink-0">
                {row.label}
              </span>

              {row.type === "email" ? (
                <a
                  href={`mailto:${row.value}`}
                  data-magnetic
                  className="flex items-center gap-2 border border-bone-white/30 rounded-[4px] px-4 py-1 font-mono text-caption text-bone-white hover:bg-bone-white hover:text-obsidian transition-colors"
                >
                  {row.value}
                </a>
              ) : (
                <a
                  href={row.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-magnetic
                  className="flex items-center gap-2 rounded-[4px] border border-pure-black bg-bone-white px-4 py-1 font-mono text-caption text-obsidian"
                >
                  {row.value} <ArrowUpRight size={14} />
                </a>
              )}
            </div>
          ))}

          {/* Socials row */}
          <div className="ct-row relative flex items-center justify-between py-6 gap-4 phone:flex-col phone:items-start">
            <span
              aria-hidden
              className="ct-line pointer-events-none absolute inset-x-0 top-0 h-px origin-left bg-bone-white/15"
            />
            <span className="font-mono text-caption text-bone-white/50 w-6 shrink-0">
              Connect
            </span>
            <div className="flex flex-wrap gap-5">
              <SocialLink
                className="text-bone-white"
                href="https://www.linkedin.com/in/komang-adi-wirawan-b844802b5/"
                label="Linkedin"
                icon={<Linkedin size={16} />}
              />
              <SocialLink
                className="text-bone-white"
                href="https://github.com/totallynotisla"
                label="Github"
                icon={<Github size={16} />}
              />
              <SocialLink
                className="text-bone-white"
                href="https://www.instagram.com/mangadi3859/"
                label="Instagram"
                icon={<Instagram size={16} />}
              />
              <SocialLink
                className="text-bone-white"
                href="https://discordapp.com/users/678444178329305121"
                label="Discord"
                icon={<MessagesSquare size={16} />}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
