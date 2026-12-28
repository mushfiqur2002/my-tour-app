import Link from "next/link";
import { getAllHotels } from "@//app/actions/hotelActions";
import HotelCard from "@//components/hotel/HotelCard";

type PageProps = {
    searchParams: Promise<{
        location?: string;
        roomType?: string;
        maxPrice?: string;
        guests?: string;
    }>;
};

export default async function HotelPage({ searchParams }: PageProps) {
    const params = await searchParams;
    const locationQuery = (params.location ?? "").trim().toLowerCase();
    const roomTypeQuery = (params.roomType ?? "").trim().toLowerCase();
    const maxPrice = params.maxPrice ? Number(params.maxPrice) : null;
    const minGuests = params.guests ? Number(params.guests) : null;

    const result = await getAllHotels();

    const filteredHotels = result.ok
        ? result.hotels.filter((hotel) => {
            if (
                locationQuery &&
                !`${hotel.location ?? ""} ${hotel.hotelName ?? ""} ${hotel.roomTitle ?? ""}`
                    .toLowerCase()
                    .includes(locationQuery)
            ) {
                return false;
            }
            if (
                roomTypeQuery &&
                String(hotel.roomType ?? "").toLowerCase() !== roomTypeQuery
            ) {
                return false;
            }
            if (
                maxPrice !== null &&
                Number.isFinite(maxPrice) &&
                Number(hotel.pricePerNight ?? 0) > maxPrice
            ) {
                return false;
            }
            if (
                minGuests !== null &&
                Number.isFinite(minGuests) &&
                Number(hotel.maxGuests ?? 0) < minGuests
            ) {
                return false;
            }
            return true;
        })
        : [];

    return (
        <main className="w-full max-w-[1920px] mx-auto px-4 md:px-8 2xl:px-16 py-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-[#1A2E05]">
                        Available Hotels &amp; Rooms
                    </h1>
                    <p className="text-sm text-gray-500">
                        Browse rooms, filter by location or budget, and send a booking request.
                    </p>
                </div>

                {(locationQuery || roomTypeQuery || maxPrice !== null || minGuests !== null) && (
                    <Link
                        href="/hotel"
                        className="text-xs font-semibold text-[#5F8314] hover:underline"
                    >
                        Clear filters
                    </Link>
                )}
            </div>

            {/* Filter Bar (submits to URL searchParams) */}
            <form
                method="GET"
                action="/hotel"
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 bg-white p-4 rounded-2xl border border-gray-200"
            >
                <input
                    name="location"
                    defaultValue={params.location ?? ""}
                    placeholder="Search city or hotel..."
                    className="px-3 py-2 rounded-xl border border-gray-200 text-sm"
                />

                <select
                    name="roomType"
                    defaultValue={params.roomType ?? ""}
                    className="px-3 py-2 rounded-xl border border-gray-200 text-sm bg-white"
                >
                    <option value="">All room types</option>
                    <option value="standard">Standard</option>
                    <option value="deluxe">Deluxe</option>
                    <option value="suite">Suite</option>
                    <option value="family">Family</option>
                </select>

                <input
                    name="maxPrice"
                    type="number"
                    min={0}
                    defaultValue={params.maxPrice ?? ""}
                    placeholder="Max price / night"
                    className="px-3 py-2 rounded-xl border border-gray-200 text-sm"
                />

                <input
                    name="guests"
                    type="number"
                    min={1}
                    defaultValue={params.guests ?? ""}
                    placeholder="Min guests"
                    className="px-3 py-2 rounded-xl border border-gray-200 text-sm"
                />

                <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-[#A1CB35] text-[#1A2E05] text-sm font-semibold hover:bg-[#91b82e] cursor-pointer"
                >
                    Filter
                </button>
            </form>

            {!result.ok && (
                <p className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
                    {result.error}
                </p>
            )}

            {result.ok && filteredHotels.length === 0 && (
                <div className="p-8 text-center rounded-2xl border border-dashed border-gray-300 bg-white text-sm text-gray-500">
                    No hotels match your current filters.
                </div>
            )}

            {result.ok && filteredHotels.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-">
                    {filteredHotels.map((item) => (
                        <HotelCard key={item.$id} item={item} userRole="user" />
                    ))}
                </div>
            )}
        </main>
    );
}