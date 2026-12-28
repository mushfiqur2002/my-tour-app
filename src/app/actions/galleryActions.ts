"use server";

import { ID, Query } from "node-appwrite";
import { revalidatePath } from "next/cache";
import { createAdminClient } from "@//lib/appwrite";
import { getSession } from "@//lib/auth";

export type GalleryDoc = {
    $id: string;
    authorId: string;
    imageBucket: string[];
};

function getGalleryConfig() {
    const databaseId =
        process.env.APPWRITE_DATABASE_ID ||
        process.env.NEXT_PUBLIC_APPWRITE_DATABASE_ID;
    const collectionId =
        process.env.APPWRITE_GALLERY_COLLECTION_ID ||
        process.env.NEXT_PUBLIC_APPWRITE_IMAGES_COLLECTION_ID ||
        "gallery";

    if (!databaseId) {
        throw new Error("Missing Appwrite database ID.");
    }

    return { databaseId, collectionId };
}

async function getCurrentAuthorId(): Promise<string | null> {
    const session = await getSession();
    const s = session as { authorId?: string; userId?: string; $id?: string } | null;
    return s?.authorId ?? s?.userId ?? s?.$id ?? null;
}

export async function getMyGallery() {
    const authorId = await getCurrentAuthorId();
    if (!authorId) {
        return { ok: false as const, error: "Please sign in.", gallery: null };
    }

    try {
        const { databaseId, collectionId } = getGalleryConfig();
        const { databases } = await createAdminClient();

        const res = await databases.listDocuments(databaseId, collectionId, [
            Query.equal("authorId", authorId),
            Query.limit(1),
        ]);

        const doc = res.documents[0] as unknown as
            | { $id: string; authorId?: string; imageBucket?: unknown }
            | undefined;

        if (!doc) {
            return { ok: true as const, gallery: null };
        }

        const gallery: GalleryDoc = {
            $id: String(doc.$id),
            authorId: String(doc.authorId ?? authorId),
            imageBucket: Array.isArray(doc.imageBucket)
                ? doc.imageBucket.map((u) => String(u))
                : [],
        };

        return { ok: true as const, gallery };
    } catch (err) {
        return {
            ok: false as const,
            error: err instanceof Error ? err.message : "Failed to load gallery.",
            gallery: null,
        };
    }
}

export async function addImagesToGallery(newUrls: string[]) {
    const authorId = await getCurrentAuthorId();
    if (!authorId) {
        return { ok: false as const, error: "Please sign in." };
    }

    const cleaned = newUrls.map((u) => u.trim()).filter(Boolean);
    if (cleaned.length === 0) {
        return { ok: false as const, error: "No image URLs to save." };
    }

    try {
        const { databaseId, collectionId } = getGalleryConfig();
        const { databases } = await createAdminClient();

        const existing = await databases.listDocuments(databaseId, collectionId, [
            Query.equal("authorId", authorId),
            Query.limit(1),
        ]);

        const currentDoc = existing.documents[0] as unknown as
            | { $id: string; imageBucket?: unknown }
            | undefined;

        if (currentDoc) {
            const currentBucket = Array.isArray(currentDoc.imageBucket)
                ? currentDoc.imageBucket.map((u) => String(u))
                : [];
            const merged = Array.from(new Set([...currentBucket, ...cleaned]));

            await databases.updateDocument(databaseId, collectionId, currentDoc.$id, {
                imageBucket: merged,
            });
        } else {
            await databases.createDocument(databaseId, collectionId, ID.unique(), {
                authorId,
                imageBucket: cleaned,
            });
        }

        revalidatePath("/gallery");
        return { ok: true as const };
    } catch (err) {
        return {
            ok: false as const,
            error: err instanceof Error ? err.message : "Failed to save images.",
        };
    }
}

export async function removeImageFromGallery(imageUrl: string) {
    const authorId = await getCurrentAuthorId();
    if (!authorId) {
        return { ok: false as const, error: "Please sign in." };
    }

    try {
        const { databaseId, collectionId } = getGalleryConfig();
        const { databases } = await createAdminClient();

        const existing = await databases.listDocuments(databaseId, collectionId, [
            Query.equal("authorId", authorId),
            Query.limit(1),
        ]);

        const currentDoc = existing.documents[0] as unknown as
            | { $id: string; imageBucket?: unknown }
            | undefined;

        if (!currentDoc) return { ok: true as const };

        const currentBucket = Array.isArray(currentDoc.imageBucket)
            ? currentDoc.imageBucket.map((u) => String(u))
            : [];
        const nextBucket = currentBucket.filter((u) => u !== imageUrl);

        await databases.updateDocument(databaseId, collectionId, currentDoc.$id, {
            imageBucket: nextBucket,
        });

        revalidatePath("/gallery");
        return { ok: true as const };
    } catch (err) {
        return {
            ok: false as const,
            error: err instanceof Error ? err.message : "Failed to remove image.",
        };
    }
}