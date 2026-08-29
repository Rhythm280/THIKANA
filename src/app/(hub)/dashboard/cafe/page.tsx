import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "Café Dashboard — THIKANA",
};

export default function CafeDashboardPage() {
    return (
        <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
            <h1 className="font-serif text-3xl text-[#3E2723]">Café Dashboard</h1>
            <p className="mt-4 text-[#3E2723]/75">Your Cafe dashboard is coming next.</p>
        </div>
    );
}
