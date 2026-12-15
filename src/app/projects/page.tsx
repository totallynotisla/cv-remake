import { Data } from "../data";
import splitArray from "@/lib/splitarray";
import Project from "@/components/master/Project";
import SectionHeading from "@/components/design/SectionHeading";

export default function Projects() {
    const [data1, data2] = splitArray(Data, 2);

    return (
        <main>
            <section id="projects" className="pb-5 pt-6 bg-bone-white">
                <div className="px-5 md:px-1 w-full flex flex-col">
                    <div data-reveal="">
                        <SectionHeading as="h2" size="lg">
                            ALL PROJECTS
                        </SectionHeading>
                    </div>

                    <div className="flex phone:flex-col gap-12 w-full mt-6">
                        <div className="flex flex-col items-end gap-12 w-1/2 phone:w-full">
                            {data1.map((project, index) => (
                                <Project key={index} data={project} />
                            ))}
                        </div>
                        <div className="flex flex-col mt-12 items-start gap-12 w-1/2 phone:w-full phone:mt-0">
                            {data2.map((project, index) => (
                                <Project key={index} data={project} />
                            ))}
                        </div>
                    </div>
                </div>
            </section>
        </main>
    );
}
