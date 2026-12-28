"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
    createHotelListing,
    updateHotelListing,
    type HotelInput,
} from "@//app/actions/hotelActions";
import ImageUploadField from "@//components/shared/ImageUploadField";

type HotelFormProps = {
    hotelId?: string;
    initialData?: Partial<HotelInput> | null;
    hotelName: string;
};

export default function HotelForm({ hotelId, initialData, hotelName }: HotelFormProps) {
    const router = useRouter();
    const [isPending, startTransition] = useTransition();
    const [error, setError] = useState<string | null>(null);

    const [form, setForm] = useState<HotelInput>({
        lng: Number(initialData?.lng ?? 0),
        lat: Number(initialData?.lat ?? 0),
        hotelName: hotelName,
        roomTitle: initialData?.roomTitle ?? "",
        roomType: initialData?.roomType ?? "deluxe",
        location: initialData?.location ?? "",
        address: initialData?.address ?? "",
        pricePerNight: Number(initialData?.pricePerNight ?? 2500),
        maxGuests: Number(initialData?.maxGuests ?? 2),
        bedrooms: Number(initialData?.bedrooms ?? 1),
        beds: Number(initialData?.beds ?? 1),
        washrooms: Number(initialData?.washrooms ?? 1),
        totalRooms: Number(initialData?.totalRooms ?? 5),
        availableRooms: Number(initialData?.availableRooms ?? 5),
        checkInTime: initialData?.checkInTime ?? "14:00",
        checkOutTime: initialData?.checkOutTime ?? "12:00",
        phone: initialData?.phone ?? "",
        hasAC: Boolean(initialData?.hasAC ?? true),
        hasWifi: Boolean(initialData?.hasWifi ?? true),
        includesBreakfast: Boolean(initialData?.includesBreakfast ?? false),
        hasParking: Boolean(initialData?.hasParking ?? false),
        hasPool: Boolean(initialData?.hasPool ?? false),
        description: initialData?.description ?? "",
        imageUrl: initialData?.imageUrl ?? "",
    });

    const setField = <K extends keyof HotelInput>(key: K, value: HotelInput[K]) => {
        setForm((prev) => ({ ...prev, [key]: value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);

        if (form.availableRooms > form.totalRooms) {
            setError("Available rooms cannot exceed total rooms.");
            return;
        }

        startTransition(async () => {
            const res = hotelId
                ? await updateHotelListing(hotelId, form)
                : await createHotelListing(form);

            if (!res.ok) {
                setError(res.error);
                return;
            }

            router.push("/hotelier/dashboard");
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
                        {hotelId ? "Edit Hotel Listing" : "Create Hotel Listing"}
                    </h1>
                    <p className="text-xs text-gray-500">
                        Provide room capacity, nightly pricing, check-in hours, and amenities.
                    </p>
                </div>
            </div>

            {error && (
                <p className="p-3 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
                    {error}
                </p>
            )}

            {/* Property & Location */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <label className="space-y-1">
                    <span className="font-medium text-gray-700">Hotel Name *</span>
                    <input
                        readOnly
                        value={form.hotelName}
                        onChange={(e) => setField("hotelName", e.target.value)}
                        placeholder="Sea Pearl Resort"
                        className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-gray-50"
                    />
                </label>

                <label className="space-y-1">
                    <span className="font-medium text-gray-700">Room Title *</span>
                    <input
                        required
                        value={form.roomTitle}
                        onChange={(e) => setField("roomTitle", e.target.value)}
                        placeholder="Deluxe Sea-View Room"
                        className="w-full px-3 py-2 rounded-xl border border-gray-200"
                    />
                </label>

                <label className="space-y-1">
                    <span className="font-medium text-gray-700">Room Type *</span>
                    <select
                        value={form.roomType}
                        onChange={(e) => setField("roomType", e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white"
                    >
                        <option value="standard">Standard</option>
                        <option value="deluxe">Deluxe</option>
                        <option value="suite">Suite</option>
                        <option value="family">Family</option>
                    </select>
                </label>

                <label className="space-y-1">
                    <span className="font-medium text-gray-700">Lng</span>
                    <input
                        type="number"
                        step="any"
                        value={form.lng}
                        onChange={(e) => setField("lng", Number(e.target.value) || 0)}
                        placeholder="91.9766"
                        className="w-full px-3 py-2 rounded-xl border border-gray-200"
                    />
                </label>

                <label className="space-y-1">
                    <span className="font-medium text-gray-700">Lat</span>
                    <input
                        type="number"
                        step="any"
                        value={form.lat}
                        onChange={(e) => setField("lat", Number(e.target.value) || 0)}
                        placeholder="21.4272"
                        className="w-full px-3 py-2 rounded-xl border border-gray-200"
                    />
                </label>

                <label className="space-y-1">
                    <span className="font-medium text-gray-700">Location / Area *</span>
                    <input
                        required
                        value={form.location}
                        onChange={(e) => setField("location", e.target.value)}
                        placeholder="Cox's Bazar, Kolatoli"
                        className="w-full px-3 py-2 rounded-xl border border-gray-200"
                    />
                </label>

                <label className="space-y-1">
                    <span className="font-medium text-gray-700">Contact Phone *</span>
                    <input
                        required
                        value={form.phone}
                        onChange={(e) => setField("phone", e.target.value)}
                        placeholder="017XXXXXXXX"
                        className="w-full px-3 py-2 rounded-xl border border-gray-200"
                    />
                </label>

                <label className="space-y-1">
                    <span className="font-medium text-gray-700">Street Address</span>
                    <input
                        value={form.address ?? ""}
                        onChange={(e) => setField("address", e.target.value)}
                        placeholder="Plot 12, Marine Drive"
                        className="w-full px-3 py-2 rounded-xl border border-gray-200"
                    />
                </label>
            </div>

            {/* Pricing & Room Counts */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <label className="space-y-1">
                    <span className="font-medium text-gray-700">Price / Night *</span>
                    <input
                        required
                        type="number"
                        min={0}
                        value={form.pricePerNight}
                        onChange={(e) => setField("pricePerNight", Number(e.target.value) || 0)}
                        className="w-full px-3 py-2 rounded-xl border border-gray-200"
                    />
                </label>

                <label className="space-y-1">
                    <span className="font-medium text-gray-700">Max Guests *</span>
                    <input
                        required
                        type="number"
                        min={1}
                        value={form.maxGuests}
                        onChange={(e) => setField("maxGuests", Number(e.target.value) || 1)}
                        className="w-full px-3 py-2 rounded-xl border border-gray-200"
                    />
                </label>

                <label className="space-y-1">
                    <span className="font-medium text-gray-700">Bedrooms *</span>
                    <input
                        required
                        type="number"
                        min={0}
                        value={form.bedrooms}
                        onChange={(e) => setField("bedrooms", Number(e.target.value) || 0)}
                        className="w-full px-3 py-2 rounded-xl border border-gray-200"
                    />
                </label>

                <label className="space-y-1">
                    <span className="font-medium text-gray-700">Beds *</span>
                    <input
                        required
                        type="number"
                        min={1}
                        value={form.beds}
                        onChange={(e) => setField("beds", Number(e.target.value) || 1)}
                        className="w-full px-3 py-2 rounded-xl border border-gray-200"
                    />
                </label>

                <label className="space-y-1">
                    <span className="font-medium text-gray-700">Washrooms *</span>
                    <input
                        required
                        type="number"
                        min={1}
                        value={form.washrooms}
                        onChange={(e) => setField("washrooms", Number(e.target.value) || 1)}
                        className="w-full px-3 py-2 rounded-xl border border-gray-200"
                    />
                </label>

                <label className="space-y-1">
                    <span className="font-medium text-gray-700">Total Rooms *</span>
                    <input
                        required
                        type="number"
                        min={1}
                        value={form.totalRooms}
                        onChange={(e) => setField("totalRooms", Number(e.target.value) || 1)}
                        className="w-full px-3 py-2 rounded-xl border border-gray-200"
                    />
                </label>

                <label className="space-y-1">
                    <span className="font-medium text-gray-700">Available Rooms *</span>
                    <input
                        required
                        type="number"
                        min={0}
                        value={form.availableRooms}
                        onChange={(e) => setField("availableRooms", Number(e.target.value) || 0)}
                        className="w-full px-3 py-2 rounded-xl border border-gray-200"
                    />
                </label>

                <label className="space-y-1">
                    <span className="font-medium text-gray-700">Check-in / Out</span>
                    <div className="flex gap-1">
                        <input
                            type="text"
                            value={form.checkInTime ?? ""}
                            onChange={(e) => setField("checkInTime", e.target.value)}
                            placeholder="14:00"
                            className="w-1/2 px-2 py-2 rounded-xl border border-gray-200 text-xs"
                        />
                        <input
                            type="text"
                            value={form.checkOutTime ?? ""}
                            onChange={(e) => setField("checkOutTime", e.target.value)}
                            placeholder="12:00"
                            className="w-1/2 px-2 py-2 rounded-xl border border-gray-200 text-xs"
                        />
                    </div>
                </label>
            </div>

            {/* Amenities */}
            <div className="flex flex-wrap gap-4 text-sm">
                {(
                    [
                        ["hasAC", "AC"],
                        ["hasWifi", "Wi-Fi"],
                        ["includesBreakfast", "Breakfast"],
                        ["hasParking", "Parking"],
                        ["hasPool", "Pool"],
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

            {/* Image & Description */}
            <div className="grid grid-cols-1 gap-4 text-sm">
                <ImageUploadField
                    scope="hotel"
                    label="Cover Image"
                    value={form.imageUrl ?? ""}
                    onChange={(url) => setField("imageUrl", url)}
                    disabled={isPending}
                />

                <label className="space-y-1">
                    <span className="font-medium text-gray-700">Description</span>
                    <textarea
                        rows={3}
                        value={form.description ?? ""}
                        onChange={(e) => setField("description", e.target.value)}
                        placeholder="Highlight room view, policies, and nearby spots..."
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
                    disabled={isPending}
                    className="px-5 py-2 rounded-xl text-sm font-semibold bg-[#A1CB35] text-[#1A2E05] hover:bg-[#91b82e] disabled:opacity-50 cursor-pointer"
                >
                    {isPending
                        ? "Saving..."
                        : hotelId
                            ? "Save Changes"
                            : "Publish Listing"}
                </button>
            </div>
        </form>
    );
}