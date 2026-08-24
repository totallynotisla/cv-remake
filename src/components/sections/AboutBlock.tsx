import Link from "next/link";

import { Button } from "@/components/ui/button";
import BracketTag from "@/components/design/BracketTag";

export default function AboutBlock() {
	return (
		<section id="about" className="bg-bone-white py-20 border-t border-pure-black">
			<div className="container grid grid-cols-1 md:grid-cols-2 gap-16 items-start">
				<div className="flex flex-col gap-6">
					<div className="flex flex-wrap items-center gap-4" data-reveal>
						<BracketTag>BIO</BracketTag>
						<BracketTag>4+ YEARS IN DESIGN</BracketTag>
					</div>
					<p className="font-sans text-body text-obsidian/70" data-reveal data-reveal-delay="100">
						I am a Fullstack Developer with 4+ years of experience in developing web applications, mobile
						applications, and backend services. I have a strong foundation in computer science and software
						engineering principles, which allows me to design and develop scalable and maintainable software
						solutions.
					</p>
					<div data-reveal data-reveal-delay="200">
						<Button variant="outline" asChild className="w-fit">
							<Link href="https://www.linkedin.com/in/komang-adi-wirawan-b844802b5/">HIRE ME</Link>
						</Button>
					</div>
				</div>

				<div className="flex flex-col gap-6 md:items-end md:text-right">
					<div
						className="font-display text-heading uppercase leading-none tracking-[0.042em] text-obsidian"
						data-reveal
					>
						ADI
						<br />
						WIRAWAN
					</div>
					<div data-reveal data-reveal-delay="100">
						<BracketTag>TOTALLYNOTISLA</BracketTag>
					</div>
				</div>
			</div>
		</section>
	);
}