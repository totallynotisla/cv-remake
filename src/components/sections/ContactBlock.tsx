import Link from "next/link";
import { Github, Instagram, Linkedin } from "lucide-react";

import { Button } from "@/components/ui/button";
import OutlinedActionButton from "@/components/design/OutlinedActionButton";
import SectionHeading from "@/components/design/SectionHeading";
import SocialLink from "@/components/design/SocialLink";

export default function ContactBlock() {
	return (
		<section id="contact" className="dark bg-obsidian py-20">
			<div className="container flex flex-col">
				<div data-reveal>
					<SectionHeading as="h2">REACH OUT</SectionHeading>
				</div>

				<div className="mt-12 flex flex-col">
					<div className="flex items-center justify-between gap-8 border-t border-bone-white/20 py-6 phone:flex-col phone:items-start">
						<span className="shrink-0 w-40 font-mono text-[11px] font-semibold uppercase tracking-[0.086em] text-bone-white">
							VIDEO CALL
						</span>
						<Button asChild>
							<Link href="mailto:wkomangadi44@gmail.com">BOOK A CALL ↗</Link>
						</Button>
					</div>
					<div className="flex items-center justify-between gap-8 border-t border-bone-white/20 py-6 phone:flex-col phone:items-start">
						<span className="shrink-0 w-40 font-mono text-[11px] font-semibold uppercase tracking-[0.086em] text-bone-white">
							EMAIL
						</span>
						<OutlinedActionButton value="wkomangadi44@gmail.com" />
					</div>
					<div className="flex items-center justify-between gap-8 border-t border-bone-white/20 py-6 phone:flex-col phone:items-start">
						<span className="shrink-0 w-40 font-mono text-[11px] font-semibold uppercase tracking-[0.086em] text-bone-white">
							CONNECT
						</span>
						<div className="flex items-center gap-6">
							<SocialLink href="https://github.com/totallynotisla" label="Github" icon={<Github />} />
							<SocialLink
								href="https://www.linkedin.com/in/komang-adi-wirawan-b844802b5/"
								label="Linkedin"
								icon={<Linkedin />}
							/>
							<SocialLink
								href="https://www.instagram.com/mangadi3859/"
								label="Instagram"
								icon={<Instagram />}
							/>
						</div>
					</div>
				</div>

				<div className="mt-12 border-t border-bone-white/20 pt-6 flex justify-between items-center">
					<span className="font-mono text-[10px] uppercase tracking-[0.109em] text-bone-white/60">
						© TOTALLYNOTISLA 2026
					</span>
					<Link
						href="#hero"
						className="font-mono text-[11px] font-semibold uppercase tracking-[0.109em] text-bone-white hover:opacity-70"
					>
						BACK TO TOP ↑
					</Link>
				</div>
			</div>
		</section>
	);
}