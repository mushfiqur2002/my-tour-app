// src/app/actions/auth.ts
"use server";

import crypto from "node:crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { OAuthProvider } from "node-appwrite";
import { createAdminClient, createSessionClient, ID, SESSION_COOKIE } from "@//lib/appwrite";
import { upsertUserProfile } from "@//lib/user-profile";
import { ROLE_HOME, type Role } from "@//lib/roles";

const COOKIE_OPTIONS = {
    httpOnly: true,
    sameSite: "lax" as const,
    path: "/",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24 * 30,
};

interface FormData {
    name: string | null;
    email: string | null;
    password: string | null;
    role: string | null;
}

export interface SignInFormData {
    email: string | null;
    password: string | null;
}

export async function signUpWithEmail(formData: FormData) {
    const name = formData.name || null;
    const email = formData.email || null;
    const password = formData.password || null;
    const rawRole = formData.role || null;
    const role: Role =
        typeof rawRole === "string" && Object.prototype.hasOwnProperty.call(ROLE_HOME, rawRole)
            ? (rawRole as Role)
            : "user";

    const { account } = createAdminClient();

    // 1. Create Appwrite Auth user
    const authUser = await account.create(ID.unique(), email as string, password as string, name as string);

    // 2. Create session & store HttpOnly cookie
    const session = await account.createEmailPasswordSession(email as string, password as string);
    const cookieStore = await cookies();
    cookieStore.set(SESSION_COOKIE, session.secret, COOKIE_OPTIONS);

    // 3. Store in `users` table
    await upsertUserProfile({
        authorId: authUser.$id,
        email: authUser.email,
        name: authUser.name || "",
        provider: "email",
        role,
    });

    redirect(ROLE_HOME[role]);
}

export async function signInWithEmail(formData: SignInFormData) {
    const email = formData.email || null;
    const password = formData.password || null;

    const { account } = createAdminClient();
    const session = await account.createEmailPasswordSession(email as string, password as string);

    const cookieStore = await cookies();
    cookieStore.set(SESSION_COOKIE, session.secret, COOKIE_OPTIONS);

    // Fetch user + ensure `users` row exists (e.g., if created in console)
    const sessionClient = await createSessionClient();
    const authUser = await sessionClient.account.get();

    const profile = await upsertUserProfile({
        authorId: authUser.$id,
        email: authUser.email,
        name: authUser.name,
        provider: "email",
        role: "user",
    });

    const role: Role = Object.prototype.hasOwnProperty.call(ROLE_HOME, profile.role)
        ? (profile.role as Role)
        : "user";
    redirect(ROLE_HOME[role]);
}

export async function startGoogleAuth(role: Role = "user") {
    const { account } = createAdminClient();
    const origin = (await headers()).get("origin") || process.env.NEXT_PUBLIC_APP_URL!;

    const state = crypto.randomBytes(24).toString("hex");
    const cookieStore = await cookies();
    cookieStore.set("oauth_state", state, {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 10,
    });
    cookieStore.set("oauth_role", role, {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 10,
    });

    // Token-based OAuth flow lets Next.js exchange { userId, secret } into an HttpOnly cookie
    const redirectUrl = await account.createOAuth2Token(
        OAuthProvider.Google,
        `${origin}/api/auth/google/callback`,
    );

    redirect(redirectUrl.toString());
}

export async function logoutAction() {
    const cookieStore = await cookies();
    try {
        const { account } = await createSessionClient();
        await account.deleteSession("current");
    } catch {
        // Ignore if already expired
    }
    cookieStore.delete(SESSION_COOKIE);
    redirect("/");
}