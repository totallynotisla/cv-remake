import type { Metadata } from "next";
import ProjectsContents from "@/components/contents/projects";

export const metadata: Metadata = {
	title: "Projects - Adi",
	description: "An index of projects designed, built and shipped by Adi (totallynotisla).",
};

export default function Projects() {
	return <ProjectsContents />;
}
