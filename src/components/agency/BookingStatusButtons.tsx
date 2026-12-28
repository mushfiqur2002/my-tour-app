"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
    updateBookingStatus,
    type BookingStatus,
} from "@//app/actions/agencyBookingActions";

type BookingStatusButtonsProps = {
    bookingId: string;
    status: BookingStatus;
};

const STATUS_BADGE: Record<BookingStatus, string> = {
    pending: "bg-amber-100 text-amber-800 border-amber-200",
    accepted: "bg-green-100 text-green-800 border-green-200",
    rejected: "bg-red-100 text-red-700 border-red-200",
};

export default function BookingStatusButtons({
    bookingId,
    status,
}: BookingStatusButtonsProps) {
    const router = useRouter();
    const [isPending, startTransition] = useTransition();
    const [error, setError] = useState<string | null>(null);

    const handleChange = (nextStatus: BookingStatus) => {
        setError(null);
        startTransition(async () => {
            const res = await updateBookingStatus(bookingId, nextStatus);
            if (!res.ok) {
                setError(res.error);
                return;
            }
            router.refresh();
        });
    };

    return (
        <div className="flex flex-col items-end gap-1.5 w-full">
            <div className="flex flex-wrap items-center justify-end gap-2 w-full">
                <span
                    className={`px-2.5 py-1 rounded-full text-xs font-semibold border capitalize mr-auto ${STATUS_BADGE[status] ?? "bg-gray-100 text-gray-700 border-gray-200"
                        }`}
                >
                    {status}
                </span>

                {status !== "accepted" && (
                    <button
                        type="button"
                        disabled={isPending}
                        onClick={() => handleChange("accepted")}
                        className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#A1CB35] text-[#1A2E05] hover:bg-[#91b82e] disabled:opacity-50 cursor-pointer"
                    >
                        {isPending ? "Saving..." : "Accept"}
                    </button>
                )}

                {status !== "rejected" && (
                    <button
                        type="button"
                        disabled={isPending}
                        onClick={() => handleChange("rejected")}
                        className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-red-50 text-red-700 border border-red-200 hover:bg-red-100 disabled:opacity-50 cursor-pointer"
                    >
                        {isPending ? "Saving..." : "Reject"}
                    </button>
                )}
            </div>

            {error && <p className="text-xs text-red-600">{error}</p>}
        </div>
    );
}