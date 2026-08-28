"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import BracketTag from "@/components/design/BracketTag";
import SectionHeading from "@/components/design/SectionHeading";
import { ArrowUpRight, MapPin, Calendar, Briefcase } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

const SKILLS = [
  "Fullstack Development",
  "UI / UX Design",
  "DevOps & CI/CD",
  "REST API Design",
  "Database Architecture",
];

const STATS = [
  { value: "4+", label: "Years Experience" },
  { value: "20+", label: "Projects Shipped" },
  { value: "10+", label: "Happy Clients" },
];

export default function AboutBlock() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Photo reveal
      gsap.fromTo(
        ".ab-photo",
        { autoAlpha: 0, scale: 0.92, yPercent: 8 },
        {
          autoAlpha: 1,
          scale: 1,
          yPercent: 0,
          duration: 1,
          ease: "power3.out",
          scrollTrigger: {
            trigger: ".ab-photo",
            start: "top 80%",
          },
        },
      );

      // Heading
      gsap.fromTo(
        ".ab-heading",
        { yPercent: 110, autoAlpha: 0 },
        {
          yPercent: 0,
          autoAlpha: 1,
          duration: 0.9,
          ease: "power3.out",
          scrollTrigger: {
            trigger: ".ab-heading",
            start: "top 85%",
          },
        },
      );

      // Body copy
      gsap.fromTo(
        ".ab-body",
        { yPercent: 20, autoAlpha: 0 },
        {
          yPercent: 0,
          autoAlpha: 1,
          duration: 0.8,
          stagger: 0.15,
          ease: "power2.out",
          scrollTrigger: {
            trigger: ".ab-body",
            start: "top 85%",
          },
        },
      );

      // Stats
      gsap.fromTo(
        ".ab-stat",
        { yPercent: 20, autoAlpha: 0 },
        {
          yPercent: 0,
          autoAlpha: 1,
          duration: 0.7,
          stagger: 0.1,
          ease: "power2.out",
          scrollTrigger: {
            trigger: ".ab-stats",
            start: "top 85%",
          },
        },
      );

      // Skills
      gsap.fromTo(
        ".ab-skill",
        { xPercent: -10, autoAlpha: 0 },
        {
          xPercent: 0,
          autoAlpha: 1,
          duration: 0.6,
          stagger: 0.08,
          ease: "power2.out",
          scrollTrigger: {
            trigger: ".ab-skills",
            start: "top 88%",
          },
        },
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="about"
      className="bg-pure-black px-4 py-[6rem] md:px-10"
    >
      <div className="container grid grid-cols-1 gap-48 md:grid-cols-12">

        {/* Left col — photo + meta */}
        <div className="md:col-span-5 flex flex-col gap-24">

          {/* Photo placeholder — swap with real image later */}
          <div className="ab-photo relative w-full aspect-[3/4] rounded-image overflow-hidden bg-slate">
            {/* Placeholder inner — remove when real image provided */}
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-8 text-white/20">
              <div className="w-16 h-16 rounded-full border border-white/20" />
              <span className="font-mono text-caption uppercase tracking-[0.086em]">
                Photo · 3:4
              </span>
            </div>

            {/* Overlay gradient at bottom */}
            <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-pure-black/60 to-transparent" />

            {/* Location badge */}
            <div className="absolute bottom-16 left-16 flex items-center gap-8 text-white">
              <MapPin size={12} className="text-white/60" />
              <span className="font-mono text-caption uppercase tracking-[0.086em] text-white/60">
                Bali, Indonesia
              </span>
            </div>
          </div>

          {/* Quick meta strip */}
          <div className="flex flex-col gap-8 border-t border-white/10 pt-16">
            <div className="flex items-center gap-8 text-white/40">
              <Calendar size={12} />
              <span className="font-mono text-caption uppercase tracking-[0.086em]">
                Available for work
              </span>
            </div>
            <div className="flex items-center gap-8 text-white/40">
              <Briefcase size={12} />
              <span className="font-mono text-caption uppercase tracking-[0.086em]">
                Freelance & Contract
              </span>
            </div>
          </div>
        </div>

        {/* Right col — content */}
        <div className="md:col-span-7 flex flex-col gap-32">

          {/* Eyebrow + heading */}
          <div>
            <BracketTag className="text-white/50 mb-8 block">
              About Me
            </BracketTag>
            <div className="overflow-hidden">
              <SectionHeading
                className="ab-heading text-bone-white text-5xl md:text-6xl"
                as="h2"
              >
                Bridging Design<br />& Engineering
              </SectionHeading>
            </div>
          </div>

          {/* Bio copy */}
          <div className="flex flex-col gap-16">
            <p className="ab-body font-sans text-body text-white/70 leading-[1.6] max-w-prose">
              Based in Bali, Indonesia. I build fast, accessible, and visually
              refined web products — from pixel-perfect UIs to production-grade
              backend systems. 4+ years bridging design and engineering on
              real-world projects.
            </p>
            <p className="ab-body font-sans text-body text-white/70 leading-[1.6] max-w-prose">
              I care deeply about the craft: clean architecture, thoughtful
              interactions, and code that survives long after the deadline.
            </p>
          </div>

          {/* Stats row */}
          <div className="ab-stats grid grid-cols-3 gap-16 border-t border-white/10 pt-24">
            {STATS.map((s) => (
              <div key={s.label} className="ab-stat flex flex-col gap-4">
                <span className="font-display text-4xl text-bone-white leading-none tracking-[-0.04em]">
                  {s.value}
                </span>
                <span className="font-mono text-caption uppercase tracking-[0.086em] text-white/40">
                  {s.label}
                </span>
              </div>
            ))}
          </div>

          {/* Skills list */}
          <ul className="ab-skills flex flex-col gap-0 border-t border-white/10 pt-24">
            {SKILLS.map((skill) => (
              <li
                key={skill}
                className="ab-skill flex items-center justify-between border-b border-white/8 py-12"
              >
                <span className="font-mono text-caption font-semibold uppercase tracking-[0.086em] text-white">
                  {skill}
                </span>
                <ArrowUpRight size={14} className="text-white/30" />
              </li>
            ))}
          </ul>
        </div>

      </div>
    </section>
  );
}
