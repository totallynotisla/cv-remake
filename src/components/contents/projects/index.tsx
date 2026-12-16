"use client";

import { Data, type Status } from "@/app/data";
import { isLiveStatus } from "@/components/design/StatusTag";
import ProjectsHeroBlock from "@/components/contents/projects/ProjectsHeroBlock";
import ProjectIndexBlock, { type StatusFilter } from "@/components/contents/projects/ProjectIndexBlock";

const STATUS_ORDER: Status[] = ["active", "on-going", "maintained", "archived"];

const filters: StatusFilter[] = STATUS_ORDER.map((value) => ({
  value,
  count: Data.filter((p) => p.status === value).length,
})).filter((f) => f.count > 0);

const liveCount = Data.filter((p) => isLiveStatus(p.status)).length;
const toolCount = new Set(Data.flatMap((p) => p.Techstacks.map((t) => t.name.toLowerCase()))).size;

export default function ProjectsContents() {
  return (
    <main>
      <ProjectsHeroBlock total={Data.length} liveCount={liveCount} toolCount={toolCount} />
      <ProjectIndexBlock projects={Data} filters={filters} />
    </main>
  );
}
