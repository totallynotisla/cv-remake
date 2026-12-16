import { redirect } from "next/navigation";
import { Data } from "@/app/data";
import ProjectDetailBlock from "@/components/sections/ProjectDetailBlock";
import NextProjectBlock from "@/components/sections/NextProjectBlock";

export default function ProjectDetailContents({ slug }: { slug: string }) {
  const index = Data.findIndex((entry) => entry.detailHref === slug);
  if (index === -1) redirect("/projects");

  const project = Data[index];
  const images = Array.from(new Set([project.thumbnail, ...project.gallery]));
  const next = Data[(index + 1) % Data.length];

  return (
    <main>
      <ProjectDetailBlock project={project} images={images} position={index + 1} total={Data.length} />
      <NextProjectBlock project={next} />
    </main>
  );
}
