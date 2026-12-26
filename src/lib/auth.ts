// src/lib/auth.ts
import { cookies } from "next/headers";
import { createSessionClient, SESSION_COOKIE } from "./appwrite";
import type { Role } from "./roles";

export type SessionUser = {
    authorId: string;
    name: string;
    email: string;
    role: Role;
};

export async function getSession(): Promise<SessionUser | null> {
    try {
        const { account } = await createSessionClient();
        const user = await account.get();

        // Option A: Read role from Appwrite User Labels (recommended)
        // Assign labels like "agency", "driver", or "hotelier" in Appwrite Console / server SDK
        const role: Role = user.labels.includes("agency")
            ? "agency"
            : user.labels.includes("driver")
                ? "driver"
                : user.labels.includes("hotelier")
                    ? "hotelier"
                    : "user";

        // Option B: Or read from user preferences if you save it there:
        // const role = (user.prefs?.role as Role) ?? "user";

        return {
            authorId: user.$id,
            name: user.name,
            email: user.email,
            role,
        };
    } catch {
        return null; // Not logged in or invalid/expired session
    }
}

export async function clearSessionCookie(): Promise<void> {
    try {
        const { account } = await createSessionClient();
        await account.deleteSession("current");
    } catch {
        // Ignore if already logged out
    }
    const cookieStore = await cookies();
    cookieStore.delete(SESSION_COOKIE);
}