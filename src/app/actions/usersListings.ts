"use server";

import { Client, Query, Users } from "node-appwrite";
import { createAdminClient } from "@//lib/appwrite";

export async function getAllAuthUsers() {
    const client = new Client()
        .setEndpoint(process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT!)
        .setProject(process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID!)
        .setKey(process.env.APPWRITE_API_KEY!); // requires users.read scope

    const users = new Users(client);
    const res = await users.list({
        queries: [Query.limit(100)], // paginate with Query.offset() if > 100
    });

    return res.users.map((u) => ({
        id: u.$id,
        name: u.name,
        email: u.email,
    }));
}


export async function getUserMapByIds(authorIds: string[]) {
    const uniqueIds = [...new Set(authorIds.filter(Boolean))];
    if (uniqueIds.length === 0) return new Map<string, { name: string; email?: string }>();

    const databaseId =
        process.env.APPWRITE_DATABASE_ID || process.env.NEXT_PUBLIC_APPWRITE_DATABASE_ID!;
    const usersCollectionId =
        process.env.APPWRITE_USERS_COLLECTION_ID ||
        process.env.NEXT_PUBLIC_APPWRITE_USERS_COLLECTION_ID!;

    const { databases } = await createAdminClient();

    // Adjust "authorId" if your table uses "$id" or "userId"
    const res = await databases.listDocuments(databaseId, usersCollectionId, [
        Query.equal("authorId", uniqueIds),
        Query.limit(100),
    ]);

    const map = new Map<string, { name: string; email?: string }>();
    for (const doc of res.documents) {
        map.set(String(doc.authorId ?? doc.$id), {
            name: String(doc.name ?? "Driver"),
            email: typeof doc.email === "string" ? doc.email : undefined,
        });
    }

    return map;
}

export async function getUserByAuthorId(authorId: string) {
    if (!authorId) return null;

    const databaseId = process.env.NEXT_PUBLIC_APPWRITE_DATABASE_ID!;
    const usersCollectionId = process.env.NEXT_PUBLIC_APPWRITE_USER_COLLECTION_ID!;

    const { databases } = await createAdminClient();
    const res = await databases.listDocuments(databaseId, usersCollectionId, [
        Query.equal("authorId", authorId),
        Query.limit(1),
    ]);

    const doc = res.documents[0];
    if (!doc) return null;

    return {
        authorId: String(doc.authorId ?? doc.$id),
        name: String(doc.name ?? ""),
        email: String(doc.email ?? ""),
    }
}