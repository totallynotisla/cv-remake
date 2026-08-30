import React from "react";
import Brand from "./Brand";
import { Separator } from "../ui/separator";
import Link from "next/link";
import SocialLink from "@/components/design/SocialLink";
import { Github, Instagram, Linkedin, MessagesSquare } from "lucide-react";

export default function Footer() {
    return (
        <footer id="socials" className="border mt-auto bg-obsidian text-bone-white">
            <div className="flex flex-col p-1 gap-1 w-full">
                <div className="flex justify-between phone:flex-col text-sm gap-2">
                    <div className="flex flex-col gap-2 max-w-[16rem]">
                        <Brand light className="h-14 w-14 p-1 aspect-square rounded-full bg-obsidian border border-bone-white" />
                        <p className="text-bone-white/70">Become the world&apos;s developer, inspire innovation, and create solutions that make a difference.</p>
                    </div>

                    <div className="flex phone:justify-normal gap-12 justify-between">
                        <div className="flex flex-col gap-2">
                            <h3 className="font-mono font-semibold uppercase text-bone-white">Quick Links</h3>
                            <Link target="_blank" className="text-sm text-bone-white/70 hover:underline" href="/#home">
                                Home
                            </Link>
                            <Link target="_blank" className="text-sm text-bone-white/70 hover:underline" href="/#about">
                                About
                            </Link>
                            <Link target="_blank" className="text-sm text-bone-white/70 hover:underline" href="/#projects">
                                Projects
                            </Link>
                            <Link target="_blank" className="text-sm text-bone-white/70 hover:underline" href="/#contact">
                                Contact
                            </Link>
                        </div>

                        <div className="flex flex-col gap-2">
                            <h3 className="font-mono font-semibold uppercase text-bone-white">Socials</h3>
                            <SocialLink href="https://www.linkedin.com/in/komang-adi-wirawan-b844802b5/" label="Linkedin" icon={<Linkedin />} />
                            <SocialLink href="https://github.com/totallynotisla" label="Github" icon={<Github />} />
                            <SocialLink href="https://www.instagram.com/mangadi3859/" label="Instagram" icon={<Instagram />} />
                            <SocialLink href="https://discordapp.com/users/678444178329305121" label="Discord" icon={<MessagesSquare />} />
                        </div>
                    </div>
                </div>
                <Separator className="bg-bone-white/20" />
                <div className="flex items-center text-sm gap-2 phone:flex-col">
                    <p className="text-bone-white/70">Copyright &copy; All rights reserved</p>
                    <Separator orientation="vertical" className="w-[1px] h-6 bg-bone-white/20 phone:hidden" />
                    <p className="text-bone-white/70">mangadi3859</p>
                </div>
            </div>
        </footer>
    );
}
