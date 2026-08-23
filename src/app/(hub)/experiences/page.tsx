import { experienceService } from "@/src/lib/services";
import { ChronicleFeed } from "./ChronicleFeed";

async function getChronicles() {
    return experienceService.getAllExperiences();
}

export default async function ExperiencesPage() {
    const chronicles = await getChronicles();
    return (
        <div className="space-y-8">
            <div className="relative overflow-hidden rounded-[2rem] border border-[#3E2723]/[0.08] bg-white/60 p-6 shadow-[0_24px_70px_rgba(30,20,10,0.06)] backdrop-blur-md sm:p-8">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                    <div>
                        <p className="mb-3 font-mono text-xs uppercase tracking-[0.35em] text-[#C85A32]">Chronicles</p>
                        <h1 className="font-serif text-3xl font-semibold tracking-tight text-[#2E241B] sm:text-4xl">
                            A magazine of roads, pauses, and the stories travelers keep.
                        </h1>
                    </div>
                    <div className="rounded-full border border-[#3E2723]/[0.08] bg-[#F4F1EA] px-4 py-2 text-sm text-[#3E2723]">
                        {chronicles.length} featured journals
                    </div>
                </div>
            </div>

            <ChronicleFeed chronicles={chronicles} />
        </div>
    );
}