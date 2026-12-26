import React from "react";
import Link from "next/link";
import {
    createDriverListing,
    getDriverListingById,
    updateDriverListing,
    type CreateDriverListingResult,
} from "@//app/actions/driverListings";
import MapLngLatForm from "@//components/driver/MapLngLatForm";
import DriverListingForm, {
    type DriverListingFormData,
} from "@//components/driver/DriverListingFormData";

type PageProps = {
    searchParams: Promise<{ edit?: string }>;
};

export default async function DriverFormPage({ searchParams }: PageProps) {
    const { edit: editId } = await searchParams;
    let initialData: Partial<DriverListingFormData> | undefined;

    if (editId) {
        const res = await getDriverListingById(editId);

        if (!res.ok || !res.listing) {
            return (
                <main className="max-w-xl mx-auto px-4 py-16 text-center space-y-4">
                    <p className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
                        {res.error || "Unable to load this listing for editing."}
                    </p>
                    <Link
                        href="/driver/listings"
                        className="inline-block px-4 py-2 rounded-xl bg-[#A1CB35] text-[#1A2E05] text-sm font-semibold"
                    >
                        Back to My Listings
                    </Link>
                </main>
            );
        }

        const doc = res.listing;
        initialData = {
            pickupPoint: doc.pickupPoint ?? "",
            pickupLat: typeof doc.pickupLat === "number" ? doc.pickupLat : null,
            pickupLng: typeof doc.pickupLng === "number" ? doc.pickupLng : null,
            endPoint: doc.endPoint ?? "",
            endLat: typeof doc.endLat === "number" ? doc.endLat : null,
            endLng: typeof doc.endLng === "number" ? doc.endLng : null,
            vehicleType: doc.vehicleType ?? "microbus",
            vehicleModel: doc.vehicleModel ?? "",
            hasAC: Boolean(doc.hasAC),
            bookingType: doc.bookingType ?? "both",
            totalSeats: Number(doc.totalSeats ?? 7),
            availableSeats: Number(doc.availableSeats ?? 7),
            luggageCapacity: doc.luggageCapacity ?? "",
            fullCarPrice: doc.fullCarPrice != null ? String(doc.fullCarPrice) : "",
            perSeatPrice: doc.perSeatPrice != null ? String(doc.perSeatPrice) : "",
            priceUnit: doc.priceUnit ?? "trip",
            includesFuel: Boolean(doc.includesFuel),
            includesTolls: Boolean(doc.includesTolls),
            includesParking: Boolean(doc.includesParking),
            includesDriverFood: Boolean(doc.includesDriverFood),
            availableDate: doc.availableDate ?? "",
            departureTime: doc.departureTime ?? "",
            phone: doc.phone ?? "",
            languages: doc.languages ?? "",
            description: doc.description ?? "",
        };
    }

    async function handleSubmitListing(
        data: DriverListingFormData
    ): Promise<CreateDriverListingResult> {
        "use server";
        if (editId) {
            const updated = await updateDriverListing(editId, data);
            return updated.ok
                ? { ok: true, id: editId }
                : { ok: false, error: updated.error };
        }
        return createDriverListing(data);
    }

    const DriverListingFormWithInitialData = DriverListingForm as unknown as React.ComponentType<{
        initialData?: Partial<DriverListingFormData>;
        isEditing: boolean;
        onSubmitAction: (data: DriverListingFormData) => Promise<CreateDriverListingResult>;
    }>;

    return (
        <div className="w-full mx-2 md:mx-6 grid grid-cols-1 md:grid-cols-9 gap-4">
            <div className="h-fit sticky top-22 md:col-span-4">
                <MapLngLatForm />
            </div>
            <div className="md:col-span-5">
                <DriverListingFormWithInitialData
                    key={editId ?? "new"}
                    initialData={initialData}
                    isEditing={Boolean(editId)}
                    onSubmitAction={handleSubmitListing}
                />
            </div>
        </div>
    );
}