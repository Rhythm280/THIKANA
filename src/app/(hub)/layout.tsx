import { SiteShell } from "@/src/components/site-shell";

export default function HubLayout({ children }: { children: React.ReactNode }) {
    return <SiteShell>{children}</SiteShell>;
}
