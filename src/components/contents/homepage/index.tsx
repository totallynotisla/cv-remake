"use client";

import HeroBlock from "@/components/contents/homepage/HeroBlock";
import FeaturedWorkBlock from "@/components/contents/homepage/FeaturedWorkBlock";
import AboutBlock from "@/components/contents/homepage/AboutBlock";
import JourneyBlock from "@/components/contents/homepage/JourneyBlock";
import ContactBlock from "@/components/contents/homepage/ContactBlock";
import FinalCTABlock from "@/components/contents/homepage/FinalCTABlock";

export default function HomepageContents() {
  return (
    <main>
      <HeroBlock />
      <FeaturedWorkBlock />
      <JourneyBlock />
      <AboutBlock />
      <ContactBlock />
      <FinalCTABlock />
    </main>
  );
}
