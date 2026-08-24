import type { ProjectType } from "@/app/data";

import Project from "@/components/master/Project";
import SectionHeading from "@/components/design/SectionHeading";

type Props = {
	columns: ProjectType[][];
};

export default function OtherWorkBlock({ columns }: Props) {
	return (
		<section className="bg-bone-white pb-20">
			<div className="container flex flex-col gap-12">
				<div data-reveal>
					<SectionHeading as="h2" size="sm">
						OTHER WORK
					</SectionHeading>
				</div>
				<div className="grid grid-cols-1 md:grid-cols-2 gap-12" data-reveal>
					{columns.map((column, index) => (
						<div key={index} className="flex flex-col gap-12">
							{column.map((project) => (
								<Project key={project.detailHref} data={project} />
							))}
						</div>
					))}
				</div>
			</div>
		</section>
	);
}