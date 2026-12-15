"use client";

import { Data } from "@/app/data";
import HeroBlock from "@/components/contents/homepage/HeroBlock";
import FeaturedWorkBlock from "@/components/contents/homepage/FeaturedWorkBlock";
import MarqueeBlock from "@/components/contents/homepage/MarqueeBlock";
import AboutBlock from "@/components/contents/homepage/AboutBlock";
import JourneyBlock from "@/components/contents/homepage/JourneyBlock";
import ContactBlock from "@/components/contents/homepage/ContactBlock";

const featured = Data.filter((p) => p.featured);
const totalProjects = Data.length;
const tools = Array.from(
  new Map(Data.flatMap((p) => p.Techstacks).map((t) => [t.name.toLowerCase(), t])).values(),
);

export default function HomepageContents() {
  return (
    <main>
      <HeroBlock />
      <FeaturedWorkBlock projects={featured} totalProjects={totalProjects} />
      <MarqueeBlock items={tools} />
      <JourneyBlock />
      <AboutBlock />
      <ContactBlock />
    </main>
  );
}
