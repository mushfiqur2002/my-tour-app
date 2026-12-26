"use client";

import RouteMapPicker from "@//components/driver/RouteMapPicker"; // adjust path if needed

type Props = {
    pickupLat: number | null;
    pickupLng: number | null;
    endLat: number | null;
    endLng: number | null;
};

export default function RouteMapView({
    pickupLat,
    pickupLng,
    endLat,
    endLng,
}: Props) {
    if (pickupLat == null || pickupLng == null) {
        return (
            <div className="p-4 rounded-xl bg-gray-50 border border-gray-200 text-sm text-gray-500">
                No map coordinates provided for this route.
            </div>
        );
    }

    return (
        <RouteMapPicker
            pickup={{ lat: pickupLat, lng: pickupLng }}
            endPoint={
                endLat != null && endLng != null
                    ? { lat: endLat, lng: endLng }
                    : null
            }
            activePin="pickup"
            onSelectPin={() => { }}
        />
    );
}