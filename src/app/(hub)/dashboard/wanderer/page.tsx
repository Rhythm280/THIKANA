import type { Metadata } from "next";
import { WandererDashboard } from "@/src/features/dashboard/components/WandererDashboard";

export const metadata: Metadata = {
    title: "Wanderer Dashboard — THIKANA",
    description: "Your personal THIKANA wanderer home base.",
};

export default function WandererDashboardPage() {
    return <WandererDashboard />;
}
