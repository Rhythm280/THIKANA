/** Canonical account category from profiles.account_type. Café does not grant privileged host capabilities by itself. */
export type AccountRole = "wanderer" | "cafe";

export interface AuthRoleConfig {
    label: string;
    description: string;
    loginEyebrow: string;
    loginHeading: string;
    loginSupport: string;
    registerEyebrow: string;
    registerHeading: string;
    registerSupport: string;
    submitLoginLabel: string;
    submitRegisterLabel: string;
    loginDescription?: string;
}
