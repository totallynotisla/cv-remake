"use client";

import HeroBlock from "@/components/contents/homepage/HeroBlock";
import FeaturedWorkBlock from "@/components/contents/homepage/FeaturedWorkBlock";
import TechstacksBlock from "@/components/contents/homepage/TechstacksBlock";
import AboutBlock from "@/components/contents/homepage/AboutBlock";
import ContactBlock from "@/components/contents/homepage/ContactBlock";
import FinalCTABlock from "@/components/contents/homepage/FinalCTABlock";

export default function HomepageContents() {
  return (
    <main>
      <HeroBlock />
      <FeaturedWorkBlock />
      <TechstacksBlock />
      <AboutBlock />
      <ContactBlock />
      <FinalCTABlock />
    </main>
  );
}
