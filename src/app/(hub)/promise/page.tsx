import { promiseService } from "@/src/lib/services";
import { PromiseBoardClient } from "@/src/features/promise-board/components/PromiseBoardClient";
import { resolveQaPins } from "@/src/features/promise-board/utils/qaDenseBoardPins";

async function getPromisePins() {
    return promiseService.getAllPins();
}

export default async function PromisePage({
    searchParams,
}: {
    searchParams: Promise<{ qa?: string }>;
}) {
    const params = await searchParams;
    const initialPins = await getPromisePins();
    const pins = resolveQaPins(initialPins, params.qa);
    return <PromiseBoardClient initialPins={pins} />;
}