import ProjectDetailContents from "@/components/contents/ProjectDetailContents";

export default function ProjectDetail({ params }: { params: { detail: string } }) {
  return <ProjectDetailContents slug={params.detail} />;
}
