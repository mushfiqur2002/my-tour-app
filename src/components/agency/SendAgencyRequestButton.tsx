"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { sendPackageBooking } from "@//app/actions/agencyBookingActions";

type Props = {
    packageId: string;
    agencyId: string;
    pricePerPerson: number;
    availableSeats: number;
};

export default function SendAgencyRequestButton({
    packageId,
    pricePerPerson,
    availableSeats,
}: Props) {
    const router = useRouter();
    const [open, setOpen] = useState(false);
    const [isPending, startTransition] = useTransition();

    const [customerName, setCustomerName] = useState("");
    const [customerPhone, setCustomerPhone] = useState("");
    const [seatsRequested, setSeatsRequested] = useState(1);
    const [note, setNote] = useState("");
    const [message, setMessage] = useState<{ type: "ok" | "err"; text: string } | null>(null);

    const soldOut = availableSeats <= 0;

    function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setMessage(null);

        if (soldOut) {
            setMessage({ type: "err", text: "Sold out." });
            return;
        }

        startTransition(async () => {
            const res = await sendPackageBooking({
                packageId,
                customerName,
                customerPhone,
                seatsRequested,
                note,
            });

            if (!res.ok) {
                setMessage({ type: "err", text: res.error });
                return;
            }

            setMessage({ type: "ok", text: "Request sent. Waiting for agency approval." });
            setCustomerName("");
            setCustomerPhone("");
            setSeatsRequested(1);
            setNote("");
            router.refresh();
        });
    }

    if (!open) {
        return (
            <button
                type="button"
                disabled={soldOut}
                onClick={() => setOpen(true)}
                className="w-full py-2.5 px-4 rounded-xl bg-[#A1CB35] text-[#1A2E05] text-sm font-semibold hover:bg-[#91b82e] disabled:opacity-50 cursor-pointer"
            >
                {soldOut ? "Sold Out" : "Request Tour Package"}
            </button>
        );
    }

    return (
        <form
            onSubmit={handleSubmit}
            className="bg-white border border-gray-200 rounded-2xl p-4 space-y-3 text-sm"
        >
            <div className="flex items-center justify-between">
                <span className="font-bold text-[#1A2E05]">Request Booking</span>
                <button
                    type="button"
                    onClick={() => setOpen(false)}
                    className="text-xs text-gray-500 hover:text-gray-800 cursor-pointer"
                >
                    Close
                </button>
            </div>

            {message && (
                <p
                    className={`p-2.5 rounded-xl text-xs border ${message.type === "ok"
                            ? "bg-green-50 border-green-200 text-green-800"
                            : "bg-red-50 border-red-200 text-red-700"
                        }`}
                >
                    {message.text}
                </p>
            )}

            <input
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Your full name"
                className="w-full px-3 py-2 rounded-xl border border-gray-200"
            />
            <input
                required
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="Phone number"
                className="w-full px-3 py-2 rounded-xl border border-gray-200"
            />
            <input
                required
                type="number"
                min={1}
                max={Math.max(1, availableSeats)}
                value={seatsRequested}
                onChange={(e) => setSeatsRequested(Math.max(1, Number(e.target.value) || 1))}
                className="w-full px-3 py-2 rounded-xl border border-gray-200"
            />
            <input
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Note (optional)"
                className="w-full px-3 py-2 rounded-xl border border-gray-200"
            />

            <div className="flex items-center justify-between text-xs text-gray-600 pt-1">
                <span>Est. Total</span>
                <span className="font-bold text-[#1A2E05]">
                    ৳{(Math.max(0, pricePerPerson) * seatsRequested).toLocaleString()}
                </span>
            </div>

            <button
                type="submit"
                disabled={isPending}
                className="w-full py-2 rounded-xl bg-[#A1CB35] text-[#1A2E05] font-semibold hover:bg-[#91b82e] disabled:opacity-50 cursor-pointer"
            >
                {isPending ? "Sending..." : "Send Request"}
            </button>
        </form>
    );
}