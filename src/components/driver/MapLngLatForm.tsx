// src/components/driver/MapLngLatForm.tsx
"use client";

import React, { useState } from "react";
import dynamic from "next/dynamic";
import type { LatLng } from "./RouteMapPicker";
import type { DriverListingFormData } from "./DriverListingFormData";

const RouteMapPicker = dynamic(() => import("./RouteMapPicker"), { ssr: false });

export type RouteCoordsState = Pick<
    DriverListingFormData,
    | "pickupPoint"
    | "pickupLat"
    | "pickupLng"
    | "endPoint"
    | "endLat"
    | "endLng"
>;

type CoordField = "pickupLat" | "pickupLng" | "endLat" | "endLng";

function validateCoordPair(
    lat: number | null,
    lng: number | null,
    label: string
): string | null {
    if (lat === null && lng === null) return null;
    if (lat === null || lng === null || !Number.isFinite(lat) || !Number.isFinite(lng)) {
        return `${label} requires both latitude and longitude.`;
    }
    if (lat < -90 || lat > 90) {
        return `${label} latitude must be between -90 and 90.`;
    }
    if (lng < -180 || lng > 180) {
        return `${label} longitude must be between -180 and 180.`;
    }
    return null;
}

export function validateRouteCoordinates(data: RouteCoordsState): string | null {
    const pickupErr = validateCoordPair(data.pickupLat, data.pickupLng, "Pick-up");
    if (pickupErr) return pickupErr;

    const endErr = validateCoordPair(data.endLat, data.endLng, "End point");
    if (endErr) return endErr;

    if (
        data.pickupLat !== null &&
        data.pickupLng !== null &&
        data.endLat !== null &&
        data.endLng !== null &&
        data.pickupLat === data.endLat &&
        data.pickupLng === data.endLng
    ) {
        return "Pick-up and end point coordinates cannot be identical.";
    }

    return null;
}

function parseCoordinateInput(raw: string): number | null {
    const trimmed = raw.trim();
    if (trimmed === "" || trimmed === "-" || trimmed === "." || trimmed === "-.") {
        return null;
    }
    const parsed = Number(trimmed);
    return Number.isFinite(parsed) ? parsed : null;
}
type MapLngLatFormProps = {
    onChangeCoords?: (coords: RouteCoordsState) => void;
    mapFor?: string;
};

export default function MapLngLatForm({ onChangeCoords, mapFor }: MapLngLatFormProps) {
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [statusMessage, setStatusMessage] = useState<string | null>(null);
    const [activePin, setActivePin] = useState<"pickup" | "end">("pickup");

    const [formData, setFormData] = useState<RouteCoordsState>({
        pickupPoint: "",
        pickupLat: null,
        pickupLng: null,
        endPoint: "",
        endLat: null,
        endLng: null,
    });

    // Draft strings allow typing partial negatives/decimals (e.g. "-", "23.") without losing focus
    const [drafts, setDrafts] = useState<Record<CoordField, string>>({
        pickupLat: "",
        pickupLng: "",
        endLat: "",
        endLng: "",
    });

    const pickupCoords: LatLng =
        formData.pickupLat !== null && formData.pickupLng !== null
            ? { lat: formData.pickupLat, lng: formData.pickupLng }
            : null;

    const endCoords: LatLng =
        formData.endLat !== null && formData.endLng !== null
            ? { lat: formData.endLat, lng: formData.endLng }
            : null;

    const updateCoords = (next: RouteCoordsState) => {
        setFormData(next);
        onChangeCoords?.(next);
    };

    const handleCoordInput = (field: CoordField, rawValue: string) => {
        setErrorMessage(null);
        setDrafts((prev) => ({ ...prev, [field]: rawValue }));
        const parsed = parseCoordinateInput(rawValue);
        updateCoords({ ...formData, [field]: parsed });
    };

    const handleSelectPin = (
        pin: "pickup" | "end",
        coords: { lat: number; lng: number }
    ) => {
        setErrorMessage(null);
        const next: RouteCoordsState =
            pin === "pickup"
                ? { ...formData, pickupLat: coords.lat, pickupLng: coords.lng }
                : { ...formData, endLat: coords.lat, endLng: coords.lng };

        updateCoords(next);
        setDrafts((prev) =>
            pin === "pickup"
                ? { ...prev, pickupLat: String(coords.lat), pickupLng: String(coords.lng) }
                : { ...prev, endLat: String(coords.lat), endLng: String(coords.lng) }
        );
    };

    const handleClearPin = (pin: "pickup" | "end") => {
        setStatusMessage(null);
        setErrorMessage(null);
        if (pin === "pickup") {
            updateCoords({ ...formData, pickupLat: null, pickupLng: null });
            setDrafts((prev) => ({ ...prev, pickupLat: "", pickupLng: "" }));
        } else {
            updateCoords({ ...formData, endLat: null, endLng: null });
            setDrafts((prev) => ({ ...prev, endLat: "", endLng: "" }));
        }
    };

    const handleValidate = (e: React.FormEvent) => {
        e.preventDefault();
        setStatusMessage(null);
        const err = validateRouteCoordinates(formData);
        if (err) {
            setErrorMessage(err);
            return;
        }
        setErrorMessage(null);
        setStatusMessage(
            pickupCoords && endCoords
                ? "Both pick-up and drop-off pins are set and route line is active."
                : "Coordinates look valid."
        );
    };

    console.log("drafts", drafts)

    return (
        <form onSubmit={handleValidate} className="space-y-4">
            {/* Pin Controls & Status Indicator */}
            <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        onClick={() => setActivePin("pickup")}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer transition-colors ${activePin === "pickup"
                            ? "bg-[#A1CB35]/20 border-[#A1CB35] text-[#1A2E05]"
                            : "bg-white border-gray-200 text-gray-600"
                            }`}
                    >
                        Set Pick-up Pin
                    </button>
                    {
                        mapFor === "hotel" ? "" : (
                            <button
                                type="button"
                                onClick={() => setActivePin("end")}
                                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer transition-colors ${activePin === "end"
                                    ? "bg-[#A1CB35]/20 border-[#A1CB35] text-[#1A2E05]"
                                    : "bg-white border-gray-200 text-gray-600"
                                    }`}
                            >
                                Set End Pin
                            </button>
                        )
                    }
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border ${pickupCoords
                            ? "bg-[#A1CB35]/15 border-[#A1CB35]/50 text-[#1A2E05]"
                            : "bg-gray-50 border-gray-200 text-gray-500"
                            }`}
                    >
                        <span className="h-2 w-2 rounded-full bg-[#A1CB35]" />
                        Pick-up: {pickupCoords ? `${pickupCoords.lat}, ${pickupCoords.lng}` : "Not set"}
                    </span>
                    {
                        mapFor === "hotel" ? "" : (
                            <span
                                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border ${endCoords
                                    ? "bg-[#5F8314]/15 border-[#5F8314]/40 text-[#1A2E05]"
                                    : "bg-gray-50 border-gray-200 text-gray-500"
                                    }`}
                            >
                                <span className="h-2 w-2 rounded-full bg-[#5F8314]" />
                                End: {endCoords ? `${endCoords.lat}, ${endCoords.lng}` : "Not set"}
                            </span>
                        )
                    }
                    <span className="px-2.5 py-1 rounded-full bg-gray-100 text-gray-700 font-medium">
                        Route: {pickupCoords && endCoords ? "Connected" : "Waiting for 2 pins"}
                    </span>
                </div>
            </div>

            <RouteMapPicker
                pickup={pickupCoords}
                endPoint={endCoords}
                activePin={activePin}
                onSelectPin={handleSelectPin}
            />

            {/* Coordinate Inputs */}
            <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs text-gray-600">
                        <span className="font-medium">Pick-up Coordinates</span>
                        {pickupCoords && (
                            <button
                                type="button"
                                onClick={() => handleClearPin("pickup")}
                                className="text-[#5F8314] hover:underline cursor-pointer"
                            >
                                Clear
                            </button>
                        )}
                    </div>
                    <div className="grid grid-cols-1 gap-2">
                        <div className="flex items-center gap-2">
                            <label htmlFor="pickupLat">
                                Lat
                            </label>
                            <input
                                id="pickupLat"
                                type="text"
                                inputMode="decimal"
                                aria-label="Pick-up latitude"
                                placeholder="Pickup Lat"
                                value={drafts.pickupLat}
                                onChange={(e) => handleCoordInput("pickupLat", e.target.value)}
                                className="px-3 py-2 rounded-xl border border-gray-300 text-sm"
                            />
                        </div>

                        <div className="flex items-center gap-2">
                            <label htmlFor="pickupLng">
                                Lng
                            </label>
                            <input
                                id="pickupLng"
                                type="text"
                                inputMode="decimal"
                                aria-label="Pick-up longitude"
                                placeholder="Pickup Lng"
                                value={drafts.pickupLng}
                                onChange={(e) => handleCoordInput("pickupLng", e.target.value)}
                                className="px-3 py-2 rounded-xl border border-gray-300 text-sm"
                            />
                        </div>

                    </div>
                </div>

                {mapFor === "hotel" ? "" : (<div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs text-gray-600">
                        <span className="font-medium">End Point Coordinates</span>
                        {endCoords && (
                            <button
                                type="button"
                                onClick={() => handleClearPin("end")}
                                className="text-[#5F8314] hover:underline cursor-pointer"
                            >
                                Clear
                            </button>
                        )}
                    </div>
                    <div className="grid grid-cols-1 gap-2">

                        <div className="flex items-center gap-2">
                            <label htmlFor="endLat">
                                Lat
                            </label>
                            <input
                                id="endLat"
                                type="text"
                                inputMode="decimal"
                                aria-label="End point latitude"
                                placeholder="End Lat"
                                value={drafts.endLat}
                                onChange={(e) => handleCoordInput("endLat", e.target.value)}
                                className="px-3 py-2 rounded-xl border border-gray-300 text-sm"
                            />
                        </div>
                        <div className="flex items-center gap-2">
                            <label htmlFor="endLng">
                                Lng
                            </label>
                            <input
                                id="endLng"
                                type="text"
                                inputMode="decimal"
                                aria-label="End point longitude"
                                placeholder="End Lng"
                                value={drafts.endLng}
                                onChange={(e) => handleCoordInput("endLng", e.target.value)}
                                className="px-3 py-2 rounded-xl border border-gray-300 text-sm"
                            />
                        </div>


                    </div>
                </div>)}
            </div>

            {errorMessage && <p className="text-sm text-red-600">{errorMessage}</p>}
            {statusMessage && <p className="text-sm text-[#3f5908]">{statusMessage}</p>}
        </form>
    );
}