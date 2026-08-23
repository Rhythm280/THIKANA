import { promiseService } from "@/src/lib/services";
import { PromiseBoardClient } from "@/src/features/promise-board/components/PromiseBoardClient";

async function getPromisePins() {
    return promiseService.getAllPins();
}

export default async function PromisePage() {
    const initialPins = await getPromisePins();
    return <PromiseBoardClient initialPins={initialPins} />;
}