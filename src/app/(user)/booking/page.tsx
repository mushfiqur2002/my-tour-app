import Link from "next/link";
import { getMyBookingRequests } from "@//app/actions/bookingActions";
import {
    Plus,
    CarFront,
    ArrowRight,
    ArrowUpRight,
    UserRound,
    Clock,
    CheckCircle2,
    XCircle,
    AlertCircle,
} from "lucide-react";
import { getUserByAuthorId } from "../../actions/usersListings";

const STATUS_STYLES: Record<string, string> = {
    pending: "bg-amber-100 text-amber-800 border-amber-200",
    accepted: "bg-green-100 text-green-800 border-green-200",
    rejected: "bg-red-100 text-red-700 border-red-200",
};


export default async function BookingsPage() {
    const result = await getMyBookingRequests();
    const driver = await getUserByAuthorId(result.requests[0].driverId)

    console.log(result)
    return (
        <main className="bg-gray-50/70">
            <div className="max-w-[1920px] w-full mx-auto px-4 md:px-8 py-10 space-y-8">

                {/* Page Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                        <div className="flex items-center gap-2">
                            <h1 className="text-2xl sm:text-3xl font-bold text-[#1A2E05]">
                                My Bookings
                            </h1>
                        </div>
                        <p className="text-sm text-gray-500">
                            Manage and track all your vehicle booking requests.
                        </p>
                    </div>

                    <Link
                        href="/vehicle"
                        className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#A1CB35] text-[#1A2E05] text-sm font-semibold hover:bg-[#91b82e] hover:shadow-md transition-all"
                    >
                        <Plus className="w-4 h-4" />
                        Browse Vehicles
                    </Link>
                </div>

                {/* Error */}
                {!result.ok && (
                    <div className="flex items-start gap-3 p-4 rounded-2xl bg-red-50 border border-red-200">
                        <AlertCircle className="w-5 h-5 text-red-500 shrink-0" />
                        <p className="text-sm text-red-700">
                            {result.error}
                        </p>
                    </div>
                )}

                {/* Empty State */}
                {result.ok && result.requests.length === 0 && (
                    <div className="bg-white rounded-3xl border border-dashed border-gray-300 p-10 sm:p-16 text-center space-y-4">
                        <div className="w-16 h-16 mx-auto rounded-2xl bg-[#A1CB35]/15 flex items-center justify-center">
                            <CarFront className="w-8 h-8 text-[#526F13]" />
                        </div>

                        <div className="space-y-1">
                            <h2 className="text-lg font-bold text-gray-900">
                                No bookings yet
                            </h2>
                            <p className="text-sm text-gray-500 max-w-sm mx-auto">
                                You havent sent any booking requests.
                                Find a vehicle and start planning your next trip.
                            </p>
                        </div>

                        <Link
                            href="/vehicle"
                            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#A1CB35] text-[#1A2E05] text-sm font-semibold hover:bg-[#91b82e] transition-colors"
                        >
                            Find a Vehicle
                            <ArrowRight className="w-4 h-4" />
                        </Link>
                    </div>
                )}

                {/* Booking List */}
                {result.ok && result.requests.length > 0 && (
                    <div className="space-y-4">

                        <div className="flex items-center justify-between">
                            <h2 className="font-semibold text-gray-900">
                                Your Requests
                            </h2>
                            <span className="text-xs font-medium text-gray-500 bg-white border border-gray-200 px-3 py-1.5 rounded-full">
                                {result.requests.length} Total
                            </span>
                        </div>

                        <div className="grid grid-cols-1 gap-4">
                            {result.requests.map((req, index) => {
                                const status = req.status ?? "pending";

                                const badgeClass =
                                    STATUS_STYLES[status] ??
                                    "bg-gray-100 text-gray-700 border-gray-200";

                                const statusIcon =
                                    status === "approved"
                                        ? <CheckCircle2 className="w-4 h-4" />
                                        : status === "rejected"
                                            ? <XCircle className="w-4 h-4" />
                                            : <Clock className="w-4 h-4" />;

                                return (
                                    <div
                                        key={req.$id ?? index}
                                        className="w-full max-w-[350px] group bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm hover:shadow-lg hover:border-[#A1CB35]/60 transition-all duration-300"
                                    >
                                        <div className="p-5 sm:p-6 space-y-5">

                                            {/* Card Header */}
                                            <div className="flex flex-wrap items-center justify-between gap-3">
                                                <div className="flex items-center gap-2">
                                                    <span className="w-9 h-9 rounded-xl bg-[#A1CB35]/15 flex items-center justify-center">
                                                        <CarFront className="w-5 h-5 text-[#526F13]" />
                                                    </span>
                                                    <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                                                        Booking Request
                                                    </span>
                                                </div>

                                                <span
                                                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border capitalize ${badgeClass}`}
                                                >
                                                    {statusIcon}
                                                    {status}
                                                </span>
                                            </div>

                                            {/* Route */}
                                            <div className="flex items-center gap-3">
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-center gap-2">
                                                        <span className="w-2.5 h-2.5 rounded-full bg-[#A1CB35] shrink-0" />
                                                        <h2 className="font-bold text-lg text-gray-900 capitalize truncate">
                                                            {req.pickupPoint}
                                                        </h2>
                                                    </div>

                                                    <div className="border-l-2 border-dashed border-gray-300 h-5 ml-[5px]" />

                                                    <div className="flex items-center gap-2">
                                                        <span className="w-2.5 h-2.5 rounded-full bg-gray-800 shrink-0" />
                                                        <h2 className="font-bold text-lg text-gray-900 capitalize truncate">
                                                            {req.endPoint}
                                                        </h2>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Driver Information */}
                                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">

                                                <div className="flex items-center gap-3">
                                                    <div className="w-11 h-11 rounded-full bg-[#A1CB35]/15 flex items-center justify-center">
                                                        <UserRound className="w-5 h-5 text-[#526F13]" />
                                                    </div>

                                                    <div>
                                                        <p className="font-semibold text-gray-900 capitalize">
                                                            {driver?.name || "Not assigned yet"}
                                                        </p>
                                                        {req.driverPhone && (
                                                            <p className="text-xs text-gray-500 mt-0.5">
                                                                {req.driverPhone}
                                                            </p>
                                                        )}
                                                    </div>
                                                </div>

                                                <Link
                                                    href={`/vehicle/${req.listingId}`}
                                                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-semibold text-gray-700 bg-[#A1CB35]/10 hover:border-[#A1CB35] hover:text-[#526F13] transition-all"
                                                >
                                                    View Vehicle
                                                    <ArrowUpRight className="w-4 h-4" />
                                                </Link>
                                            </div>
                                        </div>

                                        {/* Card Footer */}
                                        <div className="px-5 sm:px-6 py-3 bg-gray-50 border-t border-gray-100 flex flex-warp items-center ">
                                            <span className="text-xs text-gray-400">
                                                Booking #{index + 1}
                                            </span>

                                            <span className="text-xs text-gray-400">
                                                Requested Seats:{req.seatsRequested}
                                            </span>

                                            <span className="text-xs font-medium text-gray-500 capitalize">
                                                {status === "pending"
                                                    ? "Waiting for confirmation"
                                                    : status === "approved"
                                                        ? "Your request was approved"
                                                        : status === "rejected"
                                                            ? "Request was declined"
                                                            : `Status: ${status}`}
                                            </span>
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
