import Link from "next/link";
import { revalidatePath } from "next/cache";
import { Query } from "node-appwrite";
import { RequestStatusButtons } from "@//components/driver/ListingActions";
import { getDriverBookingRequests } from "@//app/actions/bookingActions";
import { getUserByAuthorId } from "@//app/actions/usersListings";
import { createAdminClient } from "@//lib/appwrite";
import { getSession } from "@//lib/auth";
import { CalendarDays, Car, CarIcon, Mail, MapPin, Phone, Route, Users } from "lucide-react";

// export const dynamic = "force-dynamic";

type DriverListingDoc = {
    $id: string;
    authorId?: string;
    vehicleType?: string;
    vehicleModel?: string;
    pickupPoint?: string;
    endPoint?: string;
    availableDate?: string;
    availableSeats?: number;
    totalSeats?: number;
    perSeatPrice?: number;
    fullCarPrice?: number;
    price?: number;
    imageUrl?: string;
};

function getDriverListingsConfig() {
    return {
        databaseId:
            process.env.APPWRITE_DATABASE_ID ||
            process.env.NEXT_PUBLIC_APPWRITE_DATABASE_ID!,
        listingsId:
            process.env.APPWRITE_DRIVER_LISTINGS_COLLECTION_ID ||
            process.env.NEXT_PUBLIC_APPWRITE_DRIVER_LISTINGS_COLLECTION_ID!,
    };
}

export default async function MyListingsPage() {
    const session = await getSession();
    const driverId =
        (session as { authorId?: string; userId?: string } | null)?.authorId ??
        (session as { authorId?: string; userId?: string } | null)?.userId ??
        null;

    const { databaseId, listingsId } = getDriverListingsConfig();
    const { databases } = await createAdminClient();

    // 1. Fetch driver's own listings and incoming requests in parallel
    const [listingsResult, reqResult] = await Promise.all([
        (async () => {
            if (!driverId) {
                return { ok: false as const, error: "Please sign in.", listings: [] as DriverListingDoc[] };
            }
            try {
                const res = await databases.listDocuments(databaseId, listingsId, [
                    Query.equal("authorId", driverId),
                    Query.orderDesc("$createdAt"),
                ]);
                return {
                    ok: true as const,
                    listings: res.documents as unknown as DriverListingDoc[],
                };
            } catch (err) {
                return {
                    ok: false as const,
                    error: err instanceof Error ? err.message : "Failed to load listings.",
                    listings: [] as DriverListingDoc[],
                };
            }
        })(),
        getDriverBookingRequests(),
    ]);

    const vehicleRequests = reqResult.ok
        ? reqResult.requests.filter((r) => r.listingType !== "hotel")
        : [];

    // Build in-memory map of driver's listings
    const listingMap = new Map<string, DriverListingDoc>();
    if (listingsResult.ok) {
        for (const item of listingsResult.listings) {
            listingMap.set(item.$id, item);
        }
    }

    // Deduplicate customer lookups
    const uniqueCustomerIds = Array.from(
        new Set(vehicleRequests.map((r) => String(r.customerId ?? "")).filter(Boolean))
    );
    const customerEntries = await Promise.all(
        uniqueCustomerIds.map(async (id) => {
            try {
                const user = await getUserByAuthorId(id);
                return [id, user] as const;
            } catch {
                return [id, null] as const;
            }
        })
    );
    const customerMap = new Map(customerEntries);

    const enrichedRequests = vehicleRequests.map((req) => ({
        ...req,
        customer: customerMap.get(String(req.customerId ?? "")) ?? null,
        listing: listingMap.get(String(req.listingId ?? "")) ?? null,
    }));

    // Inline server action to delete a listing
    async function handleDelete(formData: FormData) {
        "use server";
        const id = String(formData.get("id") ?? "");
        if (!id || !driverId) return;

        const cfg = getDriverListingsConfig();
        const admin = await createAdminClient();
        await admin.databases.deleteDocument(cfg.databaseId, cfg.listingsId, id);

        revalidatePath("/driver/dashboard");
        revalidatePath("/vehicle");
    }

    return (
        <main className="w-full max-w-[1920px] mx-auto px-4 md:px-8 2xl:px-16 py-8 space-y-8">
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold text-[#1A2E05]">Driver Dashboard</h1>
                <Link
                    href="/driver/form"
                    className="px-4 py-2 rounded-xl bg-[#A1CB35] text-[#1A2E05] text-sm font-semibold hover:bg-[#91b82e]"
                >
                    + New Listing
                </Link>
            </div>

            {/* Section 1: My Vehicle Listings */}
            <section className="space-y-4">
                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-bold text-[#1A2E05]">My Vehicle Listings</h2>
                    {listingsResult.ok && listingsResult.listings.length > 0 && (
                        <span className="text-xs font-medium text-gray-500">
                            {listingsResult.listings.length} Listing(s)
                        </span>
                    )}
                </div>

                {!listingsResult.ok && (
                    <p className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
                        {listingsResult.error}
                    </p>
                )}

                {listingsResult.ok && listingsResult.listings.length === 0 && (
                    <div className="p-8 text-center rounded-2xl border border-dashed border-gray-300 bg-white">
                        <p className="text-gray-600 text-sm">
                            You haven&apos;t posted any vehicles yet.
                        </p>
                        <Link
                            href="/driver/form"
                            className="inline-block mt-3 text-sm font-semibold text-[#5F8314] hover:underline"
                        >
                            Post your first vehicle
                        </Link>
                    </div>
                )}

                {listingsResult.ok && listingsResult.listings.length > 0 && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                        {listingsResult.listings.map((item, index) => {
                            const price = Number(
                                item.perSeatPrice ?? item.fullCarPrice ?? item.price ?? 0
                            );
                            const availableSeats = Number(item.availableSeats ?? 0);
                            const totalSeats = Number(item.totalSeats ?? availableSeats);

                            return (
                                <div
                                    key={item.$id}
                                    className="rounded-2xl border border-gray-200 bg-white shadow-sm overflow-hidden flex flex-col justify-between"
                                >
                                    <div>
                                        {item.imageUrl ? (
                                            <img
                                                src={item.imageUrl}
                                                alt={`${item.pickupPoint ?? ""} to ${item.endPoint ?? ""}`}
                                                className="w-full h-40 object-cover"
                                            />
                                        ) : (
                                            <div className="w-full h-40 bg-gray-100 flex items-center justify-center text-gray-400">
                                                <Car size={28} />
                                            </div>
                                        )}

                                        <div className="p-4 space-y-2 text-sm">
                                            <div className="flex flex-col">
                                                <p className="text-[10px] text-blue-500 font-medium">
                                                    Created At 
                                                </p>
                                                <p className="text-xs font-semibold text-blue-400">
                                                    {new Date(item.$createdAt).toLocaleString("en-BD", {
                                                        day: "2-digit",
                                                        month: "short",
                                                        year: "numeric",
                                                        hour: "2-digit",
                                                        minute: "2-digit",
                                                        hour12: true,
                                                    })}
                                                </p>
                                            </div>
                                            <div className="space-y-2 flex w-full justify-between items-center">
                                                <div className="flex items-center gap-3">
                                                    <div className="min-w-0 flex-1">
                                                        <p className="text-xs text-gray-500 mb-0.5">Pickup Point</p>
                                                        <h2 className="font-semibold text-sm leading-tight text-gray-900 capitalize truncate">
                                                            {item.pickupPoint}
                                                        </h2>
                                                    </div>
                                                </div>
                                                <div className="w-[80%] flex justify-between items-center px-6">
                                                    <span className="w-3 h-3 rounded-full bg-[#A1CB35] ring-4 ring-[#A1CB35]/15 shrink-0" />
                                                    <div className="w-[80%] h-[1px] bg-gray-300" />
                                                    <span className="w-3 h-3 rounded-full bg-gray-800 ring-4 ring-gray-200 shrink-0" />
                                                </div>


                                                <div className="flex items-center gap-3">
                                                    <div className="min-w-0 flex-1">
                                                        <p className="text-xs text-gray-500 mb-0.5">Destination</p>
                                                        <h2 className="font-semibold text-sm leading-tight text-gray-900 capitalize truncate">
                                                            {item.endPoint}
                                                        </h2>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="flex justify-between items-center capitalize">
                                                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#DCE8C9] bg-[#F7FAF2] px-3 py-1.5 text-sm text-[#5F8314] font-medium">
                                                    <CarIcon size={14} />
                                                    <p className="text-xs text-gray-500">
                                                        {[item.vehicleType, item.vehicleModel]
                                                            .filter(Boolean)
                                                            .join(" • ") || "Vehicle"}
                                                    </p>
                                                </span>
                                                <span className="text-lg font-semibold text-gray-900 whitespace-nowrap">
                                                    ৳{price.toLocaleString()}

                                                </span>
                                            </div>

                                            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#DCE8C9] bg-[#F7FAF2] px-3 py-1.5 text-sm text-[#5F8314] font-medium">
                                                <p className="text-xs text-gray-500">
                                                    Available Seats  {availableSeats}
                                                </p>
                                            </span>
                                            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#DCE8C9] bg-[#F7FAF2] px-3 py-1.5 text-sm text-[#5F8314] font-medium">
                                                <p className="text-xs text-gray-500">
                                                    Total Seats  {totalSeats}
                                                </p>
                                            </span>


                                            {item.availableDate && (
                                                <div className="shrink-0 inline-flex items-center gap-2 rounded-xl bg-blue-50 px-3 py-2">
                                                    <CalendarDays size={15} className="text-blue-600" />
                                                    <div>
                                                        <p className="text-[10px] text-blue-500 font-medium">
                                                            Available Date ON
                                                        </p>
                                                        <p className="text-xs font-semibold text-blue-700">
                                                            {new Date(item.availableDate).toLocaleString("en-BD", {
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
                                            )}
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2 px-4 py-3 border-t border-gray-100 bg-gray-50/70">
                                        <Link
                                            href={`/driver/form?id=${item.$id}`}
                                            className="flex-1 text-center px-3 py-1.5 rounded-lg text-xs font-semibold border border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
                                        >
                                            Edit
                                        </Link>

                                        <form action={handleDelete}>
                                            <input type="hidden" name="id" value={item.$id} />
                                            <button
                                                type="submit"
                                                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-red-50 text-red-700 hover:bg-red-100 cursor-pointer"
                                            >
                                                Delete
                                            </button>
                                        </form>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </section>

            {/* Section 2: Incoming Booking Requests */}
            <section className="space-y-4 pt-6 border-t border-gray-200">
                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-bold text-[#1A2E05]">
                        Incoming Booking Requests
                    </h2>
                    {reqResult.ok && enrichedRequests.length > 0 && (
                        <span className="text-xs font-medium text-gray-500">
                            {enrichedRequests.length} Requests
                        </span>
                    )}
                </div>

                {!reqResult.ok && (
                    <p className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
                        {reqResult.error}
                    </p>
                )}

                {reqResult.ok && enrichedRequests.length === 0 && (
                    <div className="p-8 text-center rounded-2xl border border-dashed border-gray-300 bg-white text-sm text-gray-500">
                        No booking requests yet.
                    </div>
                )}

                {reqResult.ok && enrichedRequests.length > 0 && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {enrichedRequests.map((req) => {
                            const pickupPoint = req.listing?.pickupPoint || "Pickup not set";
                            const endPoint = req.listing?.endPoint || "Destination not set";
                            const availableDate = req.listing?.availableDate || "";

                            return (
                                <div
                                    key={req.$id}
                                    className="w-full flex flex-col justify-between rounded-2xl border border-gray-200 bg-white shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden"
                                >
                                    <div className="p-4 sm:p-5 space-y-4">
                                        {/* Customer Information */}
                                        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                                            <div className="min-w-0 space-y-2">
                                                <h3 className="text-base font-semibold text-gray-900 capitalize">
                                                    {req.customer?.name || req.customerName}
                                                </h3>

                                                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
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
                                                            timeZone: "Asia/Dhaka",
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

                                        <div className="border-t border-gray-100" />

                                        {/* Booking Information */}
                                        <div className="space-y-3">
                                            <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                                                Booking Information
                                            </p>

                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                                {/* Route */}
                                                <div className="sm:col-span-2 flex items-start gap-2.5 rounded-xl bg-gray-50 p-3">
                                                    <Route size={17} className="text-gray-500 mt-0.5 shrink-0" />
                                                    <div className="min-w-0">
                                                        <p className="text-[10px] text-gray-400 font-medium">
                                                            ROUTE
                                                        </p>
                                                        <p className="text-sm text-gray-700 font-medium capitalize">
                                                            {pickupPoint} → {endPoint}
                                                        </p>
                                                    </div>
                                                </div>

                                                {/* Trip Date */}
                                                <div className="flex items-start gap-2.5 rounded-xl bg-gray-50 p-3">
                                                    <CalendarDays size={17} className="text-gray-500 mt-0.5 shrink-0" />
                                                    <div>
                                                        <p className="text-[10px] text-gray-400 font-medium">
                                                            AVAILABLE DATE
                                                        </p>
                                                        <p className="text-sm text-gray-700 font-medium">
                                                            {availableDate || "Not specified"}
                                                        </p>
                                                    </div>
                                                </div>

                                                {/* Seats */}
                                                <div className="flex items-start gap-2.5 rounded-xl bg-gray-50 p-3">
                                                    <Users size={17} className="text-gray-500 mt-0.5 shrink-0" />
                                                    <div>
                                                        <p className="text-[10px] text-gray-400 font-medium">
                                                            SEATS REQUESTED
                                                        </p>
                                                        <p className="text-sm text-gray-700 font-medium">
                                                            {req.seatsRequested} Seat(s)
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Customer Note */}
                                        {req.note && (
                                            <>
                                                <div className="border-t border-gray-100" />
                                                <div className="rounded-xl bg-amber-50/70 border border-amber-100 p-3">
                                                    <p className="text-[10px] font-semibold uppercase tracking-wider text-amber-700 mb-1">
                                                        Customer Note
                                                    </p>
                                                    <p className="text-sm text-gray-600 italic">
                                                        &ldquo;{req.note}&rdquo;
                                                    </p>
                                                </div>
                                            </>
                                        )}
                                    </div>

                                    {/* Actions */}
                                    <div className="flex justify-end items-center border-t border-gray-100 bg-gray-50/70 px-4 sm:px-5 py-3">
                                        <RequestStatusButtons
                                            requestId={req.$id}
                                            status={req.status}
                                        />
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </section>
        </main>
    );
}