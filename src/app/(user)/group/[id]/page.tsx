import Link from "next/link";
import { getPackageById } from "@//app/actions/agencyActions";
import { getUserByAuthorId } from "@//app/actions/usersListings";
import RouteMapView from "@//components/user/RouteMapPicker";
import PackageBookingForm from "@//components/agency/PackageBookingForm";
import { CalendarDays, Compass, MapPin, Phone, Users } from "lucide-react";

type PageProps = {
    params: Promise<{ id: string }>;
};

// export const dynamic = "force-dynamic";

export default async function AgencyPackageDetailsPage({ params }: PageProps) {
    const { id } = await params;
    const result = await getPackageById(id);

    const pkg = result.ok ? result.package : null;

    if (!result.ok || !pkg) {
        return (
            <main className="max-w-2xl mx-auto px-4 py-16 text-center space-y-4">
                <p className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
                    {result.error || "Tour package not found."}
                </p>
                <Link
                    href="/agency"
                    className="inline-block px-4 py-2 rounded-xl bg-[#A1CB35] text-[#1A2E05] text-sm font-semibold"
                >
                    Back to Tour Packages
                </Link>
            </main>
        );
    }

    let agency = null;
    if (pkg.authorId) {
        try {
            agency = await getUserByAuthorId(pkg.authorId);
        } catch {
            agency = null;
        }
    }

    const inclusions = [
        { label: "Hotel Stay", included: Boolean(pkg.includesHotel) },
        { label: "Transport", included: Boolean(pkg.includesTransport) },
        { label: "Meals", included: Boolean(pkg.includesMeals) },
        { label: "Tour Guide", included: Boolean(pkg.includesGuide) },
    ];

    const lat = pkg.lat != null && Number(pkg.lat) !== 0 ? Number(pkg.lat) : null;
    const lng = pkg.lng != null && Number(pkg.lng) !== 0 ? Number(pkg.lng) : null;

    return (
        <main className="w-full max-w-[1920px] mx-auto px-4 md:px-8 2xl:px-16 py-8 space-y-6">
            <Link
                href="/group"
                className="inline-block text-sm font-medium text-[#5F8314] hover:underline"
            >
                ← Back to all tour packages
            </Link>

            <div className="w-full grid grid-cols-1 lg:grid-cols-9 gap-6 items-start">
                {/* Left Column: Cover Media & Map */}
                <div className="lg:col-span-4 space-y-4">
                    <div className="rounded-2xl overflow-hidden border border-gray-200 bg-white">
                        {pkg.coverImageUrl ? (
                            <img
                                src={pkg.coverImageUrl}
                                alt={pkg.title}
                                className="w-full h-64 sm:h-80 object-cover"
                            />
                        ) : (
                            <div className="w-full h-64 sm:h-80 bg-gray-100 flex items-center justify-center text-gray-400">
                                <Compass size={40} />
                            </div>
                        )}
                    </div>

                    {(lat !== null && lng !== null) && (
                        <div className="space-y-2">
                            <h2 className="text-sm font-bold text-gray-900 uppercase tracking-wide">
                                Destination Map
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
                    )}

                    {/* Booking Form */}
                    <PackageBookingForm
                        packageId={pkg.$id}
                        pricePerPerson={Number(pkg.pricePerPerson ?? 0)}
                        availableSeats={Number(pkg.availableSeats ?? 0)}
                    />
                </div>

                {/* Right Column: Package Details */}
                <div className="lg:col-span-5">
                    <article className="bg-white border border-gray-200 rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
                        {/* Header */}
                        <header className="border-b border-gray-100 pb-4 space-y-3">
                            <div className="flex flex-wrap items-start justify-between gap-3">
                                <div className="space-y-1">
                                    <h1 className="font-bold text-2xl text-[#1A2E05]">
                                        {pkg.title}
                                    </h1>
                                    <p className="inline-flex items-center gap-1.5 text-sm text-gray-600">
                                        <MapPin size={15} className="text-[#5F8314]" />
                                        {pkg.departureCity} → {pkg.destination}
                                    </p>
                                </div>

                                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#A1CB35]/20 text-[#1A2E05] capitalize">
                                    {pkg.category}
                                </span>
                            </div>

                            <div className="flex flex-wrap gap-2">
                                {agency?.name && (
                                    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-700 capitalize">
                                        Agency: {agency.name}
                                    </span>
                                )}
                                {agency?.email && (
                                    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-700">
                                        {agency.email}
                                    </span>
                                )}
                            </div>
                        </header>

                        {/* Pricing & Seat Summary */}
                        <section className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div className="p-4 rounded-xl bg-gray-50 border border-gray-100">
                                <p className="text-xs text-gray-500">Price Per Person</p>
                                <p className="text-xl font-bold text-[#1A2E05]">
                                    ৳{Number(pkg.pricePerPerson ?? 0).toLocaleString()}
                                </p>
                            </div>

                            <div className="p-4 rounded-xl bg-gray-50 border border-gray-100">
                                <p className="text-xs text-gray-500">Seat Availability</p>
                                <p className="text-xl font-bold text-[#1A2E05]">
                                    {pkg.availableSeats} / {pkg.totalSeats}{" "}
                                    <span className="text-xs font-normal text-gray-500">
                                        seats left
                                    </span>
                                </p>
                            </div>
                        </section>

                        {/* Quick Info */}
                        <section className="space-y-2">
                            <h2 className="text-sm font-bold text-gray-900 uppercase tracking-wide">
                                Tour Overview
                            </h2>
                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm bg-gray-50/60 p-4 rounded-xl border border-gray-100">
                                <div className="space-y-0.5">
                                    <p className="text-xs text-gray-500 inline-flex items-center gap-1">
                                        <CalendarDays size={13} />
                                        Duration
                                    </p>
                                    <p className="font-semibold text-gray-900">
                                        {pkg.durationDays} Day(s)
                                    </p>
                                </div>

                                <div className="space-y-0.5">
                                    <p className="text-xs text-gray-500">Start Date</p>
                                    <p className="font-semibold text-gray-900">
                                        {pkg.startDate || "Flexible"}
                                    </p>
                                </div>

                                <div className="space-y-0.5">
                                    <p className="text-xs text-gray-500">End Date</p>
                                    <p className="font-semibold text-gray-900">
                                        {pkg.endDate || "Flexible"}
                                    </p>
                                </div>

                                <div className="space-y-0.5">
                                    <p className="text-xs text-gray-500 inline-flex items-center gap-1">
                                        <Users size={13} />
                                        Group Size
                                    </p>
                                    <p className="font-semibold text-gray-900">
                                        Up to {pkg.totalSeats}
                                    </p>
                                </div>

                                <div className="space-y-0.5 sm:col-span-2">
                                    <p className="text-xs text-gray-500 inline-flex items-center gap-1">
                                        <Phone size={13} />
                                        Agency Contact
                                    </p>
                                    <p className="font-semibold text-gray-900">
                                        {pkg.phone || "—"}
                                    </p>
                                </div>
                            </div>
                        </section>

                        {/* Inclusions */}
                        <section className="space-y-2">
                            <h2 className="text-sm font-bold text-gray-900 uppercase tracking-wide">
                                What&apos;s Included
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

                        {/* Itinerary */}
                        {pkg.itinerary && (
                            <section className="space-y-1.5">
                                <h2 className="text-sm font-bold text-gray-900 uppercase tracking-wide">
                                    Itinerary
                                </h2>
                                <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-line bg-gray-50/60 p-4 rounded-xl border border-gray-100">
                                    {pkg.itinerary}
                                </p>
                            </section>
                        )}

                        {/* Description & Policies */}
                        {pkg.description && (
                            <section className="space-y-1.5">
                                <h2 className="text-sm font-bold text-gray-900 uppercase tracking-wide">
                                    Description &amp; Policies
                                </h2>
                                <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-line">
                                    {pkg.description}
                                </p>
                            </section>
                        )}
                    </article>
                </div>
            </div>
        </main>
    );
}