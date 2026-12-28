"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Client, ID, Storage } from "appwrite";
import { addImagesToGallery } from "@//app/actions/galleryActions";

function getStorageClient() {
    const endpoint = process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT!;
    const projectId = process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID!;
    const bucketId =
        process.env.NEXT_PUBLIC_APPWRITE_GALLERY_BUCKET_ID ||
        process.env.NEXT_PUBLIC_APPWRITE_STORAGE_BUCKET_ID!;

    const client = new Client().setEndpoint(endpoint).setProject(projectId);
    const storage = new Storage(client);

    return { endpoint, projectId, bucketId, storage };
}

export default function GalleryUploader() {
    const router = useRouter();
    const [isPending, startTransition] = useTransition();
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    async function handleFilesChange(e: React.ChangeEvent<HTMLInputElement>) {
        const files = Array.from(e.target.files ?? []);
        if (files.length === 0) return;

        setError(null);
        setUploading(true);

        try {
            const { endpoint, projectId, bucketId, storage } = getStorageClient();
            const uploadedUrls: string[] = [];

            for (const file of files) {
                const created = await storage.createFile(bucketId, ID.unique(), file);
                const viewUrl = `${endpoint}/storage/buckets/${bucketId}/files/${created.$id}/view?project=${projectId}`;
                uploadedUrls.push(viewUrl);
            }

            startTransition(async () => {
                const res = await addImagesToGallery(uploadedUrls);
                if (!res.ok) {
                    setError(res.error);
                    return;
                }
                router.refresh();
            });
        } catch (err) {
            setError(err instanceof Error ? err.message : "Image upload failed.");
        } finally {
            setUploading(false);
            e.target.value = "";
        }
    }

    const busy = uploading || isPending;

    return (
        <div className="bg-white border border-gray-200 rounded-2xl p-4 space-y-2">
            <label className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer">
                <div>
                    <p className="text-sm font-semibold text-[#1A2E05]">
                        Upload Images to Gallery
                    </p>
                    <p className="text-xs text-gray-500">
                        Select one or multiple images. They save into your{" "}
                        <code className="text-gray-700">imageBucket</code> array.
                    </p>
                </div>

                <span className="px-4 py-2 rounded-xl bg-[#A1CB35] text-[#1A2E05] text-xs font-semibold hover:bg-[#91b82e] text-center shrink-0">
                    {uploading
                        ? "Uploading..."
                        : isPending
                            ? "Saving..."
                            : "Choose Images"}
                </span>

                <input
                    type="file"
                    accept="image/*"
                    multiple
                    disabled={busy}
                    onChange={handleFilesChange}
                    className="hidden"
                />
            </label>

            {error && <p className="text-xs text-red-600">{error}</p>}
        </div>
    );
}