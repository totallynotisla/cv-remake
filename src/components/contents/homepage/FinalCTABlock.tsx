"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Link from "next/link";
import BracketTag from "@/components/design/BracketTag";
import { ArrowUpRight } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

export default function FinalCTABlock() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Split-word reveal on the CTA headline
      gsap.fromTo(
        ".cta-word",
        { yPercent: 110, autoAlpha: 0 },
        {
          yPercent: 0,
          autoAlpha: 1,
          duration: 0.7,
          ease: "power3.out",
          stagger: 0.09,
          scrollTrigger: {
            trigger: ".cta-headline",
            start: "top 85%",
          },
        },
      );

      gsap.fromTo(
        ".cta-action",
        { yPercent: 20, autoAlpha: 0 },
        {
          yPercent: 0,
          autoAlpha: 1,
          duration: 0.6,
          ease: "power3.out",
          delay: 0.4,
          scrollTrigger: {
            trigger: ".cta-action",
            start: "top 90%",
          },
        },
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const HEADLINE_WORDS = ["Have an", "Idea?", "Let's", "Make", "It Real."];

  return (
    <section
      ref={sectionRef}
      id="cta"
      className="bg-pure-black px-4 py-100 text-center md:px-10"
    >
      <BracketTag className="mb-24 block text-bone-white/50">
        Ready to Start
      </BracketTag>

      {/* Headline — stock image clipped to text */}
      <p
        aria-label="Have an Idea? Let's Make It Real."
        className="cta-headline mb-48 flex flex-wrap justify-center gap-x-[2em] gap-y-0"
        style={{
          backgroundImage: "url('https://images.unsplash.com/photo-1531366936337-7c912a4589a7?w=1920&q=80')",
          backgroundSize: "cover",
          backgroundPosition: "center",
          WebkitBackgroundClip: "text",
          backgroundClip: "text",
          color: "transparent",
        }}
      >
        {HEADLINE_WORDS.map((word) => (
          <span key={word} className="overflow-hidden">
            <span className="cta-word block font-display text-heading uppercase leading-[1.25] tracking-[0.042em] md:text-[7vw]">
              {word}
            </span>
          </span>
        ))}
      </p>

      {/* CTA buttons */}
      <div className="cta-action flex flex-wrap items-center justify-center gap-16">
        <Link
          href="#contact"
          className="inline-flex items-center gap-8 rounded-[4px] bg-bone-white px-[28px] py-[20px] font-mono text-[11px] font-semibold uppercase tracking-[0.086em] text-obsidian transition-opacity hover:opacity-80"
        >
          Get in Touch <ArrowUpRight size={14} />
        </Link>
        <Link
          href="/projects"
          className="rounded-[4px] border border-bone-white/30 px-[28px] py-[20px] font-mono text-[11px] font-semibold uppercase tracking-[0.086em] text-bone-white transition-colors hover:bg-bone-white hover:text-obsidian"
        >
          View All Work
        </Link>
      </div>
    </section>
  );
}
