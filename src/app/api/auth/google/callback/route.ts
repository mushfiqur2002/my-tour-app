// src/app/api/auth/google/callback/route.ts
import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createAdminClient, createSessionClient, SESSION_COOKIE } from "@//lib/appwrite";
import { upsertUserProfile } from "@//lib/user-profile";
import { ROLE_HOME, type Role } from "@//lib/roles";

function isRole(value: unknown): value is Role {
    return typeof value === "string" && Object.prototype.hasOwnProperty.call(ROLE_HOME, value);
}

export async function GET(req: NextRequest) {
    const url = new URL(req.url);
    const origin = url.origin;
    const userId = url.searchParams.get("userId");
    const secret = url.searchParams.get("secret");

    if (!userId || !secret) {
        return NextResponse.redirect(`${origin}/signin?error=missing_oauth_token`);
    }

    const cookieStore = await cookies();
    const rawRole = cookieStore.get("oauth_role")?.value;
    const fallbackRole: Role = isRole(rawRole) ? rawRole : "user";

    try {
        const { account } = createAdminClient();
        const session = await account.createSession(userId, secret);

        cookieStore.set(SESSION_COOKIE, session.secret, {
            httpOnly: true,
            sameSite: "lax",
            path: "/",
            secure: process.env.NODE_ENV === "production",
            maxAge: 60 * 60 * 24 * 30,
        });
        cookieStore.delete("oauth_role");

        const sessionClient = await createSessionClient();
        const authUser = await sessionClient.account.get();

        const profile = await upsertUserProfile({
            authorId: authUser.$id,
            email: authUser.email,
            name: authUser.name,
            provider: "google",
            role: fallbackRole,
        });

        const role = isRole(profile.role) ? profile.role : "user";
        return NextResponse.redirect(`${origin}${ROLE_HOME[role]}`);
    } catch {
        return NextResponse.redirect(`${origin}/signin?error=oauth_session_failed`);
    }
}