import { TooltipProvider, Tooltip, TooltipTrigger, TooltipContent } from "@radix-ui/react-tooltip";
import React, { ReactNode } from "react";
import { Card } from "../ui/card";
import { cn } from "@/lib/utils";

type Props = {
    title: string;
    className?: string;
    children: ReactNode;
};

function TechItem({ children, title, className }: Props) {
    return (
        <TooltipProvider>
            <Tooltip>
                <TooltipTrigger asChild>
                    <span className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.086em] text-obsidian">
                        <span className="[&_svg]:grayscale [&_svg]:size-4">{children}</span>
                        {title}
                    </span>
                </TooltipTrigger>
                <TooltipContent>
                    <Card className={cn("px-2 py-1 rounded-ui transition", className)}>{title}</Card>
                </TooltipContent>
            </Tooltip>
        </TooltipProvider>
    );
}

export default TechItem;
