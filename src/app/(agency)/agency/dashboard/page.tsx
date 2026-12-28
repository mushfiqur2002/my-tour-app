import Link from "next/link";
import { revalidatePath } from "next/cache";
import {
    deletePackage,
    getMyPackages,
    type AgencyPackageDoc,
} from "@//app/actions/agencyActions";
import { getAgencyBookings } from "@//app/actions/agencyBookingActions";
import { getUserByAuthorId } from "@//app/actions/usersListings";
import BookingStatusButtons from "@//components/agency/BookingStatusButtons";
import {
    CalendarDays,
    Compass,
    Mail,
    MapPin,
    Phone,
    Users,
} from "lucide-react";

// export const dynamic = "force-dynamic";

export default async function AgencyDashboardPage() {
    const [packagesResult, bookingsResult] = await Promise.all([
        getMyPackages(),
        getAgencyBookings(),
    ]);

    const packages = packagesResult.ok ? packagesResult.packages : [];
    const bookings = bookingsResult.ok ? bookingsResult.bookings : [];

    // Reuse loaded packages in memory (avoids N+1 lookups)
    const packageMap = new Map<string, AgencyPackageDoc>();
    for (const pkg of packages) {
        packageMap.set(pkg.$id, pkg);
    }

    // Deduplicate customer lookups
    const uniqueCustomerIds = Array.from(
        new Set(bookings.map((b) => String(b.customerId ?? "")).filter(Boolean))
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

    const enrichedBookings = bookings.map((booking) => ({
        ...booking,
        customer: customerMap.get(String(booking.customerId ?? "")) ?? null,
        pkg: packageMap.get(String(booking.packageId ?? "")) ?? null,
    }));

    async function handleDelete(formData: FormData) {
        "use server";
        const id = String(formData.get("id") ?? "");
        if (!id) return;
        await deletePackage(id);
        revalidatePath("/agency/dashboard");
    }

    return (
        <main className="w-full max-w-[1920px] mx-auto px-4 md:px-8 2xl:px-16 py-8 space-y-8">
            <div className="flex items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-[#1A2E05]">
                        Agency Dashboard
                    </h1>
                    <p className="text-sm text-gray-500">
                        Manage your tour packages and incoming traveler bookings.
                    </p>
                </div>
                <Link
                    href="/agency/form"
                    className="px-4 py-2 rounded-xl bg-[#A1CB35] text-[#1A2E05] text-sm font-semibold hover:bg-[#91b82e]"
                >
                    + New Package
                </Link>
            </div>

            {/* Section 1: My Tour Packages */}
            <section className="space-y-4">
                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-bold text-[#1A2E05]">
                        My Tour Packages
                    </h2>
                    {packagesResult.ok && packages.length > 0 && (
                        <span className="text-xs font-medium text-gray-500">
                            {packages.length} Package(s)
                        </span>
                    )}
                </div>

                {!packagesResult.ok && (
                    <p className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
                        {packagesResult.error}
                    </p>
                )}

                {packagesResult.ok && packages.length === 0 && (
                    <div className="p-8 text-center rounded-2xl border border-dashed border-gray-300 bg-white">
                        <p className="text-gray-600 text-sm">
                            You haven&apos;t published any tour packages yet.
                        </p>
                        <Link
                            href="/agency/form"
                            className="inline-block mt-3 text-sm font-semibold text-[#5F8314] hover:underline"
                        >
                            Create your first package
                        </Link>
                    </div>
                )}

                {packagesResult.ok && packages.length > 0 && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                        {packages.map((pkg) => (
                            <div
                                key={pkg.$id}
                                className="w-full rounded-2xl border border-gray-200 bg-white shadow-sm overflow-hidden flex flex-col justify-between"
                            >
                                <div>
                                    {pkg.coverImageUrl ? (
                                        <img
                                            src={pkg.coverImageUrl}
                                            alt={pkg.title}
                                            className="w-full h-40 object-cover"
                                        />
                                    ) : (
                                        <div className="w-full h-40 bg-gray-100 flex items-center justify-center text-gray-400">
                                            <Compass size={28} />
                                        </div>
                                    )}

                                    <div className="p-4 space-y-2 text-sm">
                                        <p className="font-bold text-gray-900 line-clamp-1">
                                            {pkg.title}
                                        </p>
                                        <p className="text-xs text-gray-500">
                                            {pkg.departureCity} → {pkg.destination} •{" "}
                                            <span className="capitalize">{pkg.category}</span>
                                        </p>
                                        <div className="flex items-center justify-between pt-1 text-xs text-gray-600">
                                            <span className="font-semibold text-[#1A2E05]">
                                                ৳{Number(pkg.pricePerPerson ?? 0).toLocaleString()}/person
                                            </span>
                                            <span>
                                                {pkg.availableSeats}/{pkg.totalSeats} seats left
                                            </span>
                                        </div>
                                        {(pkg.startDate || pkg.endDate) && (
                                            <p className="text-xs text-gray-500">
                                                {pkg.startDate || "TBD"} → {pkg.endDate || "TBD"}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                <div className="flex items-center gap-2 px-4 py-3 border-t border-gray-100 bg-gray-50/70">
                                    <Link
                                        href={`/agency/form?id=${pkg.$id}`}
                                        className="flex-1 text-center px-3 py-1.5 rounded-lg text-xs font-semibold border border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
                                    >
                                        Edit
                                    </Link>
                                    <Link
                                        href={`/agency/${pkg.$id}`}
                                        className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
                                    >
                                        View
                                    </Link>
                                    <form action={handleDelete}>
                                        <input type="hidden" name="id" value={pkg.$id} />
                                        <button
                                            type="submit"
                                            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-red-50 text-red-700 hover:bg-red-100 cursor-pointer"
                                        >
                                            Delete
                                        </button>
                                    </form>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </section>

            {/* Section 2: Incoming Booking Requests */}
            <section className="space-y-4 pt-6 border-t border-gray-200">
                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-bold text-[#1A2E05]">
                        Incoming Booking Requests
                    </h2>
                    {bookingsResult.ok && enrichedBookings.length > 0 && (
                        <span className="text-xs font-medium text-gray-500">
                            {enrichedBookings.length} Request(s)
                        </span>
                    )}
                </div>

                {!bookingsResult.ok && (
                    <p className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
                        {bookingsResult.error}
                    </p>
                )}

                {bookingsResult.ok && enrichedBookings.length === 0 && (
                    <div className="p-8 text-center rounded-2xl border border-dashed border-gray-300 bg-white text-sm text-gray-500">
                        No tour booking requests yet.
                    </div>
                )}

                {bookingsResult.ok && enrichedBookings.length > 0 && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {enrichedBookings.map((booking) => (
                            <div
                                key={booking.$id}
                                className="w-full flex flex-col justify-between rounded-2xl border border-gray-200 bg-white shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden"
                            >
                                <div className="p-4 sm:p-5 space-y-4">
                                    {/* Customer Info */}
                                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                                        <div className="min-w-0 space-y-1.5">
                                            <h3 className="text-base font-semibold text-gray-900 capitalize">
                                                {booking.customer?.name || booking.customerName}
                                            </h3>
                                            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                                                <span className="inline-flex items-center gap-1.5 text-xs text-gray-500">
                                                    <Phone size={14} />
                                                    {booking.customerPhone}
                                                </span>
                                                {booking.customer?.email && (
                                                    <span className="inline-flex items-center gap-1.5 text-xs text-gray-500 break-all">
                                                        <Mail size={14} />
                                                        {booking.customer.email}
                                                    </span>
                                                )}
                                            </div>
                                        </div>

                                        <div className="shrink-0 inline-flex items-center gap-2 rounded-xl bg-blue-50 px-3 py-2">
                                            <CalendarDays size={15} className="text-blue-600" />
                                            <div>
                                                <p className="text-[10px] text-blue-500 font-medium">
                                                    REQUESTED ON
                                                </p>
                                                <p className="text-xs font-semibold text-blue-700">
                                                    {new Date(booking.$createdAt).toLocaleString(
                                                        "en-BD",
                                                        {
                                                            timeZone: "Asia/Dhaka",
                                                            day: "2-digit",
                                                            month: "short",
                                                            year: "numeric",
                                                            hour: "2-digit",
                                                            minute: "2-digit",
                                                            hour12: true,
                                                        }
                                                    )}
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="border-t border-gray-100" />

                                    {/* Booking Details */}
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                        <div className="sm:col-span-2 flex items-start gap-2.5 rounded-xl bg-gray-50 p-3">
                                            <MapPin
                                                size={17}
                                                className="text-gray-500 mt-0.5 shrink-0"
                                            />
                                            <div className="min-w-0">
                                                <p className="text-[10px] text-gray-400 font-medium">
                                                    TOUR PACKAGE
                                                </p>
                                                <p className="text-sm text-gray-800 font-medium truncate">
                                                    {booking.pkg?.title || "Package deleted"}
                                                </p>
                                                {booking.pkg?.destination && (
                                                    <p className="text-xs text-gray-500">
                                                        {booking.pkg.destination}
                                                        {booking.pkg.startDate
                                                            ? ` • Starts ${booking.pkg.startDate}`
                                                            : ""}
                                                    </p>
                                                )}
                                            </div>
                                        </div>

                                        <div className="flex items-start gap-2.5 rounded-xl bg-gray-50 p-3">
                                            <Users
                                                size={17}
                                                className="text-gray-500 mt-0.5 shrink-0"
                                            />
                                            <div>
                                                <p className="text-[10px] text-gray-400 font-medium">
                                                    TRAVELERS
                                                </p>
                                                <p className="text-sm text-gray-700 font-medium">
                                                    {booking.travelersCount} Person(s)
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex items-start gap-2.5 rounded-xl bg-gray-50 p-3">
                                            <Compass
                                                size={17}
                                                className="text-gray-500 mt-0.5 shrink-0"
                                            />
                                            <div>
                                                <p className="text-[10px] text-gray-400 font-medium">
                                                    TOTAL AMOUNT
                                                </p>
                                                <p className="text-sm text-[#1A2E05] font-semibold">
                                                    ৳{Number(booking.totalAmount ?? 0).toLocaleString()}
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    {booking.note && (
                                        <div className="rounded-xl bg-amber-50/70 border border-amber-100 p-3">
                                            <p className="text-[10px] font-semibold uppercase tracking-wider text-amber-700 mb-1">
                                                Customer Note
                                            </p>
                                            <p className="text-sm text-gray-600 italic">
                                                &ldquo;{booking.note}&rdquo;
                                            </p>
                                        </div>
                                    )}
                                </div>

                                <div className="border-t border-gray-100 bg-gray-50/70 px-4 sm:px-5 py-3">
                                    <BookingStatusButtons
                                        bookingId={booking.$id}
                                        status={booking.status}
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