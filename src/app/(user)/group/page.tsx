import Link from "next/link";
import { getPublicPackages } from "@//app/actions/agencyActions";
import { getUserByAuthorId } from "@//app/actions/usersListings";
import {
    AlertCircle,
    ArrowUpRight,
    CalendarDays,
    Compass,
    MapPin,
    Search,
    Users,
} from "lucide-react";

// export const dynamic = "force-dynamic";

type PageProps = {
    searchParams: Promise<{ q?: string; category?: string }>;
};

const CATEGORIES = [
    { value: "", label: "All Categories" },
    { value: "group", label: "Group Tour" },
    { value: "family", label: "Family" },
    { value: "adventure", label: "Adventure" },
    { value: "honeymoon", label: "Honeymoon" },
];

export default async function PublicAgencyPackagesPage({
    searchParams,
}: PageProps) {
    const { q = "", category = "" } = await searchParams;

    const result = await getPublicPackages({
        search: q,
        category,
    });

    const packages = result.ok ? result.packages : [];

    // Deduplicate agency lookups
    const uniqueAgencyIds = Array.from(
        new Set(packages.map((p) => String(p.authorId ?? "")).filter(Boolean))
    );
    const agencyEntries = await Promise.all(
        uniqueAgencyIds.map(async (id) => {
            try {
                const user = await getUserByAuthorId(id);
                return [id, user] as const;
            } catch {
                return [id, null] as const;
            }
        })
    );
    const agencyMap = new Map(agencyEntries);

    const hasFilters = Boolean(q.trim() || category.trim());

    return (
        <main className="bg-gray-50/70 min-h-screen">
            <div className="max-w-[1920px] w-full mx-auto px-4 md:px-8 2xl:px-16 py-10 space-y-8">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                        <h1 className="text-2xl sm:text-3xl font-bold text-[#1A2E05]">
                            Explore Tour Packages
                        </h1>
                        <p className="text-sm text-gray-500">
                            Browse upcoming group tours, family trips, and adventures from verified agencies.
                        </p>
                    </div>

                    <Link
                        href="/booking"
                        className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border border-gray-200 bg-white text-sm font-semibold text-gray-700 hover:border-[#A1CB35] hover:text-[#526F13] transition-colors"
                    >
                        My Bookings
                    </Link>
                </div>

                {/* Search & Category Filter Bar */}
                <form
                    method="GET"
                    action="/agency"
                    className="bg-white border border-gray-200 rounded-2xl p-4 shadow-sm flex flex-col md:flex-row items-stretch md:items-center gap-3"
                >
                    <div className="relative flex-1">
                        <Search
                            size={16}
                            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                        />
                        <input
                            type="text"
                            name="q"
                            defaultValue={q}
                            placeholder="Search by title, destination, or departure city..."
                            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-[#A1CB35]"
                        />
                    </div>

                    <select
                        name="category"
                        defaultValue={category}
                        className="px-4 py-2.5 rounded-xl border border-gray-200 bg-white text-sm text-gray-700 focus:outline-none focus:border-[#A1CB35]"
                    >
                        {CATEGORIES.map((cat) => (
                            <option key={cat.value} value={cat.value}>
                                {cat.label}
                            </option>
                        ))}
                    </select>

                    <div className="flex items-center gap-2">
                        <button
                            type="submit"
                            className="flex-1 md:flex-none px-5 py-2.5 rounded-xl bg-[#A1CB35] text-[#1A2E05] text-sm font-semibold hover:bg-[#91b82e] transition-colors cursor-pointer"
                        >
                            Filter
                        </button>

                        {hasFilters && (
                            <Link
                                href="/agency"
                                className="px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-50"
                            >
                                Clear
                            </Link>
                        )}
                    </div>
                </form>

                {/* Error */}
                {!result.ok && (
                    <div className="flex items-start gap-3 p-4 rounded-2xl bg-red-50 border border-red-200">
                        <AlertCircle className="w-5 h-5 text-red-500 shrink-0" />
                        <p className="text-sm text-red-700">{result.error}</p>
                    </div>
                )}

                {/* Empty State */}
                {result.ok && packages.length === 0 && (
                    <div className="bg-white rounded-3xl border border-dashed border-gray-300 p-10 sm:p-16 text-center space-y-4">
                        <div className="w-16 h-16 mx-auto rounded-2xl bg-[#A1CB35]/15 flex items-center justify-center">
                            <Compass className="w-8 h-8 text-[#526F13]" />
                        </div>
                        <div className="space-y-1">
                            <h2 className="text-lg font-bold text-gray-900">
                                No tour packages found
                            </h2>
                            <p className="text-sm text-gray-500 max-w-sm mx-auto">
                                {hasFilters
                                    ? "Try clearing your search or choosing a different category."
                                    : "Check back soon for new departures."}
                            </p>
                        </div>
                        {hasFilters && (
                            <Link
                                href="/agency"
                                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#A1CB35] text-[#1A2E05] text-sm font-semibold hover:bg-[#91b82e]"
                            >
                                Show All Packages
                            </Link>
                        )}
                    </div>
                )}

                {/* Packages Grid */}
                {result.ok && packages.length > 0 && (
                    <div className="space-y-4">
                        <div className="flex items-center justify-between">
                            <p className="text-sm font-semibold text-gray-900">
                                Available Packages
                            </p>
                            <span className="text-xs font-medium text-gray-500 bg-white border border-gray-200 px-3 py-1.5 rounded-full">
                                {packages.length} Result(s)
                            </span>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                            {packages.map((pkg) => {
                                const agency = agencyMap.get(String(pkg.authorId ?? "")) ?? null;
                                const soldOut = Number(pkg.availableSeats ?? 0) <= 0;

                                return (
                                    <div
                                        key={pkg.$id}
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
                                                    <h2 className="font-bold text-base text-gray-900 line-clamp-1">
                                                        {pkg.title}
                                                    </h2>
                                                    <p className="inline-flex items-center gap-1 text-xs text-gray-600">
                                                        <MapPin size={13} className="text-[#5F8314] shrink-0" />
                                                        {pkg.departureCity} → {pkg.destination}
                                                    </p>
                                                </div>

                                                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-gray-500">
                                                    <span className="inline-flex items-center gap-1">
                                                        <CalendarDays size={13} />
                                                        {pkg.durationDays} Day(s)
                                                        {pkg.startDate ? ` • ${pkg.startDate}` : ""}
                                                    </span>
                                                    <span className="inline-flex items-center gap-1">
                                                        <Users size={13} />
                                                        {pkg.availableSeats} left
                                                    </span>
                                                </div>

                                                {agency?.name && (
                                                    <p className="text-[11px] text-gray-400 capitalize truncate">
                                                        By {agency.name}
                                                    </p>
                                                )}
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

                                            <Link
                                                href={`/group/${pkg.$id}`}
                                                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#A1CB35] text-[#1A2E05] text-xs font-semibold hover:bg-[#91b82e] transition-colors"
                                            >
                                                View Details
                                                <ArrowUpRight size={14} />
                                            </Link>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}
            </div>
        </main>
    );
}