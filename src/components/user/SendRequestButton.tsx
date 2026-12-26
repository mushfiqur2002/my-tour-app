"use client";

import { useState, useTransition } from "react";
import { sendBookingRequest } from "@//app/actions/bookingActions";

type Props = {
    listingId: string;
    availableSeats: number;
    defaultName?: string;
};

export default function SendRequestButton({
    listingId,
    availableSeats,
    defaultName = "",
}: Props) {
    const [open, setOpen] = useState(false);
    const [isPending, startTransition] = useTransition();
    const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

    const [customerName, setCustomerName] = useState(defaultName);
    const [customerPhone, setCustomerPhone] = useState("");
    const [seatsRequested, setSeatsRequested] = useState(1);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setFeedback(null);

        startTransition(async () => {
            const res = await sendBookingRequest({
                listingId,
                customerName,
                customerPhone,
                seatsRequested,
            });

            if (!res.ok) {
                setFeedback({ ok: false, text: res.error });
                return;
            }

            setFeedback({ ok: true, text: "Request sent! Status is pending." });
            setOpen(false);
        });
    };

    return (
        <>
            <button
                type="button"
                onClick={() => setOpen(true)}
                disabled={availableSeats < 1}
                className="flex-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#A1CB35] text-[#1A2E05] hover:bg-[#91b82e] disabled:opacity-50 cursor-pointer"
            >
                {availableSeats < 1 ? "Full" : "Send Request"}
            </button>

            {feedback && (
                <p className={`text-xs mt-1 ${feedback.ok ? "text-green-700" : "text-red-600"}`}>
                    {feedback.text}
                </p>
            )}

            {open && (
                <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
                    <form
                        onSubmit={handleSubmit}
                        className="w-full max-w-md bg-white rounded-2xl p-5 space-y-4 shadow-xl"
                    >
                        <div className="flex items-center justify-between">
                            <h3 className="font-bold text-gray-900 text-sm">Send Booking Request</h3>
                            <button
                                type="button"
                                onClick={() => setOpen(false)}
                                className="text-gray-400 hover:text-gray-600 text-sm cursor-pointer"
                            >
                                ✕
                            </button>
                        </div>

                        <div className="space-y-3 text-sm">
                            <input
                                required
                                placeholder="Your name"
                                value={customerName}
                                onChange={(e) => setCustomerName(e.target.value)}
                                className="w-full px-3 py-2 rounded-xl border border-gray-200"
                            />
                            <input
                                required
                                placeholder="Phone number"
                                value={customerPhone}
                                onChange={(e) => setCustomerPhone(e.target.value)}
                                className="w-full px-3 py-2 rounded-xl border border-gray-200"
                            />
                            <label>AvailableSeats : {availableSeats}</label>
                            <input
                                type="number"
                                min={1}
                                max={availableSeats}
                                value={seatsRequested}
                                onChange={(e) => setSeatsRequested(Number(e.target.value) || 1)}
                                className="w-full px-3 py-2 rounded-xl border border-gray-200"
                            />
                        </div>

                        <div className="flex justify-end gap-2">
                            <button
                                type="button"
                                onClick={() => setOpen(false)}
                                className="px-4 py-2 rounded-xl text-xs font-semibold border border-gray-200 text-gray-700 cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={isPending}
                                className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#A1CB35] text-[#1A2E05] disabled:opacity-50 cursor-pointer"
                            >
                                {isPending ? "Sending..." : "Confirm Request"}
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </>
    );
}