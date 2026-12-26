"use client";

import { useState, useTransition } from "react";
import { sendBookingRequest } from "@//app/actions/driverListings";
import { toggleTripPlan } from "@//app/actions/vehicleActions";

type Props = {
    item: {
        $id: string;
        pickupPoint: string;
        endPoint: string;
        vehicleType: string;
        vehicleModel: string;
        availableSeats: number;
        fullCarPrice?: number | null;
        perSeatPrice?: number | null;
        priceUnit?: string;
        availableDate?: string | null;
    };
    initialSaved: boolean;
    defaultName?: string;
};

export function UserVehicleActions({ item, initialSaved, defaultName = "" }: Props) {
    const [saved, setSaved] = useState(initialSaved);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isPending, startTransition] = useTransition();
    const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

    const [customerName, setCustomerName] = useState(defaultName);
    const [customerPhone, setCustomerPhone] = useState("");
    const [seatsRequested, setSeatsRequested] = useState(1);
    const [note, setNote] = useState("");

    const priceLabel =
        item.fullCarPrice != null
            ? `৳${item.fullCarPrice} / ${item.priceUnit ?? "trip"}`
            : item.perSeatPrice != null
                ? `৳${item.perSeatPrice} / seat`
                : "";

    const handleTogglePlan = () => {
        setFeedback(null);
        startTransition(async () => {
            const res = await toggleTripPlan({
                listingId: item.$id,
                pickupPoint: item.pickupPoint,
                endPoint: item.endPoint,
                vehicleType: item.vehicleType,
                vehicleModel: item.vehicleModel,
                priceLabel,
                availableDate: item.availableDate ?? "",
            });
            if (!res.ok) {
                setFeedback({ ok: false, text: res.error });
                return;
            }
            setSaved(res.saved);
            setFeedback({
                ok: true,
                text: res.saved ? "Added to your plan." : "Removed from your plan.",
            });
        });
    };

    const handleRequestSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setFeedback(null);
        startTransition(async () => {
            const res = await sendBookingRequest({
                listingId: item.$id,
                customerName,
                customerPhone,
                seatsRequested,
                note,
            });
            if (!res.ok) {
                setFeedback({ ok: false, text: res.error });
                return;
            }
            setFeedback({ ok: true, text: "Request sent! Status is now pending." });
            setIsModalOpen(false);
            setNote("");
        });
    };

    return (
        <div className="space-y-2 pt-2 border-t border-gray-100">
            <div className="flex items-center gap-2">
                <button
                    type="button"
                    onClick={() => setIsModalOpen(true)}
                    className="flex-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#A1CB35] text-[#1A2E05] hover:bg-[#91b82e] cursor-pointer"
                >
                    Send Request
                </button>
                <button
                    type="button"
                    disabled={isPending}
                    onClick={handleTogglePlan}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer disabled:opacity-50 ${saved
                        ? "border-[#5F8314] bg-[#A1CB35]/20 text-[#1A2E05]"
                        : "border-gray-200 text-gray-700 hover:bg-gray-50"
                        }`}
                >
                    {saved ? "✓ In Plan" : "+ Add to Plan"}
                </button>
            </div>

            {feedback && (
                <p className={`text-xs ${feedback.ok ? "text-green-700" : "text-red-600"}`}>
                    {feedback.text}
                </p>
            )}

            {isModalOpen && (
                <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
                    <form
                        onSubmit={handleRequestSubmit}
                        className="w-full max-w-md bg-white rounded-2xl p-5 space-y-4 shadow-xl"
                    >
                        <div className="flex items-center justify-between">
                            <h3 className="font-bold text-gray-900 text-sm">
                                Request: {item.pickupPoint} → {item.endPoint}
                            </h3>
                            <button
                                type="button"
                                onClick={() => setIsModalOpen(false)}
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
                            <input
                                type="number"
                                min={1}
                                max={item.availableSeats}
                                value={seatsRequested}
                                onChange={(e) => setSeatsRequested(Number(e.target.value) || 1)}
                                className="w-full px-3 py-2 rounded-xl border border-gray-200"
                            />
                            <textarea
                                placeholder="Optional pickup note..."
                                value={note}
                                onChange={(e) => setNote(e.target.value)}
                                rows={2}
                                className="w-full px-3 py-2 rounded-xl border border-gray-200"
                            />
                        </div>

                        <div className="flex justify-end gap-2">
                            <button
                                type="button"
                                onClick={() => setIsModalOpen(false)}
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
        </div>
    );
}