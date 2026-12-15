"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { ArrowUpRight, Briefcase, Database, Infinity as InfinityIcon, Layers, MapPin, PenTool, Webhook } from "lucide-react";
import { gsap, ScrollTrigger, SplitText, revealHeading } from "@/lib/motion";
import BracketTag from "@/components/design/BracketTag";
import SectionHeading from "@/components/design/SectionHeading";
import ShapeSwarm, { type ShapeSwarmHandle, type SwarmLayout } from "@/components/design/ShapeSwarm";

const SKILLS = [
  { name: "Fullstack Development", icon: Layers },
  { name: "UI / UX Design", icon: PenTool },
  { name: "DevOps & CI/CD", icon: InfinityIcon },
  { name: "REST API Design", icon: Webhook },
  { name: "Database Architecture", icon: Database },
];
const SKILL_SHAPES = SKILLS.map((s) => s.icon);

const STATS = [
  { value: 4, suffix: "+", label: "Years Experience" },
  { value: 20, suffix: "+", label: "Projects Shipped" },
  { value: 10, suffix: "+", label: "Happy Clients" },
];

const BIO_LEAD =
  "Based in Bali, Indonesia. I build fast, accessible, and visually refined web products \u2014 from pixel-perfect UIs to production-grade backend systems. 4+ years bridging design and engineering on real-world projects.";

/** The skill icon floats over the right half of the list. */
const skillLayout: SwarmLayout = (w, h) => ({ cx: w * 0.72, cy: h * 0.5, size: Math.min(h * 0.62, w * 0.42) });

export default function AboutBlock() {
  const sectionRef = useRef<HTMLElement>(null);
  const swarmRef = useRef<ShapeSwarmHandle>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const rows = [...section.querySelectorAll<HTMLElement>(".ab-skill")];
    // Scroll picks the active skill; hovering a row overrides it until the pointer leaves.
    let scrolled = -1;
    let hovered = -1;
    const showSkill = () => swarmRef.current?.setShape(hovered >= 0 ? hovered : scrolled);
    const enters = rows.map((_, i) => () => {
      hovered = i;
      showSkill();
    });
    const leave = () => {
      hovered = -1;
      showSkill();
    };
    rows.forEach((row, i) => {
      row.addEventListener("pointerenter", enters[i]);
      row.addEventListener("pointerleave", leave);
    });

    const mm = gsap.matchMedia(section);

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const tag = section.querySelector<HTMLElement>(".ab-tag");
      if (tag) {
        gsap.to(tag, {
          duration: 0.8,
          scrambleText: { text: tag.textContent ?? "", chars: "ABCDEFGHIJKLMNOPQRSTUVWXYZ", speed: 0.6 },
          scrollTrigger: { trigger: tag, start: "top 85%", once: true },
        });
      }

      // Photo: wipe in, settle from a zoom, then drift against the scroll
      gsap.fromTo(
        ".ab-photo",
        { clipPath: "inset(100% 0% 0% 0% round 30px)" },
        {
          clipPath: "inset(0% 0% 0% 0% round 30px)",
          duration: 1.2,
          ease: "expo.inOut",
          scrollTrigger: { trigger: ".ab-photo", start: "top 80%", once: true },
        },
      );
      gsap.from(".ab-photo-img", {
        scale: 1.25,
        duration: 1.6,
        ease: "expo.out",
        scrollTrigger: { trigger: ".ab-photo", start: "top 80%", once: true },
      });
      gsap.fromTo(
        ".ab-photo-drift",
        { yPercent: -6 },
        {
          yPercent: 6,
          ease: "none",
          scrollTrigger: { trigger: section, start: "top bottom", end: "bottom top", scrub: true },
        },
      );
      gsap.from(".ab-meta > *", {
        x: -16,
        autoAlpha: 0,
        duration: 0.6,
        stagger: 0.1,
        ease: "power2.out",
        scrollTrigger: { trigger: ".ab-meta", start: "top 92%", once: true },
      });

      const heading = section.querySelector<HTMLElement>(".ab-heading");
      if (heading) revealHeading(heading);

      // Bio: words light up as you scroll
      const split = SplitText.create(".ab-body", { type: "words" });
      gsap.fromTo(
        split.words,
        { opacity: 0.15 },
        {
          opacity: 1,
          stagger: 0.05,
          ease: "none",
          scrollTrigger: { trigger: ".ab-bio", start: "top 75%", end: "bottom 45%", scrub: true },
        },
      );

      // Stats: count up, bars draw under each number
      gsap.fromTo(
        ".ab-stat",
        { yPercent: 20, autoAlpha: 0 },
        {
          yPercent: 0,
          autoAlpha: 1,
          duration: 0.7,
          stagger: 0.1,
          ease: "power2.out",
          scrollTrigger: { trigger: ".ab-stats", start: "top 85%" },
        },
      );
      gsap.from(".ab-stat-num", {
        textContent: 0,
        duration: 1.6,
        ease: "power2.out",
        snap: { textContent: 1 },
        stagger: 0.1,
        scrollTrigger: { trigger: ".ab-stats", start: "top 85%", once: true },
      });
      gsap.from(".ab-stat-bar", {
        scaleX: 0,
        duration: 1.4,
        ease: "expo.out",
        stagger: 0.12,
        delay: 0.2,
        scrollTrigger: { trigger: ".ab-stats", start: "top 85%", once: true },
      });

      // Skills: rows slide in, rules draw, and the row crossing the middle of the screen takes focus
      gsap.from(".ab-skill-inner", {
        xPercent: -6,
        autoAlpha: 0,
        duration: 0.7,
        stagger: 0.08,
        ease: "power3.out",
        scrollTrigger: { trigger: ".ab-skills", start: "top 85%", once: true },
      });
      gsap.from(".ab-line", {
        scaleX: 0,
        duration: 1.2,
        ease: "expo.out",
        stagger: 0.08,
        scrollTrigger: { trigger: ".ab-skills", start: "top 85%", once: true },
      });
      const names = rows.map((r) => r.querySelector<HTMLElement>(".ab-skill-name"));
      gsap.set(names, { opacity: 0.35 });
      rows.forEach((row, i) => {
        ScrollTrigger.create({
          trigger: row,
          start: "top 58%",
          end: "bottom 58%",
          onToggle: (self) => {
            gsap.to(names[i], { opacity: self.isActive ? 1 : 0.35, duration: 0.4, overwrite: "auto" });
            if (self.isActive) scrolled = i;
            else if (scrolled === i && i === 0 && self.direction < 0) scrolled = -1;
            showSkill();
          },
        });
      });
    });

    // Photo tilts toward the pointer with a moving glare
    mm.add("(prefers-reduced-motion: no-preference) and (pointer: fine)", () => {
      const card = section.querySelector<HTMLElement>(".ab-photo-tilt");
      if (!card) return;
      gsap.set(card, { transformPerspective: 900 });
      const rx = gsap.quickTo(card, "rotationX", { duration: 0.6, ease: "power3.out" });
      const ry = gsap.quickTo(card, "rotationY", { duration: 0.6, ease: "power3.out" });
      const move = (e: PointerEvent) => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width;
        const y = (e.clientY - r.top) / r.height;
        ry((x - 0.5) * 12);
        rx((0.5 - y) * 10);
        card.style.setProperty("--gx", `${x * 100}%`);
        card.style.setProperty("--gy", `${y * 100}%`);
      };
      const out = () => {
        rx(0);
        ry(0);
      };
      card.addEventListener("pointermove", move);
      card.addEventListener("pointerleave", out);
      return () => {
        card.removeEventListener("pointermove", move);
        card.removeEventListener("pointerleave", out);
      };
    });

    return () => {
      rows.forEach((row, i) => {
        row.removeEventListener("pointerenter", enters[i]);
        row.removeEventListener("pointerleave", leave);
      });
      mm.revert();
    };
  }, []);

  return (
    <section ref={sectionRef} id="about" className="bg-pure-black px-1 py-[6rem] md:px-[10px]">
      <div className="container grid grid-cols-1 gap-12 md:grid-cols-12">
        {/* Left col — photo + meta, held in view while the right column scrolls */}
        <div className="flex flex-col gap-6 md:sticky md:top-24 md:col-span-5 md:self-start">
          <div className="ab-photo-tilt group relative will-change-transform">
            <div className="ab-photo relative aspect-[3/4] w-full overflow-hidden rounded-image bg-slate">
              <div className="ab-photo-drift absolute inset-x-0 -inset-y-[8%]">
                <Image
                  src="/assets/hero-image.png"
                  alt="Komang Adi Wirawan holding a certificate"
                  fill
                  sizes="(min-width: 768px) 40vw, 100vw"
                  className="ab-photo-img object-cover object-[50%_30%] grayscale transition-[filter] duration-700 group-hover:grayscale-0"
                />
              </div>

              {/* Pointer glare */}
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0 opacity-0 mix-blend-soft-light transition-opacity duration-500 group-hover:opacity-100"
                style={{
                  background:
                    "radial-gradient(circle at var(--gx, 50%) var(--gy, 30%), rgba(165,148,196,0.9), transparent 55%)",
                }}
              />
              <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-pure-black/60 to-transparent" />

              <div className="absolute bottom-4 left-4 flex items-center gap-2 text-white">
                <MapPin size={12} className="text-white/60" />
                <span className="font-mono text-caption uppercase tracking-[0.086em] text-white/60">
                  Bali, Indonesia
                </span>
              </div>
            </div>
          </div>

          <div className="ab-meta flex flex-col gap-2 border-t border-white/10 pt-4">
            <div className="flex items-center gap-2 text-white/60">
              <span className="relative flex size-1.5" aria-hidden>
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-lavender opacity-75" />
                <span className="relative inline-flex size-1.5 rounded-full bg-lavender" />
              </span>
              <span className="font-mono text-caption uppercase tracking-[0.086em]">Available for work</span>
            </div>
            <div className="flex items-center gap-2 text-white/40">
              <Briefcase size={12} />
              <span className="font-mono text-caption uppercase tracking-[0.086em]">Freelance & Contract</span>
            </div>
          </div>
        </div>

        {/* Right col — content */}
        <div className="flex flex-col gap-32 md:col-span-7">
          <div>
            <BracketTag className="ab-tag mb-2 block text-white/50">About Me</BracketTag>
            <div className="overflow-hidden">
              <SectionHeading
                className="ab-heading text-[2.75rem]/none text-bone-white sm:text-5xl md:text-6xl"
                as="h2"
              >
                Bridging Design
                <br />& Engineering
              </SectionHeading>
            </div>
          </div>

          <div className="ab-bio flex flex-col gap-4">
            <p className="ab-body max-w-prose font-sans text-body leading-[1.6] text-white/70">{BIO_LEAD}</p>
            <p className="ab-body max-w-prose font-sans text-body leading-[1.6] text-white/70">
              I care deeply about the craft: clean architecture, thoughtful interactions, and code that
              survives long after the deadline.
            </p>
          </div>

          <div className="ab-stats grid grid-cols-3 gap-4 border-t border-white/10 pt-6">
            {STATS.map((s) => (
              <div key={s.label} className="ab-stat flex flex-col gap-1">
                <span className="font-display text-4xl leading-none tracking-[-0.04em] text-bone-white">
                  <span className="ab-stat-num tabular-nums">{s.value}</span>
                  {s.suffix}
                </span>
                <span className="font-mono text-caption uppercase tracking-[0.086em] text-white/40">
                  {s.label}
                </span>
                <span aria-hidden className="ab-stat-bar mt-3 block h-[2px] origin-left bg-lavender" />
              </div>
            ))}
          </div>

          <div className="ab-skills relative border-t border-white/10">
            <div className="pointer-events-none absolute inset-0 opacity-50 md:opacity-80">
              <ShapeSwarm
                ref={swarmRef}
                shapes={SKILL_SHAPES}
                layout={skillLayout}
                count={1800}
                className="size-full"
              />
            </div>
            <ul className="relative">
              {SKILLS.map((skill, i) => (
                <li key={skill.name} className="ab-skill group relative overflow-hidden">
                  <span
                    aria-hidden
                    className="absolute inset-0 origin-bottom scale-y-0 bg-lavender transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-y-100"
                  />
                  <div className="ab-skill-inner relative flex items-center gap-5 py-7 md:py-9">
                    <span className="font-mono text-caption tabular-nums text-white/40 transition-colors group-hover:text-obsidian">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="ab-skill-name font-display text-[clamp(1.4rem,2.6vw,2.4rem)] leading-none tracking-[-0.045em] text-white transition-[color,transform] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-3 group-hover:text-obsidian group-hover:!opacity-100">
                      {skill.name}
                    </span>
                    <ArrowUpRight
                      size={18}
                      className="ml-auto text-white/30 transition-[color,transform] duration-500 group-hover:rotate-45 group-hover:text-obsidian"
                    />
                  </div>
                  <span aria-hidden className="ab-line absolute inset-x-0 bottom-0 h-px origin-left bg-white/10" />
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
