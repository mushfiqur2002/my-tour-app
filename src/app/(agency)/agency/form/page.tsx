"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
    createPackage,
    updatePackage,
    type AgencyPackageDoc,
    type AgencyPackageInput,
} from "@//app/actions/agencyActions";
import ImageUploadField from "@//components/shared/ImageUploadField";

type PackageFormProps = {
    packageId?: string;
    initialData?: Partial<AgencyPackageDoc> | null;
};

export default function PackageForm({ packageId, initialData }: PackageFormProps) {
    const router = useRouter();
    const [isPending, startTransition] = useTransition();
    const [isUploading, setIsUploading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const [form, setForm] = useState<AgencyPackageInput>({
        title: initialData?.title ?? "",
        destination: initialData?.destination ?? "",
        departureCity: initialData?.departureCity ?? "Dhaka",
        startDate: initialData?.startDate ?? "",
        endDate: initialData?.endDate ?? "",
        durationDays: Number(initialData?.durationDays ?? 3),
        pricePerPerson: Number(initialData?.pricePerPerson ?? 8500),
        totalSeats: Number(initialData?.totalSeats ?? 20),
        availableSeats: Number(initialData?.availableSeats ?? initialData?.totalSeats ?? 20),
        category: initialData?.category ?? "group",
        includesHotel: Boolean(initialData?.includesHotel ?? true),
        includesTransport: Boolean(initialData?.includesTransport ?? true),
        includesMeals: Boolean(initialData?.includesMeals ?? false),
        includesGuide: Boolean(initialData?.includesGuide ?? true),
        phone: initialData?.phone ?? "",
        coverImageUrl: initialData?.coverImageUrl ?? "",
        galleryUrls: Array.isArray(initialData?.galleryUrls) ? initialData.galleryUrls : [],
        itinerary: initialData?.itinerary ?? "",
        description: initialData?.description ?? "",
        lat: Number(initialData?.lat ?? 0),
        lng: Number(initialData?.lng ?? 0),
    });

    const setField = <K extends keyof AgencyPackageInput>(
        key: K,
        value: AgencyPackageInput[K]
    ) => {
        setForm((prev) => ({ ...prev, [key]: value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);

        if (isUploading) {
            setError("Please wait for the cover image upload to finish.");
            return;
        }

        if (form.availableSeats > form.totalSeats) {
            setError("Available seats cannot exceed total seats.");
            return;
        }

        if (form.startDate && form.endDate && form.endDate < form.startDate) {
            setError("End date cannot be earlier than start date.");
            return;
        }

        startTransition(async () => {
            const res = packageId
                ? await updatePackage(packageId, form)
                : await createPackage(form);

            if (!res.ok) {
                setError(res.error);
                return;
            }

            router.push("/agency/dashboard");
            router.refresh();
        });
    };

    return (
        <form
            onSubmit={handleSubmit}
            className="max-w-3xl mx-auto bg-white rounded-2xl border border-gray-200 p-6 space-y-6 shadow-sm"
        >
            <div className="flex items-center justify-between border-b border-gray-100 pb-4">
                <div>
                    <h1 className="text-xl font-bold text-[#1A2E05]">
                        {packageId ? "Edit Tour Package" : "Create Tour Package"}
                    </h1>
                    <p className="text-xs text-gray-500">
                        Configure destination, departure schedule, seat capacity, inclusions, and cover media.
                    </p>
                </div>
            </div>

            {error && (
                <p className="p-3 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
                    {error}
                </p>
            )}

            {/* Core Package & Route */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <label className="space-y-1 md:col-span-2">
                    <span className="font-medium text-gray-700">Package Title *</span>
                    <input
                        required
                        value={form.title}
                        onChange={(e) => setField("title", e.target.value)}
                        placeholder="Cox's Bazar & Saint Martin 3N/4D Escape"
                        className="w-full px-3 py-2 rounded-xl border border-gray-200"
                    />
                </label>

                <label className="space-y-1">
                    <span className="font-medium text-gray-700">Destination *</span>
                    <input
                        required
                        value={form.destination}
                        onChange={(e) => setField("destination", e.target.value)}
                        placeholder="Cox's Bazar"
                        className="w-full px-3 py-2 rounded-xl border border-gray-200"
                    />
                </label>

                <label className="space-y-1">
                    <span className="font-medium text-gray-700">Departure City *</span>
                    <input
                        required
                        value={form.departureCity}
                        onChange={(e) => setField("departureCity", e.target.value)}
                        placeholder="Dhaka"
                        className="w-full px-3 py-2 rounded-xl border border-gray-200"
                    />
                </label>

                <label className="space-y-1">
                    <span className="font-medium text-gray-700">Category *</span>
                    <select
                        value={form.category}
                        onChange={(e) =>
                            setField(
                                "category",
                                e.target.value as AgencyPackageInput["category"]
                            )
                        }
                        className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white"
                    >
                        <option value="group">Group Tour</option>
                        <option value="family">Family</option>
                        <option value="adventure">Adventure</option>
                        <option value="honeymoon">Honeymoon</option>
                    </select>
                </label>

                <label className="space-y-1">
                    <span className="font-medium text-gray-700">Agency Contact Phone *</span>
                    <input
                        required
                        value={form.phone}
                        onChange={(e) => setField("phone", e.target.value)}
                        placeholder="017XXXXXXXX"
                        className="w-full px-3 py-2 rounded-xl border border-gray-200"
                    />
                </label>

                <label className="space-y-1">
                    <span className="font-medium text-gray-700">Start Date *</span>
                    <input
                        required
                        type="date"
                        value={form.startDate}
                        onChange={(e) => setField("startDate", e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-gray-200"
                    />
                </label>

                <label className="space-y-1">
                    <span className="font-medium text-gray-700">End Date *</span>
                    <input
                        required
                        type="date"
                        value={form.endDate}
                        onChange={(e) => setField("endDate", e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-gray-200"
                    />
                </label>

                <label className="space-y-1">
                    <span className="font-medium text-gray-700">Latitude</span>
                    <input
                        type="number"
                        step="any"
                        value={form.lat ?? 0}
                        onChange={(e) => setField("lat", Number(e.target.value) || 0)}
                        className="w-full px-3 py-2 rounded-xl border border-gray-200"
                    />
                </label>

                <label className="space-y-1">
                    <span className="font-medium text-gray-700">Longitude</span>
                    <input
                        type="number"
                        step="any"
                        value={form.lng ?? 0}
                        onChange={(e) => setField("lng", Number(e.target.value) || 0)}
                        className="w-full px-3 py-2 rounded-xl border border-gray-200"
                    />
                </label>
            </div>

            {/* Pricing & Seats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <label className="space-y-1">
                    <span className="font-medium text-gray-700">Price / Person *</span>
                    <input
                        required
                        type="number"
                        min={0}
                        value={form.pricePerPerson}
                        onChange={(e) => setField("pricePerPerson", Number(e.target.value) || 0)}
                        className="w-full px-3 py-2 rounded-xl border border-gray-200"
                    />
                </label>

                <label className="space-y-1">
                    <span className="font-medium text-gray-700">Duration (Days) *</span>
                    <input
                        required
                        type="number"
                        min={1}
                        value={form.durationDays}
                        onChange={(e) => setField("durationDays", Number(e.target.value) || 1)}
                        className="w-full px-3 py-2 rounded-xl border border-gray-200"
                    />
                </label>

                <label className="space-y-1">
                    <span className="font-medium text-gray-700">Total Seats *</span>
                    <input
                        required
                        type="number"
                        min={1}
                        value={form.totalSeats}
                        onChange={(e) => setField("totalSeats", Number(e.target.value) || 1)}
                        className="w-full px-3 py-2 rounded-xl border border-gray-200"
                    />
                </label>

                <label className="space-y-1">
                    <span className="font-medium text-gray-700">Available Seats *</span>
                    <input
                        required
                        type="number"
                        min={0}
                        value={form.availableSeats}
                        onChange={(e) => setField("availableSeats", Number(e.target.value) || 0)}
                        className="w-full px-3 py-2 rounded-xl border border-gray-200"
                    />
                </label>
            </div>

            {/* Inclusions */}
            <div className="flex flex-wrap gap-4 text-sm">
                {(
                    [
                        ["includesHotel", "Hotel Stay"],
                        ["includesTransport", "Transport"],
                        ["includesMeals", "Meals"],
                        ["includesGuide", "Tour Guide"],
                    ] as const
                ).map(([key, label]) => (
                    <label key={key} className="inline-flex items-center gap-2 cursor-pointer">
                        <input
                            type="checkbox"
                            checked={Boolean(form[key])}
                            onChange={(e) => setField(key, e.target.checked)}
                            className="rounded border-gray-300"
                        />
                        <span>{label}</span>
                    </label>
                ))}
            </div>

            {/* Media & Details */}
            <div className="grid grid-cols-1 gap-4 text-sm">
                <ImageUploadField
                    scope="tour"
                    label="Cover Image"
                    value={form.coverImageUrl ?? ""}
                    onChange={(url) => setField("coverImageUrl", url)}
                    onUploadingChange={setIsUploading}
                    disabled={isPending}
                />

                <label className="space-y-1">
                    <span className="font-medium text-gray-700">Itinerary</span>
                    <textarea
                        rows={4}
                        value={form.itinerary ?? ""}
                        onChange={(e) => setField("itinerary", e.target.value)}
                        placeholder={"Day 1: Night departure from Dhaka...\nDay 2: Beach transfer & check-in..."}
                        className="w-full px-3 py-2 rounded-xl border border-gray-200"
                    />
                </label>

                <label className="space-y-1">
                    <span className="font-medium text-gray-700">Description &amp; Policies</span>
                    <textarea
                        rows={3}
                        value={form.description ?? ""}
                        onChange={(e) => setField("description", e.target.value)}
                        placeholder="Highlight booking terms, refund rules, and packing tips..."
                        className="w-full px-3 py-2 rounded-xl border border-gray-200"
                    />
                </label>
            </div>

            <div className="flex justify-end gap-3 pt-2">
                <button
                    type="button"
                    onClick={() => router.back()}
                    className="px-4 py-2 rounded-xl text-sm font-semibold border border-gray-200 text-gray-700 hover:bg-gray-50 cursor-pointer"
                >
                    Cancel
                </button>
                <button
                    type="submit"
                    disabled={isPending || isUploading}
                    className="px-5 py-2 rounded-xl text-sm font-semibold bg-[#A1CB35] text-[#1A2E05] hover:bg-[#91b82e] disabled:opacity-50 cursor-pointer"
                >
                    {isUploading
                        ? "Uploading..."
                        : isPending
                            ? "Saving..."
                            : packageId
                                ? "Save Changes"
                                : "Publish Package"}
                </button>
            </div>
        </form>
    );
}