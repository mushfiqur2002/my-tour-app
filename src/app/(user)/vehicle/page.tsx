import {
    getAllVehicleListings,
    getMyPlannedListingIds,
} from "@//app/actions/vehicleActions";
import { getSession } from "@//lib/auth";
import Card from "@//components/driver/Card";

type PageProps = {
    searchParams: Promise<{
        q?: string;
        vehicleType?: string;
        bookingType?: string;
        hasAC?: string;
    }>;
};

export default async function VehiclePage({ searchParams }: PageProps) {
    const filters = await searchParams;
    const [result] = await Promise.all([
        getAllVehicleListings(filters),
        getMyPlannedListingIds(),
        getSession(),
    ]);

    console.log()
    const session = await getSession();
    const userRole = session?.role ?? "user";

    // const plannedSet = new Set(plannedIds);
    // const defaultName = (session as { name?: string } | null)?.name ?? "";

    return (
        <main className="max-w-6xl mx-auto px-4 py-8 space-y-6">
            <div className="space-y-1">
                <h1 className="text-2xl font-bold text-[#1A2E05]">Available Vehicles</h1>
                <p className="text-sm text-gray-500">
                    Browse routes, send booking requests, or save vehicles to your trip plan.
                </p>
            </div>

            {/* Filter Bar (URL searchParams) */}
            <form
                method="GET"
                className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3 p-4 rounded-2xl border border-gray-200 bg-white"
            >
                <input
                    name="q"
                    defaultValue={filters.q ?? ""}
                    placeholder="Pickup or destination..."
                    className="px-3 py-2 rounded-xl border border-gray-200 text-sm md:col-span-2"
                />
                <select
                    name="vehicleType"
                    defaultValue={filters.vehicleType ?? "all"}
                    className="px-3 py-2 rounded-xl border border-gray-200 text-sm"
                >
                    <option value="all">All Vehicles</option>
                    <option value="microbus">Microbus</option>
                    <option value="sedan">Sedan</option>
                    <option value="suv">SUV</option>
                </select>
                <select
                    name="bookingType"
                    defaultValue={filters.bookingType ?? "all"}
                    className="px-3 py-2 rounded-xl border border-gray-200 text-sm"
                >
                    <option value="all">All Booking Types</option>
                    <option value="both">Full Car & Per Seat</option>
                    <option value="full_car">Full Car Only</option>
                    <option value="per_seat">Per Seat Only</option>
                </select>
                <div className="flex gap-2">
                    <select
                        name="hasAC"
                        defaultValue={filters.hasAC ?? "all"}
                        className="flex-1 px-3 py-2 rounded-xl border border-gray-200 text-sm"
                    >
                        <option value="all">AC / Non-AC</option>
                        <option value="true">AC Only</option>
                        <option value="false">Non-AC</option>
                    </select>
                    <button
                        type="submit"
                        className="px-4 py-2 rounded-xl bg-[#A1CB35] text-[#1A2E05] text-sm font-semibold hover:bg-[#91b82e] cursor-pointer"
                    >
                        Filter
                    </button>
                </div>
            </form>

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
                <div className="w-full grid grid-cols-1 md:grid-cols-3 gap-3">
                    {result.listings.map((item) => (

                        <Card
                            key={item.$id}
                            item={item}
                            userRole={userRole}
                            defaultName={item.authorId}
                        />
                    ))}
                </div>
            )}
        </main>
    );
}