"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { updateBookingRequestStatus } from "@//app/actions/bookingActions";

export default function RequestStatusButtons({
    requestId,
    status,
}: {
    requestId: string;
    status: string;
}) {
    const router = useRouter();
    const [isPending, startTransition] = useTransition();
    const [error, setError] = useState<string | null>(null);

    if (status !== "pending") {
        return (
            <span
                className={`px-3 py-1 rounded-full text-xs font-semibold capitalize ${status === "accepted"
                        ? "bg-green-100 text-green-800"
                        : "bg-red-100 text-red-700"
                    }`}
            >
                {status}
            </span>
        );
    }

    const handleAction = (nextStatus: "accepted" | "rejected") => {
        setError(null);
        startTransition(async () => {
            const res = await updateBookingRequestStatus(requestId, nextStatus);
            if (!res.ok) {
                setError(res.error);
                return;
            }
            router.refresh();
        });
    };

    return (
        <div className="flex flex-col items-end gap-1">
            <div className="flex items-center gap-2">
                <button
                    type="button"
                    disabled={isPending}
                    onClick={() => handleAction("accepted")}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#A1CB35] text-[#1A2E05] hover:bg-[#91b82e] disabled:opacity-50 cursor-pointer"
                >
                    Accept
                </button>
                <button
                    type="button"
                    disabled={isPending}
                    onClick={() => handleAction("rejected")}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-red-200 text-red-600 hover:bg-red-50 disabled:opacity-50 cursor-pointer"
                >
                    Reject
                </button>
            </div>
            {error && <p className="text-xs text-red-600">{error}</p>}
        </div>
    );
}