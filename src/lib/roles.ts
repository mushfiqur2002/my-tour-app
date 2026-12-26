// src/lib/roles.ts
export const ROLES = ["user", "agency", "driver", "hotelier"] as const;
export type Role = (typeof ROLES)[number];

export const ROLE_HOME: Record<Role, string> = {
    user: "/",
    agency: "/agency/dashboard",
    driver: "/driver/dashboard",
    hotelier: "/hotelier/dashboard",
};