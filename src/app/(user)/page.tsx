import Link from "next/link";
import { getAllVehicleListings } from "@//app/actions/vehicleActions";
import Card from "@//components/driver/Card";
import HotelCard from "@//components/hotel/HotelCard";
import { getAllHotelListings } from "@//app/actions/hotelierListing";
import { getPublicPackages } from "@//app/actions/agencyActions";
import { Calendar, Compass, MapPin, User } from "lucide-react";

type PageProps = {
    searchParams: Promise<{ type?: string }>;
};

const FILTERS = [
    { key: "all", label: "All" },
    { key: "vehicle", label: "Vehicles" },
    { key: "hotel", label: "Hotels" },
    { key: "agency", label: "Tour Packages" },
] as const;

export default async function HomePage({ searchParams }: PageProps) {
    const { type = "all" } = await searchParams;
    const activeFilter = FILTERS.some((f) => f.key === type) ? type : "all";

    const [result, hresult, PPresult] = await Promise.all([
        getAllVehicleListings(),
        getAllHotelListings(),
        getPublicPackages(),
    ]);

    const showVehicles = activeFilter === "all" || activeFilter === "vehicle";
    const showHotels = activeFilter === "all" || activeFilter === "hotel";
    const showAgencies = activeFilter === "all" || activeFilter === "agency";

    return (
        <main className="bg-gray-50/70 min-h-screen">
            {/* Hero Section */}
            <section className="bg-white border-b border-gray-100">
                <div className="max-w-[1920px] mx-auto px-4 md:px-8 2xl:px-16 py-10 md:py-14 flex flex-col lg:flex-row items-center gap-8">
                    {/* Hero Text */}
                    <div className="max-w-3xl mx-auto text-start space-y-4">
                        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-tight text-[#1A2E05] lg:pr-10">
                            Plan Your Trip —
                            <span className="text-[#8BAF24]">
                                {" "}
                                Vehicles, Tour Agencies &amp; Hotels
                            </span>
                        </h1>

                        <p className="text-sm sm:text-base text-gray-500 leading-relaxed">
                            Browse verified rides, guided tour packages, and stays in one
                            place.
                        </p>
                    </div>

                    {/* Image Gallery */}
                    <div className="grid grid-cols-2 gap-2 max-w-6xl mx-auto w-full">
                        <div className="h-[220px] overflow-hidden rounded-[22px] group">
                            <img
                                src="/1.jpg"
                                alt="Travel"
                                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                            />
                        </div>

                        <div className="h-[220px] overflow-hidden rounded-[22px] group">
                            <img
                                src="/1.jpg"
                                alt="Travel"
                                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                            />
                        </div>

                        <div className="w-full col-span-2 h-[220px] overflow-hidden rounded-[22px] group">
                            <img
                                src="/1.jpg"
                                alt="Travel"
                                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                            />
                        </div>
                    </div>
                </div>
            </section>

            <div className="max-w-[1920px] mx-auto px-4 md:px-8 2xl:px-16 py-10 space-y-12">
                {/* Filter Section */}
                <div className="flex flex-wrap items-center gap-2">
                    {FILTERS.map((filter) => {
                        const isActive = activeFilter === filter.key;
                        const href =
                            filter.key === "all" ? "/" : `/?type=${filter.key}`;

                        return (
                            <Link
                                key={filter.key}
                                href={href}
                                className={`px-4 py-2 rounded-full text-sm font-semibold border transition-colors ${isActive
                                    ? "bg-[#1A2E05] text-white border-[#1A2E05]"
                                    : "bg-white text-gray-700 border-gray-200 hover:border-[#A1CB35] hover:text-[#1A2E05]"
                                    }`}
                            >
                                {filter.label}
                            </Link>
                        );
                    })}
                </div>

                {/* Vehicles */}
                {showVehicles && (
                    <section className="space-y-4">
                        <div className="flex items-center justify-between">
                            <h2 className="text-3xl font-bold text-[#1A2E05]">Vehicles</h2>
                            <Link
                                href="/vehicle"
                                className="text-xs font-semibold text-[#5F8314] hover:underline"
                            >
                                See all →
                            </Link>
                        </div>

                        {!result.ok && (
                            <p className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
                                {result.error}
                            </p>
                        )}

                        {result.ok && result.listings.length === 0 && (
                            <div className="p-10 text-center rounded-2xl border border-dashed border-gray-300 bg-white text-sm text-gray-500">
                                No vehicles match your filters right now.
                            </div>
                        )}

                        {result.ok && result.listings.length > 0 && (
                            <div className="w-full grid grid-cols-1 md:grid-cols-4 gap-3">
                                {result.listings.map((item) => (
                                    <Card
                                        key={item.$id}
                                        item={item}
                                        userRole={"user"}
                                        defaultName={item.authorId}
                                    />
                                ))}
                            </div>
                        )}
                    </section>
                )}

                {/* Hotels */}
                {showHotels && (
                    <section className="space-y-4">
                        <div className="flex items-center justify-between">
                            <h2 className="text-3xl font-bold text-[#1A2E05]">Hotels</h2>
                            <Link
                                href="/hotel"
                                className="text-xs font-semibold text-[#5F8314] hover:underline"
                            >
                                See all →
                            </Link>
                        </div>

                        {hresult.hotels.length === 0 ? (
                            <div className="p-10 text-center rounded-2xl border border-dashed border-gray-300 bg-white text-sm text-gray-500">
                                No hotels available right now.
                            </div>
                        ) : (
                            <div className="w-full grid grid-cols-1 md:grid-cols-4 gap-3">
                                {hresult.hotels.map((item) => (
                                    <HotelCard key={item.$id} item={item} userRole="user" />
                                ))}
                            </div>
                        )}
                    </section>
                )}

                {/* Tour Packages */}
                {showAgencies && (
                    <section className="space-y-4">
                        <div className="flex items-center justify-between">
                            <h2 className="text-3xl font-bold text-[#1A2E05]">
                                Tour Packages
                            </h2>
                            <Link
                                href="/agency"
                                className="text-xs font-semibold text-[#5F8314] hover:underline"
                            >
                                See all →
                            </Link>
                        </div>

                        {PPresult.packages.length === 0 ? (
                            <div className="p-10 text-center rounded-2xl border border-dashed border-gray-300 bg-white text-sm text-gray-500">
                                No tour packages available right now.
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                                {PPresult.packages.map((pkg) => {
                                    const soldOut = Number(pkg.availableSeats ?? 0) <= 0;

                                    return (
                                        <Link
                                            key={pkg.$id}
                                            href={`/agency/${pkg.$id}`}
                                            className="w-full group bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm hover:shadow-lg hover:border-[#A1CB35]/60 transition-all duration-300 flex flex-col justify-between"
                                        >
                                            <div>
                                                {/* Cover Image */}
                                                <div className="relative">
                                                    {pkg.coverImageUrl ? (
                                                        <img
                                                            src={pkg.coverImageUrl}
                                                            alt={pkg.title}
                                                            className="w-full h-48 object-cover"
                                                        />
                                                    ) : (
                                                        <div className="w-full h-48 bg-gray-100 flex items-center justify-center text-gray-400">
                                                            <Compass size={32} />
                                                        </div>
                                                    )}

                                                    <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-white/95 text-[#1A2E05] capitalize shadow-sm">
                                                        {pkg.category}
                                                    </span>

                                                    {soldOut && (
                                                        <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-red-600 text-white shadow-sm">
                                                            Sold Out
                                                        </span>
                                                    )}
                                                </div>

                                                {/* Body */}
                                                <div className="p-4 space-y-3">
                                                    <div className="space-y-1">
                                                        <h3 className="font-bold text-base text-gray-900 line-clamp-1">
                                                            {pkg.title}
                                                        </h3>
                                                        <p className="inline-flex items-center gap-1 text-xs text-gray-600">
                                                            <MapPin
                                                                size={13}
                                                                className="text-[#5F8314] shrink-0"
                                                            />
                                                            {pkg.departureCity} → {pkg.destination}
                                                        </p>
                                                    </div>

                                                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-gray-500">
                                                        <span className="inline-flex items-center gap-1">
                                                            <Calendar size={13} />
                                                            {pkg.durationDays} Day(s)
                                                            {pkg.startDate ? ` • ${pkg.startDate}` : ""}
                                                        </span>
                                                        <span className="inline-flex items-center gap-1">
                                                            <User size={13} />
                                                            {pkg.availableSeats} left
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Footer */}
                                            <div className="px-4 py-3 border-t border-gray-100 bg-gray-50/70 flex items-center justify-between gap-3">
                                                <div>
                                                    <p className="text-[10px] text-gray-400 uppercase font-medium">
                                                        Per Person
                                                    </p>
                                                    <p className="text-base font-bold text-[#1A2E05]">
                                                        ৳{Number(pkg.pricePerPerson ?? 0).toLocaleString()}
                                                    </p>
                                                </div>
                                                <span className="text-xs font-semibold text-[#5F8314] group-hover:underline">
                                                    View →
                                                </span>
                                            </div>
                                        </Link>
                                    );
                                })}
                            </div>
                        )}
                    </section>
                )}
            </div>
        </main>
    );
}