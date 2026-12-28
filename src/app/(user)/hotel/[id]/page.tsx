import Link from "next/link";
import { getHotelListingById } from "@//app/actions/hotelierListing";
import { getUserByAuthorId } from "@//app/actions/usersListings";
import RouteMapView from "@//components/user/RouteMapPicker";

type PageProps = {
    params: Promise<{ id: string }>;
};

// export const dynamic = "force-dynamic";

export default async function HotelDetailsPage({ params }: PageProps) {
    const { id } = await params;
    const result = await getHotelListingById(id);

    const item = result?.ok ? (result.hotel ?? null) : null;

    if (!result?.ok || !item) {
        return (
            <main className="max-w-2xl mx-auto px-4 py-16 text-center space-y-4">
                <p className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
                    {result?.error || "Hotel room not found."}
                </p>
                <Link
                    href="/hotel"
                    className="inline-block px-4 py-2 rounded-xl bg-[#A1CB35] text-[#1A2E05] text-sm font-semibold"
                >
                    Back to Hotels
                </Link>
            </main>
        );
    }

    const authorId = (item.authorId as string) || null;
    const author = authorId ? await getUserByAuthorId(authorId) : null;

    const amenities = [
        { label: "AC", included: Boolean(item.hasAC) },
        { label: "Wi-Fi", included: Boolean(item.hasWifi) },
        { label: "Breakfast", included: Boolean(item.includesBreakfast) },
        { label: "Parking", included: Boolean(item.hasParking) },
        { label: "Pool", included: Boolean(item.hasPool) },
    ];

    const lat = item.lat != null ? Number(item.lat) : null;
    const lng = item.lng != null ? Number(item.lng) : null;

    return (
        <main className="w-full max-w-[1920px] mx-auto px-4 py-8 space-y-6">
            <Link
                href="/hotel"
                className="inline-block text-sm font-medium text-[#5F8314] hover:underline"
            >
                ← Back to all hotels
            </Link>

            <div className="w-full grid grid-cols-1 md:grid-cols-9 relative gap-6">
                {/* Left Column: Image & Location Map */}
                <div className="md:col-span-4 space-y-4">
                    {item.imageUrl && (
                        <div className="rounded-2xl overflow-hidden border border-gray-200 bg-white">
                            <img
                                src={item.imageUrl}
                                alt={item.roomTitle || item.hotelName || "Hotel room"}
                                className="w-full h-64 sm:h-72 object-cover"
                            />
                        </div>
                    )}

                    <div className="space-y-2">
                        <h2 className="text-sm font-bold text-gray-900 uppercase tracking-wide">
                            Location Map
                        </h2>
                        <div className="rounded-xl overflow-hidden border border-gray-200">
                            <RouteMapView
                                pickupLat={lat}
                                pickupLng={lng}
                                endLat={null}
                                endLng={null}
                            />
                        </div>
                    </div>
                </div>

                {/* Right Column: Hotel Document Card */}
                <div className="md:col-span-5">
                    <article className="bg-white border border-gray-200 rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
                        {/* Header */}
                        <header className="border-b border-gray-100 pb-4 flex flex-wrap items-start justify-between gap-3">
                            <div>
                                <h1 className="font-bold text-2xl text-[#1A2E05] capitalize">
                                    {item.hotelName}
                                </h1>
                                <p className="text-base font-semibold text-gray-800 mt-0.5 capitalize">
                                    {item.roomTitle}
                                </p>
                                <p className="text-sm text-gray-500 mt-1 capitalize">
                                    {item.location}
                                    {item.address ? ` • ${item.address}` : ""}
                                </p>
                            </div>

                            <div className="flex flex-wrap gap-2">
                                {author?.name && (
                                    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#A1CB35]/20 text-[#1A2E05] capitalize">
                                        {author.name}
                                    </span>
                                )}
                                {author?.email && (
                                    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#A1CB35]/20 text-[#1A2E05]">
                                        {author.email}
                                    </span>
                                )}
                                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#A1CB35]/20 text-[#1A2E05] capitalize">
                                    {item.roomType || "Room"}
                                </span>
                            </div>
                        </header>

                        {/* Pricing */}
                        <section className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div className="p-4 rounded-xl bg-gray-50 border border-gray-100">
                                <p className="text-xs text-gray-500">Price Per Night</p>
                                <p className="text-xl font-bold text-[#1A2E05]">
                                    ৳{Number(item.pricePerNight ?? 0).toLocaleString()}{" "}
                                    <span className="text-xs font-normal text-gray-500">
                                        / night
                                    </span>
                                </p>
                            </div>

                            <div className="p-4 rounded-xl bg-gray-50 border border-gray-100">
                                <p className="text-xs text-gray-500">Room Availability</p>
                                <p className="text-xl font-bold text-[#1A2E05]">
                                    {item.availableRooms} / {item.totalRooms}{" "}
                                    <span className="text-xs font-normal text-gray-500">
                                        rooms left
                                    </span>
                                </p>
                            </div>
                        </section>

                        {/* Room & Stay Details */}
                        <section className="space-y-2">
                            <h2 className="text-sm font-bold text-gray-900 uppercase tracking-wide">
                                Room &amp; Stay Details
                            </h2>
                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm bg-gray-50/60 p-4 rounded-xl border border-gray-100">
                                <div>
                                    <p className="text-xs text-gray-500">Max Guests</p>
                                    <p className="font-semibold text-gray-900">
                                        {item.maxGuests} Guest(s)
                                    </p>
                                </div>
                                <div>
                                    <p className="text-xs text-gray-500">Bedrooms</p>
                                    <p className="font-semibold text-gray-900">
                                        {item.bedrooms}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-xs text-gray-500">Beds</p>
                                    <p className="font-semibold text-gray-900">
                                        {item.beds}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-xs text-gray-500">Washrooms</p>
                                    <p className="font-semibold text-gray-900">
                                        {item.washrooms}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-xs text-gray-500">Check-in / Out</p>
                                    <p className="font-semibold text-gray-900">
                                        {item.checkInTime || "14:00"} / {item.checkOutTime || "12:00"}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-xs text-gray-500">Hotel Phone</p>
                                    <p className="font-semibold text-gray-900">
                                        {item.phone || "—"}
                                    </p>
                                </div>
                            </div>
                        </section>

                        {/* Amenities */}
                        <section className="space-y-2">
                            <h2 className="text-sm font-bold text-gray-900 uppercase tracking-wide">
                                Amenities
                            </h2>
                            <div className="flex flex-wrap gap-2">
                                {amenities.map((inc) => (
                                    <span
                                        key={inc.label}
                                        className={`px-3 py-1.5 rounded-lg text-xs font-medium border ${inc.included
                                            ? "bg-green-50 border-green-200 text-green-800"
                                            : "bg-gray-50 border-gray-200 text-gray-400 line-through"
                                            }`}
                                    >
                                        {inc.included ? "✓ " : "✕ "}
                                        {inc.label}
                                    </span>
                                ))}
                            </div>
                        </section>

                        {/* Description */}
                        {item.description && (
                            <section className="space-y-1.5">
                                <h2 className="text-sm font-bold text-gray-900 uppercase tracking-wide">
                                    Notes from Hotel
                                </h2>
                                <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-line">
                                    {item.description}
                                </p>
                            </section>
                        )}
                    </article>
                </div>
            </div>
        </main>
    );
}