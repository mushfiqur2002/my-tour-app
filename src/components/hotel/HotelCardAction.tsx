"use client";

import Link from "next/link";
import { useTransition } from "react";
import { deleteHotelListing } from "@//app/actions/hotelActions";

export default function HotelCardActions({ hotelId }: { hotelId: string }) {
    const [isPending, startTransition] = useTransition();

    return (
        <div className="flex items-center gap-2 pt-2 border-t border-gray-100">
            <Link
                href={`/hotelier/form?id=${hotelId}`}
                className="flex-1 text-center px-3 py-1.5 rounded-lg text-xs font-semibold border border-gray-200 text-gray-700 hover:bg-gray-50"
            >
                Edit
            </Link>
            <button
                type="button"
                disabled={isPending}
                onClick={() => {
                    if (confirm("Delete this hotel listing?")) {
                        startTransition(() => void deleteHotelListing(hotelId));
                    }
                }}
                className="flex-1 px-3 py-1.5 rounded-lg text-xs font-semibold border border-red-200 text-red-600 hover:bg-red-50 disabled:opacity-50 cursor-pointer"
            >
                {isPending ? "Deleting..." : "Delete"}
            </button>
        </div>
    );
}