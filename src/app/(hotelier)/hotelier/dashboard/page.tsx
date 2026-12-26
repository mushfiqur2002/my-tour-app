import Link from "next/link";
import { getMyHotels } from "@//app/actions/hotelActions";
import { getDriverBookingRequests } from "@//app/actions/bookingActions";
import HotelCard from "@//components/hotel/HotelCard";
import { RequestStatusButtons } from "@//components/driver/ListingActions";

export default async function HotelDashboardPage() {
    const [result, reqResult] = await Promise.all([
        getMyHotels(),
        getDriverBookingRequests(),
    ]);

    const hotelRequests = reqResult.ok
        ? reqResult.requests.filter((r) => r.listingType === "hotel")
        : [];

    return (
        <main className="w-full max-w-[1920px] mx-auto px-4 md:px-8 2xl:px-16 py-8 space-y-6">
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold text-[#1A2E05]">My Hotel Listings</h1>
                <Link
                    href="/hotel/form"
                    className="px-4 py-2 rounded-xl bg-[#A1CB35] text-[#1A2E05] text-sm font-semibold hover:bg-[#91b82e]"
                >
                    + New Room
                </Link>
            </div>

            {!result.ok && (
                <p className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
                    {result.error}
                </p>
            )}

            {result.ok && result.hotels.length === 0 && (
                <div className="p-8 text-center rounded-2xl border border-dashed border-gray-300 bg-white">
                    <p className="text-gray-600 text-sm">You haven&apos;t posted any rooms yet.</p>
                    <Link
                        href="/hotel/form"
                        className="inline-block mt-3 text-sm font-semibold text-[#5F8314] hover:underline"
                    >
                        Post your first room
                    </Link>
                </div>
            )}

            {result.ok && result.hotels.length > 0 && (
                <div className="flex flex-wrap gap-4">
                    {result.hotels.map((item) => (
                        <HotelCard key={item.$id} item={item} userRole="hotelier" />
                    ))}
                </div>
            )}

            {/* Incoming Hotel Booking Requests */}
            <section className="space-y-4 pt-6 border-t border-gray-200">
                <h2 className="text-xl font-bold text-[#1A2E05]">Incoming Hotel Requests</h2>

                {!reqResult.ok && (
                    <p className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
                        {reqResult.error}
                    </p>
                )}

                {reqResult.ok && hotelRequests.length === 0 && (
                    <div className="p-8 text-center rounded-2xl border border-dashed border-gray-300 bg-white text-sm text-gray-500">
                        No hotel booking requests yet.
                    </div>
                )}

                {reqResult.ok && hotelRequests.length > 0 && (
                    <div className="space-y-3">
                        {hotelRequests.map((req) => (
                            <div
                                key={req.$id}
                                className="p-4 rounded-2xl border border-gray-200 bg-white flex flex-wrap items-center justify-between gap-4"
                            >
                                <div className="space-y-1 text-sm">
                                    <p className="font-semibold text-gray-900">
                                        {req.customerName} •{" "}
                                        <span className="font-normal text-gray-600">{req.customerPhone}</span>
                                    </p>
                                    <p className="text-gray-600">
                                        Rooms: <span className="font-medium text-gray-900">{req.seatsRequested}</span>
                                        {req.checkInDate && req.checkOutDate && (
                                            <> • {req.checkInDate} → {req.checkOutDate}</>
                                        )}
                                    </p>
                                    {req.note && (
                                        <p className="text-xs text-gray-500 italic">&ldquo;{req.note}&rdquo;</p>
                                    )}
                                </div>

                                <RequestStatusButtons requestId={req.$id} status={req.status} />
                            </div>
                        ))}
                    </div>
                )}
            </section>
        </main>
    );
}