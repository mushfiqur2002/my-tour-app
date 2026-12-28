"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { sendPackageBooking } from "@//app/actions/agencyBookingActions";

type PackageBookingFormProps = {
    packageId: string;
    pricePerPerson: number;
    availableSeats: number;
};

export default function PackageBookingForm({
    packageId,
    pricePerPerson,
    availableSeats,
}: PackageBookingFormProps) {
    const router = useRouter();
    const [isPending, startTransition] = useTransition();

    const [customerName, setCustomerName] = useState("");
    const [customerPhone, setCustomerPhone] = useState("");
    const [travelersCount, setTravelersCount] = useState(1);
    const [note, setNote] = useState("");

    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);

    const isSoldOut = availableSeats <= 0;
    const safeCount = Math.max(1, Math.min(availableSeats || 1, travelersCount));
    const estimatedTotal = Math.max(0, pricePerPerson) * safeCount;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setSuccess(null);

        if (isSoldOut) {
            setError("This tour package is currently sold out.");
            return;
        }

        if (travelersCount > availableSeats) {
            setError(`Only ${availableSeats} seat(s) left for this package.`);
            return;
        }

        startTransition(async () => {
            const res = await sendPackageBooking({
                packageId,
                customerName,
                customerPhone,
                travelersCount,
                note,
            });

            if (!res.ok) {
                setError(res.error);
                return;
            }

            setSuccess("Booking request sent! The agency will confirm shortly.");
            setCustomerName("");
            setCustomerPhone("");
            setTravelersCount(1);
            setNote("");
            router.refresh();
        });
    };

    return (
        <form
            onSubmit={handleSubmit}
            className="bg-white border border-gray-200 rounded-2xl p-5 sm:p-6 shadow-sm space-y-4"
        >
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                <div>
                    <h2 className="text-lg font-bold text-[#1A2E05]">
                        Book This Package
                    </h2>
                    <p className="text-xs text-gray-500">
                        {isSoldOut
                            ? "No seats remaining"
                            : `${availableSeats} seat(s) currently available`}
                    </p>
                </div>
                <span className="text-right">
                    <span className="block text-lg font-bold text-[#1A2E05]">
                        ৳{pricePerPerson.toLocaleString()}
                    </span>
                    <span className="text-[11px] text-gray-500">per person</span>
                </span>
            </div>

            {error && (
                <p className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
                    {error}
                </p>
            )}

            {success && (
                <p className="p-3 rounded-xl bg-green-50 border border-green-200 text-xs text-green-800">
                    {success}
                </p>
            )}

            <div className="space-y-3 text-sm">
                <label className="block space-y-1">
                    <span className="font-medium text-gray-700">Full Name *</span>
                    <input
                        required
                        disabled={isSoldOut || isPending}
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="Your full name"
                        className="w-full px-3 py-2 rounded-xl border border-gray-200 disabled:bg-gray-50"
                    />
                </label>

                <label className="block space-y-1">
                    <span className="font-medium text-gray-700">Phone Number *</span>
                    <input
                        required
                        disabled={isSoldOut || isPending}
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        placeholder="017XXXXXXXX"
                        className="w-full px-3 py-2 rounded-xl border border-gray-200 disabled:bg-gray-50"
                    />
                </label>

                <label className="block space-y-1">
                    <span className="font-medium text-gray-700">Travelers *</span>
                    <input
                        required
                        type="number"
                        min={1}
                        max={Math.max(1, availableSeats)}
                        disabled={isSoldOut || isPending}
                        value={travelersCount}
                        onChange={(e) =>
                            setTravelersCount(
                                Math.max(1, Math.floor(Number(e.target.value) || 1))
                            )
                        }
                        className="w-full px-3 py-2 rounded-xl border border-gray-200 disabled:bg-gray-50"
                    />
                </label>

                <label className="block space-y-1">
                    <span className="font-medium text-gray-700">Note (Optional)</span>
                    <textarea
                        rows={2}
                        disabled={isSoldOut || isPending}
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                        placeholder="Pickup preference, dietary notes, or questions..."
                        className="w-full px-3 py-2 rounded-xl border border-gray-200 disabled:bg-gray-50"
                    />
                </label>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-gray-100 text-sm">
                <span className="text-gray-600">Estimated Total</span>
                <span className="text-lg font-bold text-[#1A2E05]">
                    ৳{estimatedTotal.toLocaleString()}
                </span>
            </div>

            <button
                type="submit"
                disabled={isSoldOut || isPending}
                className="w-full py-2.5 px-4 rounded-xl bg-[#A1CB35] text-[#1A2E05] text-sm font-semibold hover:bg-[#91b82e] disabled:opacity-50 cursor-pointer"
            >
                {isSoldOut
                    ? "Sold Out"
                    : isPending
                        ? "Sending Request..."
                        : "Request Booking"}
            </button>
        </form>
    );
}