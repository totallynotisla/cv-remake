"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import BracketTag from "@/components/design/BracketTag";
import SectionHeading from "@/components/design/SectionHeading";
import SocialLink from "@/components/design/SocialLink";
import { ArrowUpRight, Github, Instagram, Linkedin, MessagesSquare } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

const CONTACT_ROWS = [
  {
    label: "Email",
    value: "mangadi3859@gmail.com",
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
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".ct-heading",
        { yPercent: 110, autoAlpha: 0 },
        {
          yPercent: 0,
          autoAlpha: 1,
          duration: 0.8,
          ease: "power3.out",
          scrollTrigger: {
            trigger: ".ct-heading-wrap",
            start: "top 85%",
          },
        },
      );

      gsap.fromTo(
        ".ct-row",
        { yPercent: 20, autoAlpha: 0 },
        {
          yPercent: 0,
          autoAlpha: 1,
          duration: 0.6,
          ease: "power3.out",
          stagger: 0.12,
          scrollTrigger: {
            trigger: ".ct-rows",
            start: "top 80%",
          },
        },
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="contact"
      className="bg-pure-black px-4 py-48 md:px-10"
    >
      <div className="container">
        {/* Heading */}
        <div className="mb-48">
          <div className="mb-8 overflow-hidden ct-heading-wrap">
            <SectionHeading className="text-6xl text-bone-white">
              Contact Me
            </SectionHeading>
          </div>
          <BracketTag className="text-bone-white">
            Let&apos;s Build Something
          </BracketTag>
        </div>

        {/* Contact rows */}
        <div className="ct-rows flex flex-col divide-y divide-bone-white/15">
          {CONTACT_ROWS.map((row) => (
            <div
              key={row.label}
              className="ct-row flex items-center justify-between py-24 gap-16 phone:flex-col phone:items-start"
            >
              <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.086em] text-bone-white/50 w-24 shrink-0">
                {row.label}
              </span>

              {row.type === "email" ? (
                <a
                  href={`mailto:${row.value}`}
                  className="flex items-center gap-8 border border-bone-white/30 rounded-[4px] px-16 py-4 font-mono text-[11px] font-semibold uppercase tracking-[0.086em] text-bone-white hover:bg-bone-white hover:text-obsidian transition-colors"
                >
                  {row.value}
                </a>
              ) : (
                <a
                  href={row.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-8 rounded-[4px] border border-pure-black bg-bone-white px-16 py-4 font-mono text-[11px] font-semibold uppercase tracking-[0.086em] text-obsidian"
                >
                  {row.value} <ArrowUpRight size={14} />
                </a>
              )}
            </div>
          ))}

          {/* Socials row */}
          <div className="ct-row flex items-center justify-between py-24 gap-16 phone:flex-col phone:items-start">
            <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.086em] text-bone-white/50 w-24 shrink-0">
              Connect
            </span>
            <div className="flex flex-wrap gap-20">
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
