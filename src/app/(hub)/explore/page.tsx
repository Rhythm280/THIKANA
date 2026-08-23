import { exploreService } from "@/src/lib/services";
import { ExploreClient } from "./ExploreClient";

async function getExploreData() {
    const [travelers, cafeRoom, initialMessages] = await Promise.all([
        exploreService.getNearbyTravelers(),
        exploreService.getCafeRoom(),
        exploreService.getInitialMessages(),
    ]);
    return { travelers, cafeRoom, initialMessages };
}

export default async function ExplorePage() {
    const { travelers, cafeRoom, initialMessages } = await getExploreData();
    return <ExploreClient initialTravelers={travelers} initialCafeRoom={cafeRoom} initialMessages={initialMessages} />;
}