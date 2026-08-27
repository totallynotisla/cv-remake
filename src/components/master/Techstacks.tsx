"use client";
import React from "react";

import {
	SiJavascript, SiJavascriptHex,
	SiTypescript, SiTypescriptHex,
	SiPhpHex, SiPhp,
	SiNodedotjs, SiNodedotjsHex,
	SiMysql, SiMysqlHex,
	SiMongodb, SiMongodbHex,
	SiPython, SiPythonHex,
	SiRenpy, SiRenpyHex,
	SiNextdotjs, SiNextdotjsHex,
	SiReactHex, SiReact,
	SiChromewebstore, SiChromewebstoreHex,
	SiWebpack, SiWebpackHex,
	SiFigma, SiFigmaHex,
	SiPrisma, SiPrismaHex,
	SiExpress, SiExpressHex,
	SiHtml5, SiHtml5Hex,
	SiCss3, SiCss3Hex,
	SiTailwindcss, SiTailwindcssHex,
	SiSass, SiSassHex,
	SiFfmpeg, SiFfmpegHex,
	SiNestjs, SiNestjsHex,
	SiPostgresql, SiPostgresqlHex,
	SiGo, SiGoHex,
	SiDocker, SiDockerHex,
	SiRedis, SiRedisHex,
} from "@icons-pack/react-simple-icons";

type IconEntry = {
	icon: React.ComponentType<{ title?: string; color?: string; className?: string }>;
	hex: string;
	label: string;
};

const row1Items: IconEntry[] = [
	{ icon: SiJavascript, hex: SiJavascriptHex, label: "JavaScript" },
	{ icon: SiTypescript, hex: SiTypescriptHex, label: "TypeScript" },
	{ icon: SiHtml5, hex: SiHtml5Hex, label: "HTML5" },
	{ icon: SiCss3, hex: SiCss3Hex, label: "CSS3" },
	{ icon: SiReact, hex: SiReactHex, label: "React" },
	{ icon: SiNextdotjs, hex: SiNextdotjsHex, label: "Next.js" },
	{ icon: SiTailwindcss, hex: SiTailwindcssHex, label: "Tailwind CSS" },
	{ icon: SiSass, hex: SiSassHex, label: "Sass" },
	{ icon: SiNodedotjs, hex: SiNodedotjsHex, label: "Node.js" },
	{ icon: SiExpress, hex: SiExpressHex, label: "Express" },
	{ icon: SiNestjs, hex: SiNestjsHex, label: "NestJS" },
	{ icon: SiPhp, hex: SiPhpHex, label: "PHP" },
	{ icon: SiPython, hex: SiPythonHex, label: "Python" },
];

const row2Items: IconEntry[] = [
	{ icon: SiGo, hex: SiGoHex, label: "Go" },
	{ icon: SiMysql, hex: SiMysqlHex, label: "MySQL" },
	{ icon: SiPostgresql, hex: SiPostgresqlHex, label: "PostgreSQL" },
	{ icon: SiMongodb, hex: SiMongodbHex, label: "MongoDB" },
	{ icon: SiRedis, hex: SiRedisHex, label: "Redis" },
	{ icon: SiPrisma, hex: SiPrismaHex, label: "Prisma" },
	{ icon: SiDocker, hex: SiDockerHex, label: "Docker" },
	{ icon: SiFigma, hex: SiFigmaHex, label: "Figma" },
	{ icon: SiWebpack, hex: SiWebpackHex, label: "Webpack" },
	{ icon: SiChromewebstore, hex: SiChromewebstoreHex, label: "Chrome Extensions" },
	{ icon: SiFfmpeg, hex: SiFfmpegHex, label: "FFmpeg" },
	{ icon: SiRenpy, hex: SiRenpyHex, label: "Ren'Py" },
];

// margin-right per item instead of flex gap so xPercent:-50 lands exactly at set boundary
function IconItem({ icon: Icon, label }: IconEntry) {
	return (
		<span
			title={label}
			className="mr-14 shrink-0 inline-flex items-center gap-2 [&_svg]:size-8 grayscale opacity-60 hover:opacity-100 hover:grayscale-0 transition-all duration-200"
		>
			<Icon title="" color="ffffff" />
			<span className="text-sm font-mono text-bone-white/60">{label}</span>
		</span>
	);
}
export function TechRow1() {
	return (
		<>
			{row1Items.map((item) => (
				<IconItem key={item.label} {...item} />
			))}
		</>
	);
}

export function TechRow2() {
	return (
		<>
			{row2Items.map((item) => (
				<IconItem key={item.label} {...item} />
			))}
		</>
	);
}

export default function Techstacks() {
	return (
		<div className="flex flex-col gap-8">
			<div className="flex items-center"><TechRow1 /></div>
			<div className="flex items-center"><TechRow2 /></div>
		</div>
	);
}
