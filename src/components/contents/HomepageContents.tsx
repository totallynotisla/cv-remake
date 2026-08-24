import { Data } from "@/app/data";
import splitArray from "@/lib/splitarray";

import HeroBlock from "@/components/sections/HeroBlock";
import FeaturedWorkBlock from "@/components/sections/FeaturedWorkBlock";
import OtherWorkBlock from "@/components/sections/OtherWorkBlock";
import AboutBlock from "@/components/sections/AboutBlock";
import ServicesBlock from "@/components/sections/ServicesBlock";
import ContactBlock from "@/components/sections/ContactBlock";

export default function HomepageContents() {
	const [other1, other2] = splitArray(Data.slice(4), 2);

	return (
		<main>
			<HeroBlock />
			<FeaturedWorkBlock featured={Data[0]} entries={Data.slice(1, 4)} />
			<OtherWorkBlock columns={[other1, other2]} />
			<AboutBlock />
			<ServicesBlock />
			<ContactBlock />
		</main>
	);
}