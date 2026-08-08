import { cn } from "@/src/lib/utils";

export interface SectionHeaderProps {
    title: string;
    description?: string;
    action?: React.ReactNode;
    align?: "left" | "center";
    className?: string;
}

export function SectionHeader({ title, description, action, align = "left", className }: SectionHeaderProps) {
    const alignmentClass = align === "center" ? "items-center text-center" : "items-start text-left";

    return (
        <div className={cn("flex flex-col gap-3", alignmentClass, className)}>
            <div className="flex flex-wrap items-center gap-3">
                <h2 className="text-2xl font-semibold tracking-tight text-[#1A261B]">{title}</h2>
                {action ? <div>{action}</div> : null}
            </div>
            {description ? <p className="max-w-2xl text-sm leading-7 text-[#1A261B]/70">{description}</p> : null}
        </div>
    );
}
