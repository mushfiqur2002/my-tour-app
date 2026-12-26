// src/lib/user-profile.ts
import { createAdminClient } from "./appwrite";
import type { Role } from "./roles";

const DB_ID = process.env.NEXT_PUBLIC_APPWRITE_DATABASE_ID!;
const USERS_TABLE_ID = process.env.NEXT_PUBLIC_APPWRITE_USER_COLLECTION_ID!;

type UpsertUserInput = {
    authorId: string;
    email: string;
    name: string;
    provider: "email" | "google";
    role?: Role;
};

/**
 * Ensures a row exists in the `users` table keyed by Appwrite Auth $id.
 * Safe to call on email/password signup AND Google OAuth callback.
 */
export async function upsertUserProfile({
    authorId,
    email,
    name,
    provider,
    role = "user",
}: UpsertUserInput) {
    const { databases } = createAdminClient();

    try {
        // Already exists -> keep their role, refresh profile fields if needed
        const existing = await databases.getDocument(DB_ID, USERS_TABLE_ID, authorId);
        return existing;
    } catch {
        // Does not exist yet -> create row with authUserId as document ID
        return databases.createDocument(DB_ID, USERS_TABLE_ID, authorId, {
            authorId: authorId,
            email,
            name: name || email.split("@")[0],
            role,
            provider
        });
    }
}