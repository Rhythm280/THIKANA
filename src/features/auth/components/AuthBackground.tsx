"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Coffee, Compass, MapPin } from "lucide-react";
import styles from "@/src/features/auth/styles/Auth.module.css";

type AuthVariant = "login" | "register" | "recovery";

const BACKGROUNDS: Record<AuthVariant, { image: string; alt: string }> = {
    login: {
        image: "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1920&q=80",
        alt: "Mountain road at golden hour",
    },
    register: {
        image: "https://images.unsplash.com/photo-1442512595331-e89e73853f31?auto=format&fit=crop&w=1920&q=80",
        alt: "Warm café interior with travelers",
    },
    recovery: {
        image: "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1920&q=80",
        alt: "Mountain road at golden hour",
    },
};

interface AuthBackgroundProps {
    variant: AuthVariant;
}

export function AuthBackground({ variant }: AuthBackgroundProps) {
    const reduceMotion = useReducedMotion();
    const { image, alt } = BACKGROUNDS[variant];

    return (
        <div className={styles.background} aria-hidden="true">
            <div
                className={styles.backgroundImage}
                style={{ backgroundImage: `url("${image}")` }}
                role="img"
                aria-label={alt}
            />
            <div className={styles.backgroundOverlay} />
            <div className={styles.backgroundGlow} />

            <div className={styles.floatingScene}>
                <motion.div
                    className={`${styles.floatCard} ${styles.floatCardOne}`}
                    animate={reduceMotion ? undefined : { y: [0, -14, 0], rotate: [0, 4, 0] }}
                    transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
                >
                    <Compass size={22} strokeWidth={1.5} className={styles.floatIcon} />
                </motion.div>

                <motion.div
                    className={`${styles.floatCard} ${styles.floatCardTwo}`}
                    animate={reduceMotion ? undefined : { y: [0, 12, 0], rotate: [0, -5, 0] }}
                    transition={{ duration: 11, repeat: Infinity, ease: "easeInOut", delay: 0.6 }}
                >
                    <MapPin size={20} strokeWidth={1.5} className={styles.floatIcon} />
                </motion.div>

                <motion.div
                    className={`${styles.floatCard} ${styles.floatCardThree}`}
                    animate={reduceMotion ? undefined : { y: [0, -10, 0], rotate: [0, 6, 0] }}
                    transition={{ duration: 10, repeat: Infinity, ease: "easeInOut", delay: 1.2 }}
                >
                    <Coffee size={20} strokeWidth={1.5} className={styles.floatIcon} />
                </motion.div>

                <motion.div
                    className={styles.orbitRing}
                    animate={reduceMotion ? undefined : { rotate: 360 }}
                    transition={{ duration: 48, repeat: Infinity, ease: "linear" }}
                />
            </div>
        </div>
    );
}
