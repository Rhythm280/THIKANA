import { Compass } from "lucide-react";
import { cn } from "@/src/lib/utils";

export interface EmptyStateProps {
    title: string;
    description?: string;
    action?: React.ReactNode;
    className?: string;
}

export function EmptyState({ title, description, action, className }: EmptyStateProps) {
    return (
        <div className={cn("rounded-[1.5rem] border border-[#2C3E2D]/10 bg-white/70 p-8 text-center shadow-sm backdrop-blur-md", className)}>
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#F4F1EA] text-[#2C3E2D]">
                <Compass size={20} />
            </div>
            <h3 className="mt-4 text-lg font-semibold text-[#1A261B]">{title}</h3>
            {description ? <p className="mx-auto mt-2 max-w-md text-sm leading-7 text-[#1A261B]/70">{description}</p> : null}
            {action ? <div className="mt-5 flex justify-center">{action}</div> : null}
        </div>
    );
}
