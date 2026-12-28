"use client";

import Link from "next/link";
import { useTransition, useState } from "react";
import {
    deleteDriverListing,
} from "@//app/actions/driverListings";
import { updateBookingRequestStatus } from "@//app/actions/bookingActions";

export function ListingCardActions({ listingId }: { listingId: string }) {
    const [isPending, startTransition] = useTransition();
    const [error, setError] = useState<string | null>(null);

    const handleDelete = () => {
        if (!confirm("Delete this listing?")) return;
        setError(null);
        startTransition(async () => {
            const res = await deleteDriverListing(listingId);
            if (!res.ok) setError(res.error);
        });
    };

    return (
        <div className="space-y-1">
            <div className="flex items-center gap-2 pt-2 border-t border-gray-100">
                <Link
                    href={`/driver/form?edit=${listingId}`}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-gray-200 text-gray-700 hover:bg-gray-50"
                >
                    Edit
                </Link>
                <button
                    type="button"
                    disabled={isPending}
                    onClick={handleDelete}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-red-200 text-red-600 hover:bg-red-50 disabled:opacity-50 cursor-pointer"
                >
                    {isPending ? "Deleting..." : "Delete"}
                </button>
            </div>
            {error && <p className="text-xs text-red-600">{error}</p>}
        </div>
    );
}

export function RequestStatusButtons({
    requestId,
    status,
}: {
    requestId: string;
    status: "pending" | "accepted" | "rejected";
}) {
    const [isPending, startTransition] = useTransition();
    const [error, setError] = useState<string | null>(null);

    const setStatus = (next: "accepted" | "rejected") => {
        setError(null);
        startTransition(async () => {
            const res = await updateBookingRequestStatus(requestId, next);
            if (!res.ok) setError(res.error);
        });
    };

    return (
        <div className="space-y-1">
            <div className="flex items-center gap-2">
                <span
                    className={`px-2 py-0.5 rounded-full text-xs font-medium capitalize ${status === "accepted"
                        ? "bg-green-100 text-green-800"
                        : status === "rejected"
                            ? "bg-red-100 text-red-800"
                            : "bg-amber-100 text-amber-800"
                        }`}
                >
                    {status}
                </span>

                {status === "pending" && (
                    <>
                        <button
                            type="button"
                            disabled={isPending}
                            onClick={() => setStatus("accepted")}
                            className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-[#A1CB35] text-[#1A2E05] hover:bg-[#91b82e] disabled:opacity-50 cursor-pointer"
                        >
                            Accept
                        </button>
                        <button
                            type="button"
                            disabled={isPending}
                            onClick={() => setStatus("rejected")}
                            className="px-2.5 py-1 rounded-lg text-xs font-semibold border border-red-200 text-red-600 hover:bg-red-50 disabled:opacity-50 cursor-pointer"
                        >
                            Reject
                        </button>
                    </>
                )}
            </div>
            {error && <p className="text-xs text-red-600">{error}</p>}
        </div>
    );
}
