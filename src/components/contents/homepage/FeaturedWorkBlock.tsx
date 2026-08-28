"use client";

import { useEffect, useRef, useState, useMemo, useCallback } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Link from "next/link";
import Image from "next/image";
import type { Splide } from "@splidejs/splide";
import BracketTag from "@/components/design/BracketTag";
import SectionHeading from "@/components/design/SectionHeading";
import {
  Slider,
  SlideTrack,
  SliderItem,
  type SliderOptions,
} from "@/components/master/Slider";
import { Data } from "@/app/data";
import { ArrowUpRight, ArrowLeft, ArrowRight } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

const featured = Data.filter((p) => p.featured);

const SLIDER_OPTIONS: SliderOptions = {
  type: "loop",
  perPage: 1,
  focus: "center",
  gap: "24px",
  padding: { left: "18%", right: "18%" },
  arrows: false,
  pagination: false,
  drag: true,
  autoplay: false,
  speed: 600,
  easing: "cubic-bezier(0.16, 1, 0.3, 1)",
  breakpoints: {
    1024: { padding: { left: "12%", right: "12%" } },
    768: { padding: { left: "8%", right: "8%" }, gap: "16px" },
  },
};

export default function FeaturedWorkBlock() {
  const sectionRef = useRef<HTMLElement>(null);
  const [splideInstance, setSplideInstance] = useState<Splide | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const options = useMemo(() => SLIDER_OPTIONS, []);

  const handlePrev = useCallback(
    () => splideInstance?.go("<"),
    [splideInstance],
  );
  const handleNext = useCallback(
    () => splideInstance?.go(">"),
    [splideInstance],
  );

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Section heading reveal
      gsap.fromTo(
        ".fw-heading",
        { yPercent: 110, autoAlpha: 0 },
        {
          yPercent: 0,
          autoAlpha: 1,
          duration: 0.8,
          ease: "power3.out",
          scrollTrigger: {
            trigger: ".fw-heading-wrap",
            start: "top 85%",
          },
        },
      );

      // Carousel slides in from the right
      gsap.fromTo(
        ".fw-carousel",
        { xPercent: 6, autoAlpha: 0 },
        {
          xPercent: 0,
          autoAlpha: 1,
          duration: 0.9,
          ease: "power3.out",
          scrollTrigger: {
            trigger: ".fw-carousel",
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
      id="work"
      className="bg-bone-white py-48 overflow-hidden"
    >
      {/* Header row */}
      <div className="container px-4 md:px-10 mb-48 flex items-end justify-between gap-16">
        <div>
          <div className="mb-8 overflow-hidden fw-heading-wrap">
            <SectionHeading className="fw-heading">
              Featured Work
            </SectionHeading>
          </div>
          <BracketTag>Selected Projects</BracketTag>
        </div>

        <div className="hidden md:flex items-center gap-8">
          <Link
            href="/projects"
            className="flex items-center gap-4 border border-pure-black/12 rounded-ui px-16 py-4 font-mono text-[11px] font-semibold uppercase tracking-[0.086em] text-obsidian transition-colors hover:bg-obsidian hover:text-bone-white"
          >
            All Work <ArrowUpRight size={14} />
          </Link>
          <div className="flex items-center gap-4 ml-8">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous project"
              className="flex size-[40px] items-center justify-center border border-pure-black/12 rounded-ui text-obsidian transition-colors hover:bg-obsidian hover:text-bone-white"
            >
              <ArrowLeft size={16} />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next project"
              className="flex size-[40px] items-center justify-center border border-pure-black/12 rounded-ui text-obsidian transition-colors hover:bg-obsidian hover:text-bone-white"
            >
              <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* Carousel */}
      <div className="fw-carousel pl-4 md:pl-10">
        <Slider
          options={options}
          className="cursor-grab active:cursor-grabbing"
          fn={(splide) => {
            setSplideInstance(splide);
            splide.on("moved", () => setActiveIndex(splide.index));
          }}
        >
          <SlideTrack stretch>
            {featured.map((project) => (
              <SliderItem key={project.detailHref} className="h-auto">
                <article className="group flex h-full flex-col">
                  <Link
                    href={`/projects/${project.detailHref}`}
                    className="relative block aspect-[16/9] w-full overflow-hidden rounded-md bg-fog md:aspect-video"
                  >
                    <Image
                      src={project.thumbnail}
                      alt={project.name}
                      fill
                      className="object-cover transition-transform duration-500 brightness-90"
                    />

                    {/* Status tag top-right */}
                    <div className="absolute right-16 top-16">
                      <BracketTag className="text-bone-white">
                        {project.status}
                      </BracketTag>
                    </div>

                    {/* Text inside image, bottom */}
                    <div className="absolute bottom-16 left-16 flex max-w-prose flex-col gap-8">
                      <div className="flex items-baseline justify-between gap-4">
                        <span className="text-3xl font-bold text-white leading-body line-clamp-2">
                          {project.name}
                        </span>
                        {project.year && (
                          <span className="font-mono text-sm font-medium uppercase tracking-[0.086em] text-white">
                            {project.year}
                          </span>
                        )}
                      </div>
                      <p className="font-sans text-body text-white leading-body line-clamp-2">
                        {project.description}
                      </p>
                      <div className="flex flex-wrap items-center gap-8">
                        {project.Techstacks.slice(0, 3).map((t) => (
                          <span
                            key={t.name}
                            className="inline-flex items-center rounded-pill border border-bone-white/30 bg-bone-white/10 px-12 py-4 font-mono text-[10px] font-semibold uppercase tracking-[0.086em] text-bone-white"
                          >
                            {t.name}
                          </span>
                        ))}
                      </div>
                    </div>
                  </Link>
                </article>
              </SliderItem>
            ))}
          </SlideTrack>
        </Slider>
      </div>

      {/* Progress dashes + mobile nav */}
      <div className="container px-4 md:px-10 mt-24 flex items-center justify-between md:justify-center gap-4">
        <div className="flex items-center gap-4">
          {featured.map((project, i) => (
            <span
              key={project.detailHref}
              className={`h-2 rounded-pill transition-all duration-300 ${
                i === activeIndex ? "w-24 bg-obsidian" : "w-8 bg-fog"
              }`}
            />
          ))}
        </div>
        <div className="flex items-center gap-8 md:hidden">
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Previous project"
            className="flex size-[40px] items-center justify-center border border-pure-black/12 rounded-ui text-obsidian"
          >
            <ArrowLeft size={16} />
          </button>
          <button
            type="button"
            onClick={handleNext}
            aria-label="Next project"
            className="flex size-[40px] items-center justify-center border border-pure-black/12 rounded-ui text-obsidian"
          >
            <ArrowRight size={16} />
          </button>
        </div>
      </div>

      {/* Show more (mobile) */}
      <div className="container px-4 md:px-10 mt-48 flex justify-center md:hidden">
        <Link
          href="/projects"
          className="flex items-center gap-4 border border-pure-black/12 px-24 py-10 font-mono text-[11px] font-semibold uppercase tracking-[0.086em] text-obsidian transition-colors hover:bg-obsidian hover:text-bone-white"
        >
          Show more <ArrowUpRight size={14} />
        </Link>
      </div>
    </section>
  );
}
