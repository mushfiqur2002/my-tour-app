import { revalidatePath } from "next/cache";
import {
    getMyGallery,
    removeImageFromGallery,
} from "@//app/actions/galleryActions";
import GalleryUploader from "@//components/gallery/GalleryUploader";

// export const dynamic = "force-dynamic";

export default async function GalleryPage() {
    const result = await getMyGallery();
    const images = result.ok && result.gallery ? result.gallery.imageBucket : [];

    async function handleRemove(formData) {
        "use server";
        const url = String(formData.get("url") ?? "");
        if (!url) return;
        await removeImageFromGallery(url);
        revalidatePath("/gallery");
    }

    return (
        <main className="max-w-5xl mx-auto px-4 py-8 space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-[#1A2E05]">Gallery</h1>
                <p className="text-sm text-gray-500">
                    Photos stored under your account in <code className="text-gray-700">imageBucket</code>.
                </p>
            </div>

            <GalleryUploader />

            {!result.ok && (
                <p className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
                    {result.error}
                </p>
            )}

            {result.ok && images.length === 0 && (
                <div className="p-10 text-center rounded-2xl border border-dashed border-gray-300 bg-white text-sm text-gray-500">
                    No images uploaded yet.
                </div>
            )}

            {images.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                    {images.map((url, idx) => (
                        <div
                            key={`${url}-${idx}`}
                            className="group relative rounded-2xl overflow-hidden border border-gray-200 bg-white aspect-square"
                        >
                            <img
                                src={url}
                                alt={`Gallery image ${idx + 1}`}
                                className="w-full h-full object-cover"
                            />
                            <form action={handleRemove} className="absolute top-2 right-2">
                                <input type="hidden" name="url" value={url} />
                                <button
                                    type="submit"
                                    className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-black/70 text-white hover:bg-red-600 cursor-pointer"
                                >
                                    Remove
                                </button>
                            </form>
                        </div>
                    ))}
                </div>
            )}
        </main>
    );
}