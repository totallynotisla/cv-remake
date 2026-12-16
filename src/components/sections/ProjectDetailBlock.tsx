"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, LockKeyhole } from "lucide-react";
import type { ProjectType } from "@/app/data";
import StatusTag from "@/components/design/StatusTag";
import Gallery from "@/components/master/Gallery";
import { gsap, onLoaderDone } from "@/lib/motion";

type Props = {
  project: ProjectType;
  images: string[];
  position: number;
  total: number;
};

export default function ProjectDetailBlock({ project, images, position, total }: Props) {
  const header = useRef<HTMLElement>(null);

  useEffect(() => {
    const media = gsap.matchMedia(header.current ?? undefined);
    media.add("(prefers-reduced-motion: no-preference)", (ctx) =>
      onLoaderDone(() => {
        ctx.add(() => {
          gsap.from(".project-intro", { y: 24, opacity: 0, stagger: 0.08, duration: 0.8, ease: "expo.out" });
          gsap.from(".project-art", { scale: 0.96, duration: 1, ease: "expo.out" });
        });
      }),
    );
    return () => media.revert();
  }, [project.detailHref]);

  return (
    <header ref={header} id="hero" className="bg-pure-black text-bone-white">
      <div className="container flex flex-col pb-14 pt-24 lg:min-h-svh lg:pb-20 lg:pt-32">
        <div className="flex items-center justify-between gap-2 whitespace-nowrap border-b border-bone-white/20 pb-3 font-mono text-[11px] min-[360px]:text-xs">
          <Link href="/projects" className="group inline-flex min-h-11 items-center gap-2 hover:text-lavender">
            <ArrowLeft aria-hidden size={16} className="motion-safe:transition-transform motion-safe:group-hover:-translate-x-1" />
            All projects
          </Link>
          <span className="flex items-center gap-2 tabular-nums min-[360px]:gap-4 md:gap-8">
            <StatusTag status={project.status} tone="dark" />
            <span className="text-bone-white/70" aria-label={`Project ${position} of ${total}`}>
              {String(position).padStart(2, "0")} / {String(total).padStart(2, "0")}
            </span>
          </span>
        </div>

        <div className="my-auto grid items-center gap-y-8 pt-10 lg:grid-cols-12 lg:gap-x-6 lg:pt-16">
          <div className="min-w-0 lg:col-span-5 lg:pr-6">
            <h1 className="project-intro min-w-0 text-balance break-words font-display text-[clamp(2.125rem,10.5vw,5.75rem)] leading-[0.95] tracking-[-0.04em] lg:text-[min(5.2vw,4.25rem)]">
              {project.name}
            </h1>
            <p className="project-intro mt-6 max-w-[54ch] text-pretty text-body leading-relaxed text-bone-white/75">
              {project.longDescription}
            </p>
            <div className="project-intro mt-6 font-mono text-xs">
              {project.href === "PRIVATE" ? (
                <span className="inline-flex items-center gap-2 text-bone-white/65">
                  <LockKeyhole aria-hidden size={14} /> Private source
                </span>
              ) : (
                <a href={project.href} target="_blank" rel="noopener noreferrer" className="group inline-flex min-h-11 items-center gap-3 rounded-[4px] bg-bone-white px-5 text-obsidian transition-opacity hover:opacity-80 active:opacity-65">
                  View on GitHub <ArrowUpRight aria-hidden size={16} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </a>
              )}
            </div>
          </div>

          <div className="project-art min-w-0 lg:col-span-7 lg:col-start-6 lg:row-span-2 lg:row-start-1">
            <Gallery key={project.detailHref} name={project.name} images={images} />
          </div>

          <ul aria-label="Technology stack" className="project-intro flex flex-wrap gap-x-5 gap-y-4 self-start border-t border-bone-white/20 pt-6 lg:col-span-5 lg:mr-6">
            {project.Techstacks.map(({ name, icon }) => (
              <li key={name} className="inline-flex items-center gap-2 font-mono text-xs text-bone-white/85">
                <span aria-hidden className="[&_svg]:size-4 [&_svg]:fill-current">{icon}</span>
                {name}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </header>
  );
}
