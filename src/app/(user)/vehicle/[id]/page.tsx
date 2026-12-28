import Link from "next/link";
import { getPublicVehicleById } from "@//app/actions/vehicleActions";
import RouteMapView from "@//components/user/RouteMapPicker";
import { getUserByAuthorId, getUserMapByIds } from "@//app/actions/usersListings";

type PageProps = {
    params: Promise<{ id: string }>;
};

export default async function VehicleDetailsPage({ params }: PageProps) {
    const { id } = await params;
    const result = await getPublicVehicleById(id);
    const authorId = result?.listing?.authorId as string || null;
    const author = await getUserByAuthorId(authorId as string)
    // author?.name
    console.log("author", author)
    if (!result.ok || !result.listing) {
        return (
            <main className="max-w-2xl mx-auto px-4 py-16 text-center space-y-4">
                <p className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
                    {result.error || "Vehicle not found."}
                </p>
                <Link
                    href="/vehicle"
                    className="inline-block px-4 py-2 rounded-xl bg-[#A1CB35] text-[#1A2E05] text-sm font-semibold"
                >
                    Back to Vehicles
                </Link>
            </main>
        );
    }

    const item = result.listing;
    const inclusions = [
        { label: "Fuel", included: Boolean(item.includesFuel) },
        { label: "Tolls", included: Boolean(item.includesTolls) },
        { label: "Parking", included: Boolean(item.includesParking) },
        { label: "Driver Food", included: Boolean(item.includesDriverFood) },
    ];

    return (
        <main className="w-full max-w-[1920px] mx-auto px-4 py-8 space-y-6">
            <Link
                href="/vehicle"
                className="inline-block text-sm font-medium text-[#5F8314] hover:underline"
            >
                ← Back to all vehicles
            </Link>

            <div className="w-full grid grid-cols-1 md:grid-cols-9 relative gap-6">
                <div className="md:col-span-4 flex flex-col">
                    {item.imageUrl && (
                        <div className="rounded-2xl overflow-hidden border border-gray-200 bg-white">
                            <img
                                src={item.imageUrl}
                                alt={item.roomTitle || item.hotelName || "Hotel room"}
                                className="w-full h-64 sm:h-72 object-cover"
                            />
                        </div>
                    )}
                    <h2 className="text-sm font-bold text-gray-900 uppercase tracking-wide">
                        Route Map
                    </h2>
                    <div className="rounded-xl overflow-hidden border border-gray-200">
                        <RouteMapView
                            pickupLat={item.pickupLat ?? null}
                            pickupLng={item.pickupLng ?? null}
                            endLat={item.endLat ?? null}
                            endLng={item.endLng ?? null}
                        />
                    </div>
                </div>

                {/* Document Card */}
                <div className="md:col-span-5">
                    <article className="bg-white border border-gray-200 rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
                        {/* Header */}
                        <header className="border-b border-gray-100 pb-4 flex flex-wrap items-start justify-between gap-3">
                            <div>
                                <div className="flex items-center gap-3">
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2">
                                            <span className="w-2.5 h-2.5 rounded-full bg-[#A1CB35] shrink-0" />
                                            <h2 className="font-bold text-lg text-gray-900 capitalize truncate">
                                                {item.pickupPoint}
                                            </h2>
                                        </div>

                                        <div className="border-l-2 border-dashed border-gray-300 h-5 ml-[5px]" />

                                        <div className="flex items-center gap-2">
                                            <span className="w-2.5 h-2.5 rounded-full bg-gray-800 shrink-0" />
                                            <h2 className="font-bold text-lg text-gray-900 capitalize truncate">
                                                {item.endPoint}
                                            </h2>
                                        </div>
                                    </div>
                                </div>
                                <p className="text-sm text-gray-500 mt-1 capitalize">
                                    {item.vehicleType} • {item.vehicleModel} • {item.hasAC ? "AC" : "Non-AC"}
                                </p>
                            </div>
                            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#A1CB35]/20 text-[#1A2E05] capitalize">
                                {author?.name}
                            </span>
                            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#A1CB35]/20 text-[#1A2E05]">
                                {author?.email}
                            </span>
                            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#A1CB35]/20 text-[#1A2E05] capitalize">
                                {String(item.bookingType ?? "").replace("_", " ")}
                            </span>
                        </header>

                        {/* Pricing */}
                        <section className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {item.fullCarPrice != null && (
                                <div className="p-4 rounded-xl bg-gray-50 border border-gray-100">
                                    <p className="text-xs text-gray-500">Full Car Price</p>
                                    <p className="text-xl font-bold text-[#1A2E05]">
                                        ৳{item.fullCarPrice}{" "}
                                        <span className="text-xs font-normal text-gray-500">
                                            / {item.priceUnit}
                                        </span>
                                    </p>
                                </div>
                            )}
                            {item.perSeatPrice != null && (
                                <div className="p-4 rounded-xl bg-gray-50 border border-gray-100">
                                    <p className="text-xs text-gray-500">Per Seat Price</p>
                                    <p className="text-xl font-bold text-[#1A2E05]">
                                        ৳{item.perSeatPrice}{" "}
                                        <span className="text-xs font-normal text-gray-500">
                                            / {item.priceUnit}
                                        </span>
                                    </p>
                                </div>
                            )}
                        </section>

                        {/* Vehicle & Trip Details */}
                        <section className="space-y-2">
                            <h2 className="text-sm font-bold text-gray-900 uppercase tracking-wide">
                                Trip &amp; Vehicle Details
                            </h2>
                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm bg-gray-50/60 p-4 rounded-xl border border-gray-100">
                                <div>
                                    <p className="text-xs text-gray-500">Seats Available</p>
                                    <p className="font-semibold text-gray-900">
                                        {item.availableSeats} / {item.totalSeats}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-xs text-gray-500">Luggage</p>
                                    <p className="font-semibold text-gray-900">
                                        {item.luggageCapacity || "Standard"}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-xs text-gray-500">Languages</p>
                                    <p className="font-semibold text-gray-900">
                                        {item.languages || "—"}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-xs text-gray-500">Date</p>
                                    <p className="font-semibold text-gray-900">
                                        {item.availableDate || "Flexible"}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-xs text-gray-500">Departure Time</p>
                                    <p className="font-semibold text-gray-900">
                                        {item.departureTime || "Flexible"}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-xs text-gray-500">Driver Phone</p>
                                    <p className="font-semibold text-gray-900">{item.phone}</p>
                                </div>
                            </div>
                        </section>

                        {/* What's Included */}
                        <section className="space-y-2">
                            <h2 className="text-sm font-bold text-gray-900 uppercase tracking-wide">
                                Included in Price
                            </h2>
                            <div className="flex flex-wrap gap-2">
                                {inclusions.map((inc) => (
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
                                    Notes from Driver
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