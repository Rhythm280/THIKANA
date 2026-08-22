import { Radio, Users } from "lucide-react";
import styles from "./CafeHeader.module.css";

interface CafeHeaderProps {
    cafeName: string;
    location: string;
    travelerCount: number;
    activeRoom: string;
}

export function CafeHeader({ cafeName, location, travelerCount, activeRoom }: CafeHeaderProps) {
    return (
        <div className={styles.header}>
            <div className={styles.topRow}>
                <div>
                    <p className={styles.eyebrow}>Local Digital Cafe</p>
                    <h2 className={styles.title}>{cafeName}</h2>
                    <p className={styles.location}>{location}</p>
                </div>
                <div className={styles.activeRoomBadge}>
                    <Radio size={12} />
                    {activeRoom}
                </div>
            </div>

            <div className={styles.travelerInfo}>
                <Users size={12} className={styles.icon} aria-hidden="true" />
                <span className={styles.travelerCount}>{travelerCount} travelers nearby</span>
            </div>
        </div>
    );
}