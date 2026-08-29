import type { AuthRoleConfig } from "@/src/features/auth/types";

export const AUTH_ROLES = ["wanderer", "cafe"] as const;

export const ROLE_CONFIG: Record<"wanderer" | "cafe", AuthRoleConfig> = {
    wanderer: {
        label: "Wanderer",
        description: "For travelers, explorers and storytellers.",
        loginEyebrow: "Sign in",
        loginHeading: "Welcome back",
        loginSupport: "Your next crossing begins where the last one ended.",
        registerEyebrow: "Join THIKANA",
        registerHeading: "Begin your journey",
        registerSupport: "Document the road, leave notes for those who follow, and cross paths with kindred souls.",
        submitLoginLabel: "Continue as Wanderer",
        submitRegisterLabel: "Create wanderer account",
    },
    cafe: {
        label: "Café",
        description: "For spaces that bring travelers together.",
        loginDescription: "For cafés hosting the THIKANA community.",
        loginEyebrow: "Host sign in",
        loginHeading: "Welcome back",
        loginSupport: "Open your doors to the community that gathers between journeys.",
        registerEyebrow: "Host with THIKANA",
        registerHeading: "Register your café",
        registerSupport: "Become a place where paths cross — a warm stop on someone else's map.",
        submitLoginLabel: "Continue as Café",
        submitRegisterLabel: "Create café account",
    },
};
