import Link from "next/link";
import { getMyHotels } from "@//app/actions/hotelActions";
import HotelCard from "@//components/hotel/HotelCard";
import { RequestStatusButtons } from "@//components/driver/ListingActions";
import { getDriverBookingRequests } from "@//app/actions/bookingActions";
import { getUserByAuthorId } from "@//app/actions/usersListings";
import { getHotelListingById } from "@//app/actions/hotelierListing";
import { BedDouble, CalendarDays, LocateIcon, Mail, MapPin, Phone } from "lucide-react";

export default async function HotelDashboardPage() {
    const [result, reqResult] = await Promise.all([
        getMyHotels(),
        getDriverBookingRequests(),
    ]);

    const hotelRequests = reqResult.ok
        ? reqResult.requests.filter((r) => r.listingType === "hotel")
        : [];

    const requestsWithCustomers = await Promise.all(
        hotelRequests.map(async (req) => {
            const customer = await getUserByAuthorId(req.customerId);
            const list = await getHotelListingById(req.listingId
            )

            return {
                ...req,
                customer,
                list
            };
        })
    );
    console.log('hello', requestsWithCustomers)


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
                <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    {result.hotels.map((item) => (
                        <HotelCard key={item.$id} item={item} userRole="hotelier" />
                    ))}
                </div>
            )}

            {/* Incoming Hotel Booking Requests */}
            <section className="space-y-4 pt-6 border-t border-gray-200">

                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-bold text-[#1A2E05]">
                        Incoming Hotel Requests
                    </h2>
                    {reqResult.ok && hotelRequests.length > 0 && (
                        <span className="text-xs font-medium text-gray-500">
                            {hotelRequests.length} Requests
                        </span>
                    )}
                </div>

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
                    <div className="space-y-3 grid  md:grid-cols-2 lg:grid-cols-3 gap-3">
                        {requestsWithCustomers.map((req) => (

                            <div
                                key={req.$id}
                                className="w-fit rounded-2xl border border-gray-200 bg-white shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden"
                            >
                                <div className="p-4 sm:p-5 space-y-4">

                                    {/* Customer Information */}
                                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">

                                        <div className="min-w-0 space-y-2">
                                            <h3 className="text-base font-semibold text-gray-900 capitalize">
                                                {req?.customer?.name || req.customerName}
                                            </h3>

                                            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                                                <span className="inline-flex items-center gap-1.5 text-xs text-gray-500">
                                                    <Phone size={14} />
                                                    {req.customerPhone}
                                                </span>

                                                {req.customer?.email && (
                                                    <span className="inline-flex items-center gap-1.5 text-xs text-gray-500 break-all">
                                                        <Mail size={14} />
                                                        {req.customer.email}
                                                    </span>
                                                )}
                                            </div>
                                        </div>

                                        {/* Request Date */}
                                        <div className="shrink-0 inline-flex items-center gap-2 rounded-xl bg-blue-50 px-3 py-2">
                                            <CalendarDays size={15} className="text-blue-600" />

                                            <div>
                                                <p className="text-[10px] text-blue-500 font-medium">
                                                    REQUESTED ON
                                                </p>
                                                <p className="text-xs font-semibold text-blue-700">
                                                    {new Date(req.$createdAt).toLocaleString("en-BD", {
                                                        day: "2-digit",
                                                        month: "short",
                                                        year: "numeric",
                                                        hour: "2-digit",
                                                        minute: "2-digit",
                                                        hour12: true,
                                                    })}
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Divider */}
                                    <div className="border-t border-gray-100" />

                                    {/* Booking Information */}
                                    <div className="space-y-3">
                                        <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                                            Booking Information
                                        </p>

                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">

                                            {/* Hotel Address */}
                                            <div className="flex items-start gap-2.5 rounded-xl bg-gray-50 p-3">
                                                <LocateIcon size={17} className="text-gray-500 mt-0.5 shrink-0" />
                                                <div className="min-w-0">
                                                    <p className="text-[10px] text-gray-400 font-medium">
                                                        HOTEL ADDRESS
                                                    </p>
                                                    <p className="text-sm text-gray-700 font-medium">
                                                        {req.list.hotel.address}
                                                    </p>
                                                </div>
                                            </div>

                                            {/* Hotel Location */}
                                            <div className="flex items-start gap-2.5 rounded-xl bg-gray-50 p-3">
                                                <MapPin size={17} className="text-gray-500 mt-0.5 shrink-0" />
                                                <div className="min-w-0">
                                                    <p className="text-[10px] text-gray-400 font-medium">
                                                        LOCATION
                                                    </p>
                                                    <p className="text-sm text-gray-700 font-medium">
                                                        {req.list.hotel.location}
                                                    </p>
                                                </div>
                                            </div>

                                            {/* Rooms */}
                                            <div className="flex items-start gap-2.5 rounded-xl bg-gray-50 p-3">
                                                <BedDouble size={17} className="text-gray-500 mt-0.5 shrink-0" />
                                                <div>
                                                    <p className="text-[10px] text-gray-400 font-medium">
                                                        ROOMS REQUESTED
                                                    </p>
                                                    <p className="text-sm text-gray-700 font-medium">
                                                        {req.seatsRequested} Room(s)
                                                    </p>
                                                </div>
                                            </div>

                                            {/* Check-in / Check-out */}
                                            {req.checkInDate && req.checkOutDate && (
                                                <div className="flex items-start gap-2.5 rounded-xl bg-gray-50 p-3">
                                                    <CalendarDays size={17} className="text-gray-500 mt-0.5 shrink-0" />
                                                    <div>
                                                        <p className="text-[10px] text-gray-400 font-medium">
                                                            STAY DURATION
                                                        </p>
                                                        <p className="text-sm text-gray-700 font-medium">
                                                            {req.checkInDate} → {req.checkOutDate}
                                                        </p>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                </div>

                                {/* Actions */}
                                <div className="flex justify-end items-center border-t border-gray-100 bg-gray-50/70 px-4 sm:px-5 py-3">
                                    <RequestStatusButtons
                                        requestId={req.$id}
                                        status={req.status}
                                    />
                                </div>
                            </div>

                        ))}
                    </div>
                )}
            </section>

        </main>
    );
}