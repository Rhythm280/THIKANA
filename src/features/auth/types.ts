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
