"use server";

import { ID, Permission, Role } from "node-appwrite";
import { InputFile } from "node-appwrite/file";
import { createAdminClient } from "@//lib/appwrite";
import { getSession } from "@//lib/auth";

export type UploadScope = "hotel" | "vehicle" | "gallery" | "avatar";

const MAX_BYTES = 5 * 1024 * 1024; // 5 MB
const ALLOWED_TYPES = new Set([
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/avif",
]);

function getMediaConfig() {
    return {
        bucketId:
            process.env.NEXT_PUBLIC_APPWRITE_BUCKET_ID,
        endpoint:
            process.env.APPWRITE_ENDPOINT || process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT,
        projectId:
            process.env.APPWRITE_PROJECT_ID || process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID,
    };
}

export async function uploadMedia(formData: FormData) {
    const session = await getSession();
    const userId =
        (session as { authorId?: string; userId?: string } | null)?.authorId ??
        (session as { authorId?: string; userId?: string } | null)?.userId;

    if (!userId) {
        return { ok: false as const, error: "Please sign in to upload an image." };
    }

    const rawScope = String(formData.get("scope") ?? "gallery");
    const scope: UploadScope =
        rawScope === "hotel" ||
            rawScope === "vehicle" ||
            rawScope === "avatar" ||
            rawScope === "gallery"
            ? rawScope
            : "gallery";

    const entry = formData.get("file");
    if (!(entry instanceof File)) {
        return { ok: false as const, error: "No file provided." };
    }

    if (!ALLOWED_TYPES.has(entry.type)) {
        return { ok: false as const, error: "Only JPG, PNG, WebP, or AVIF allowed." };
    }

    if (entry.size > MAX_BYTES) {
        return { ok: false as const, error: "Image must be 5 MB or smaller." };
    }

    const { bucketId, endpoint, projectId } = getMediaConfig();
    if (!bucketId || !endpoint || !projectId) {
        return { ok: false as const, error: "Missing Appwrite Storage env vars." };
    }

    try {
        const { storage } = await createAdminClient();
        const arrayBuffer = await entry.arrayBuffer();
        const safeName = (entry.name || "image.jpg").replace(/[^a-zA-Z0-9._-]/g, "_");
        const inputFile = InputFile.fromBuffer(
            Buffer.from(arrayBuffer),
            `${scope}-${safeName}`
        );

        const created = await storage.createFile(bucketId, ID.unique(), inputFile, [
            Permission.read(Role.any()),
            Permission.delete(Role.user(userId)),
        ]);

        const baseEndpoint = endpoint.replace(/\/+$/, "");
        const viewUrl = `${baseEndpoint}/storage/buckets/${bucketId}/files/${created.$id}/view?project=${projectId}`;

        return {
            ok: true as const,
            scope,
            bucketId,
            fileId: created.$id,
            url: viewUrl,
        };
    } catch (err) {
        return {
            ok: false as const,
            error: err instanceof Error ? err.message : "Failed to upload image.",
        };
    }
}

export async function deleteMedia(fileId: string) {
    const session = await getSession();
    const userId =
        (session as { authorId?: string; userId?: string } | null)?.authorId ??
        (session as { authorId?: string; userId?: string } | null)?.userId;

    if (!userId) {
        return { ok: false as const, error: "Not authenticated." };
    }

    const { bucketId } = getMediaConfig();
    if (!bucketId) {
        return { ok: false as const, error: "Missing Appwrite bucket ID." };
    }

    try {
        const { storage } = await createAdminClient();
        await storage.deleteFile(bucketId, fileId);
        return { ok: true as const };
    } catch (err) {
        return {
            ok: false as const,
            error: err instanceof Error ? err.message : "Failed to delete image.",
        };
    }
}