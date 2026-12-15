import { Archivo_Black, Be_Vietnam_Pro, IBM_Plex_Mono, Inter } from "next/font/google";
import type { Metadata } from "next";
import "./globals.css";
import "@splidejs/splide/dist/css/splide.min.css";
import "@splidejs/splide/dist/css/themes/splide-default.min.css";
import TopBar from "@/components/layout/TopBar";
import FloatingCTA from "@/components/layout/FloatingCTA";
import CornerTab from "@/components/layout/CornerTab";
import SmoothScroll from "@/components/layout/SmoothScroll";
import Reveal from "@/components/layout/Reveal";
import Cursor from "@/components/layout/Cursor";
import Loader from "@/components/layout/Loader";
import SiteFooter from "@/components/layout/SiteFooter";
import { Toaster } from "@/components/ui/toaster";

export const metadata: Metadata = {
	title: "My Portfolio - Adi",
	metadataBase: new URL(`https://www.totallynotisla.my.id`),
	description: "Welcome to Adi's portfolio. Explore my projects, skills, and experience.",
	keywords: ["Adi", "totallynotisla", "portfolio", "developer", "projects", "skills", "experience"],
	authors: [{ name: "totallynotisla", url: "https://github.com/totallynotisla" }],
	robots: "index, follow",
	alternates: {
		canonical: "./",
	},
	openGraph: {
		emails: "wkomangadi44@gmail.com",
		title: "totallynotisla",
		type: "website",
		siteName: "TotallyNotIsla",
		description: "Welcome to Adi's portfolio. Explore my projects, skills, and experience.",
		url: "https://www.totallynotisla.my.id/",
		images: [
			{
				url: "https://www.totallynotisla.my.id/assets/og-cv.png",
				width: 128,
				height: 133,
				alt: "Logo light",
			},
			{
				url: "https://www.totallynotisla.my.id/assets/og-cv-dark.png",
				width: 128,
				height: 133,
				alt: "Logo dark",
			},
		],
	},
	twitter: {
		card: "summary_large_image",
		title: "totallynotisla",
		description: "Welcome to Adi's portfolio. Explore my projects, skills, and experience.",
		site: "@TotallyNotIsla",
		creator: "@totallynotisla",
		images: [
			{
				url: "https://www.totallynotisla.my.id/assets/og-cv.png",
				width: 128,
				height: 133,
				alt: "Logo light",
			},
			{
				url: "https://www.totallynotisla.my.id/assets/og-cv-dark.png",
				width: 128,
				height: 133,
				alt: "Logo dark",
			},
		],
	},
	icons: ["/assets/logo-cv.svg"],
};

const display = Archivo_Black({
	weight: "400",
	subsets: ["latin"],
	variable: "--font-display",
});

const mono = IBM_Plex_Mono({
	weight: ["500", "600"],
	subsets: ["latin"],
	variable: "--font-mono",
});

const sans = Be_Vietnam_Pro({
	weight: "400",
	subsets: ["latin"],
	variable: "--font-sans",
});

const button = Inter({
	weight: "500",
	subsets: ["latin"],
	variable: "--font-button",
});

export default function RootLayout({
	children,
}: Readonly<{
	children: React.ReactNode;
}>) {
	return (
		<html lang="en">
			<body className={`${display.variable} ${mono.variable} ${sans.variable} ${button.variable} antialiased min-h-dvh flex flex-col`}>
				<Loader />
				<SmoothScroll>
					<Toaster />
					<TopBar />
					<FloatingCTA />
					<CornerTab />
					<Reveal />
					<Cursor />
					{children}
					<SiteFooter />
				</SmoothScroll>
			</body>
		</html>
	);
}
