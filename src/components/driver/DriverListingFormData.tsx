// src/components/driver/DriverListingForm.tsx
"use client";

import React, { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
    MapPin,
    Car,
    Users,
    Banknote,
    Calendar,
    Phone,
    CheckCircle2,
    AlertCircle,
    Loader2,
} from "lucide-react";
import ImageUploadField from "../shared/ImageUploadField";
type DriverListingFormProps = {
    initialData?: DriverListingFormData;
    isEditing?: boolean;
    onSubmitAction?: (
        data: DriverListingFormData
    ) => Promise<{ ok: boolean; error?: string } | void>;
};


export type DriverListingFormData = {
    // Route
    pickupPoint: string;
    endPoint: string;

    pickupLat: number | null;
    pickupLng: number | null;

    endLat: number | null;
    endLng: number | null;

    // Vehicle
    vehicleType: "car" | "suv" | "microbus" | "minibus" | "bus" | "cng" | "bike";
    vehicleModel: string;
    hasAC: boolean;
    // Booking & Seats
    bookingType: "full_car" | "per_seat" | "both";
    totalSeats: number;
    availableSeats: number;
    luggageCapacity: string;
    // Pricing
    fullCarPrice: string;
    perSeatPrice: string;
    priceUnit: "trip" | "day" | "hour";
    includesFuel: boolean;
    includesTolls: boolean;
    includesParking: boolean;
    includesDriverFood: boolean;
    // Schedule & Contact
    availableDate: string;
    departureTime: string;
    phone: string;
    languages: string;
    description: string;
    imageUrl?: string;
};

export default function DriverListingForm({ initialData, isEditing = false, onSubmitAction }: DriverListingFormProps) {
    const router = useRouter();
    const [isPending, startTransition] = useTransition();
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [statusMessage, setStatusMessage] = useState<string | null>(null);

    const INITIAL_FORM_DATA: DriverListingFormData = {
        pickupPoint: "",
        endPoint: "",
        pickupLat: null,
        pickupLng: null,
        endLat: null,
        endLng: null,
        vehicleType: "microbus",
        vehicleModel: "",
        hasAC: true,
        bookingType: "both",
        totalSeats: 7,
        availableSeats: 7,
        luggageCapacity: "4 large bags",
        fullCarPrice: "",
        perSeatPrice: "",
        priceUnit: "trip",
        includesFuel: true,
        includesTolls: false,
        includesParking: false,
        includesDriverFood: false,
        availableDate: "",
        departureTime: "",
        phone: "",
        languages: "Bangla, English",
        description: "",
        imageUrl: ""
    };

    const [formData, setFormData] = useState<DriverListingFormData>({
        ...INITIAL_FORM_DATA,
        ...initialData,
    });

    const handleChange = (
        e: React.ChangeEvent<
            HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
        >
    ) => {
        const target = e.target;
        const { name, value, type } = target;

        if (type === "checkbox") {
            setFormData((prev) => ({
                ...prev,
                [name]: (target as HTMLInputElement).checked,
            }));
        } else if (type === "number") {
            const isCoord =
                name === "pickupLat" ||
                name === "pickupLng" ||
                name === "endLat" ||
                name === "endLng";

            setFormData((prev) => ({
                ...prev,
                [name]: value === "" ? (isCoord ? null : 0) : Number(value),
            }));
        } else {
            setFormData((prev) => ({
                ...prev,
                [name]: value,
            }));
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setErrorMessage(null);
        setStatusMessage(null);

        startTransition(async () => {
            try {
                if (onSubmitAction) {
                    const result = await onSubmitAction(formData);

                    if (result && !result.ok) {
                        const message =
                            typeof result.error === "string"
                                ? result.error
                                : "Failed to post listing.";
                        setErrorMessage(message);
                        return; // Stop here: don't reset or redirect on error
                    }
                }

                setStatusMessage(
                    isEditing
                        ? "Your driver listing has been updated!"
                        : "Your driver listing has been posted successfully!"
                );

                if (!isEditing) {
                    setFormData({
                        pickupPoint: "",
                        endPoint: "",
                        pickupLat: null,
                        pickupLng: null,
                        endLat: null,
                        endLng: null,
                        vehicleType: "microbus",
                        vehicleModel: "",
                        hasAC: true,
                        bookingType: "both",
                        totalSeats: 7,
                        availableSeats: 7,
                        luggageCapacity: "4 large bags",
                        fullCarPrice: "",
                        perSeatPrice: "",
                        priceUnit: "trip",
                        includesFuel: true,
                        includesTolls: false,
                        includesParking: false,
                        includesDriverFood: false,
                        availableDate: "",
                        departureTime: "",
                        phone: "",
                        languages: "Bangla, English",
                        description: "",
                        imageUrl:""
                    });
                }

                router.push("/driver/dashboard");
                router.refresh();
            } catch (err) {
                setErrorMessage(
                    err instanceof Error ? err.message : "Failed to post listing."
                );
            }
        });
    }
    const showFullCarPrice = formData.bookingType === "full_car" || formData.bookingType === "both";
    const showPerSeatPrice = formData.bookingType === "per_seat" || formData.bookingType === "both";

    return (
        <div className="">
            <form
                onSubmit={handleSubmit}
                className="w-full mx-auto bg-white rounded-2xl shadow-xs border-none md:border border-gray-200/80 space-y-8 px-0 md:px-4 md:py-8 py-0 relative"
            >
                {/* Header */}
                <div className="space-y-1">
                    <h1 className="text-2xl font-extrabold text-gray-900">
                        Post a Tourist Vehicle Listing
                    </h1>
                    <p className="text-sm text-gray-500">
                        Share your route, vehicle type, seating, and pricing so tourists can hire you directly.
                    </p>
                </div>

                {/* Feedback Banners */}
                {errorMessage && (
                    <div
                        role="alert"
                        className="flex items-center gap-2.5 px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700 absolute "
                    >
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        <span>{errorMessage}</span>
                    </div>
                )}
                {statusMessage && (
                    <div
                        role="status"
                        className="flex items-center gap-2.5 px-4 py-3 rounded-xl bg-[#A1CB35]/15 border border-[#A1CB35]/50 text-sm text-[#3f5908] font-medium absolute"
                    >
                        <CheckCircle2 className="w-4 h-4 shrink-0 text-[#5F8314]" />
                        <span>{statusMessage}</span>
                    </div>
                )}

                {/* 1. Route Information */}
                <section className="space-y-4">
                    <h2 className="flex items-center gap-2 text-base font-bold text-gray-900 border-b border-gray-100 pb-2">
                        <MapPin className="w-4 h-4 text-[#5F8314]" />
                        Route Details
                    </h2>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="flex flex-col gap-1.5">
                            <label htmlFor="pickupPoint" className="text-sm font-medium text-gray-700">
                                Pick-up Point *
                            </label>
                            <input
                                id="pickupPoint"
                                name="pickupPoint"
                                type="text"
                                required
                                value={formData.pickupPoint}
                                onChange={handleChange}
                                placeholder="e.g., Dhaka Airport / Mirpur 10"
                                className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:border-[#A1CB35] focus:ring-1 focus:ring-[#A1CB35]"
                            />
                        </div>

                        <div className="flex flex-col gap-1.5">
                            <label htmlFor="endPoint" className="text-sm font-medium text-gray-700">
                                End Point / Destination *
                            </label>
                            <input
                                id="endPoint"
                                name="endPoint"
                                type="text"
                                required
                                value={formData.endPoint}
                                onChange={handleChange}
                                placeholder="e.g., Cox's Bazar / Sylhet / Sajek"
                                className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:border-[#A1CB35] focus:ring-1 focus:ring-[#A1CB35]"
                            />
                        </div>


                    </div>

                    {/* lat lng inputs */}

                    {/* pick up */}
                    <div className="flex flex-col gap-1.5">
                        <label htmlFor="pickupPoint" className="text-sm font-medium text-gray-700">
                            Pick-up Point Cordinates (Lat, Lng)
                        </label>
                        <div className="w-full flex gap-2">
                            <div className="flex items-center gap-2">
                                <label>Lat</label>
                                <input
                                    id="pickupLat"
                                    name="pickupLat"
                                    type="number"
                                    value={formData.pickupLat ?? 0}
                                    onChange={handleChange}
                                    placeholder="e.g., 23.8103"
                                    className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:border-[#A1CB35] focus:ring-1 focus:ring-[#A1CB35]"
                                />
                            </div>
                            <div className="flex items-center gap-2">
                                <label>Lng</label>
                                <input
                                    id="pickupLng"
                                    name="pickupLng"
                                    type="number"
                                    value={formData.pickupLng ?? 0}
                                    onChange={handleChange}
                                    placeholder="e.g., 91.2570"
                                    className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:border-[#A1CB35] focus:ring-1 focus:ring-[#A1CB35]"
                                />
                            </div>
                        </div>
                    </div>

                    {/* end point */}
                    <div className="flex flex-col gap-1.5">
                        <label htmlFor="endPoint" className="text-sm font-medium text-gray-700">
                            End-Up Point Cordinates (Lat, Lng)
                        </label>
                        <div className="w-full flex gap-2">
                            <div className="flex items-center gap-2">
                                <label>Lat</label>
                                <input
                                    id="endLat"
                                    name="endLat"
                                    type="number"
                                    value={formData.endLat ?? 0}
                                    onChange={handleChange}
                                    placeholder="e.g., 23.8103"
                                    className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:border-[#A1CB35] focus:ring-1 focus:ring-[#A1CB35]"
                                />
                            </div>
                            <div className="flex items-center gap-2">
                                <label>Lng</label>
                                <input
                                    id="endLng"
                                    name="endLng"
                                    type="number"
                                    value={formData.endLng ?? 0}
                                    onChange={handleChange}
                                    placeholder="e.g., 91.2570"
                                    className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:border-[#A1CB35] focus:ring-1 focus:ring-[#A1CB35]"
                                />
                            </div>
                        </div>
                    </div>
                </section>

                {/* 2. Vehicle Details */}
                <section className="space-y-4">
                    <h2 className="flex items-center gap-2 text-base font-bold text-gray-900 border-b border-gray-100 pb-2">
                        <Car className="w-4 h-4 text-[#5F8314]" />
                        Vehicle Details
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="flex flex-col gap-1.5">
                            <label htmlFor="vehicleType" className="text-sm font-medium text-gray-700">
                                Vehicle Type *
                            </label>
                            <select
                                id="vehicleType"
                                name="vehicleType"
                                value={formData.vehicleType}
                                onChange={handleChange}
                                className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm bg-white focus:outline-none focus:border-[#A1CB35] focus:ring-1 focus:ring-[#A1CB35] cursor-pointer"
                            >
                                <option value="car">Car / Sedan (4 seats)</option>
                                <option value="suv">SUV / Jeep (5-7 seats)</option>
                                <option value="microbus">Microbus / Hiace (7-12 seats)</option>
                                <option value="minibus">Mini Bus (15-25 seats)</option>
                                <option value="bus">Tourist Bus (30-45+ seats)</option>
                                <option value="cng">CNG / Auto</option>
                                <option value="bike">Motorbike</option>
                            </select>
                        </div>

                        <div className="flex flex-col gap-1.5">
                            <label htmlFor="vehicleModel" className="text-sm font-medium text-gray-700">
                                Brand, Model &amp; Year *
                            </label>
                            <input
                                id="vehicleModel"
                                name="vehicleModel"
                                type="text"
                                required
                                value={formData.vehicleModel}
                                onChange={handleChange}
                                placeholder="e.g., Toyota Noah 2019"
                                className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:border-[#A1CB35] focus:ring-1 focus:ring-[#A1CB35]"
                            />
                        </div>

                        <div className="flex flex-col gap-1.5">
                            <label htmlFor="luggageCapacity" className="text-sm font-medium text-gray-700">
                                Luggage Capacity
                            </label>
                            <input
                                id="luggageCapacity"
                                name="luggageCapacity"
                                type="text"
                                value={formData.luggageCapacity}
                                onChange={handleChange}
                                placeholder="e.g., 3 large bags + 2 backpacks"
                                className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:border-[#A1CB35] focus:ring-1 focus:ring-[#A1CB35]"
                            />
                        </div>

                        <label className="flex items-center gap-2.5 self-end pb-2.5 cursor-pointer text-sm text-gray-700">
                            <input
                                type="checkbox"
                                name="hasAC"
                                checked={formData.hasAC}
                                onChange={handleChange}
                                className="w-4 h-4 rounded border-gray-300 accent-[#A1CB35]"
                            />
                            Air Conditioned (AC)
                        </label>
                    </div>
                </section>

                {/* 3. Booking Mode & Seats */}
                <section className="space-y-4">
                    <h2 className="flex items-center gap-2 text-base font-bold text-gray-900 border-b border-gray-100 pb-2">
                        <Users className="w-4 h-4 text-[#5F8314]" />
                        Booking Type &amp; Seating
                    </h2>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        {[
                            { value: "full_car", label: "Full Car Only" },
                            { value: "per_seat", label: "Per Seat (Shared)" },
                            { value: "both", label: "Both Options" },
                        ].map((option) => (
                            <label
                                key={option.value}
                                className={`flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-medium cursor-pointer transition-colors ${formData.bookingType === option.value
                                    ? "border-[#A1CB35] bg-[#A1CB35]/15 text-[#1A2E05]"
                                    : "border-gray-200 bg-white text-gray-600 hover:bg-gray-50"
                                    }`}
                            >
                                <input
                                    type="radio"
                                    name="bookingType"
                                    value={option.value}
                                    checked={formData.bookingType === option.value}
                                    onChange={handleChange}
                                    className="sr-only"
                                />
                                {option.label}
                            </label>
                        ))}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="flex flex-col gap-1.5">
                            <label htmlFor="totalSeats" className="text-sm font-medium text-gray-700">
                                Total Passenger Seats *
                            </label>
                            <input
                                id="totalSeats"
                                name="totalSeats"
                                type="number"
                                min={1}
                                max={60}
                                required
                                value={formData.totalSeats}
                                onChange={handleChange}
                                className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:border-[#A1CB35] focus:ring-1 focus:ring-[#A1CB35]"
                            />
                        </div>

                        <div className="flex flex-col gap-1.5">
                            <label htmlFor="availableSeats" className="text-sm font-medium text-gray-700">
                                Available Seats *
                            </label>
                            <input
                                id="availableSeats"
                                name="availableSeats"
                                type="number"
                                min={1}
                                max={formData.totalSeats || 60}
                                required
                                value={formData.availableSeats}
                                onChange={handleChange}
                                className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:border-[#A1CB35] focus:ring-1 focus:ring-[#A1CB35]"
                            />
                        </div>
                    </div>
                </section>

                {/* 4. Pricing & Inclusions */}
                <section className="space-y-4">
                    <h2 className="flex items-center gap-2 text-base font-bold text-gray-900 border-b border-gray-100 pb-2">
                        <Banknote className="w-4 h-4 text-[#5F8314]" />
                        Pricing &amp; Inclusions
                    </h2>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        {showFullCarPrice && (
                            <div className="flex flex-col gap-1.5">
                                <label htmlFor="fullCarPrice" className="text-sm font-medium text-gray-700">
                                    Full Car Price (BDT) *
                                </label>
                                <input
                                    id="fullCarPrice"
                                    name="fullCarPrice"
                                    type="number"
                                    min={0}
                                    required={showFullCarPrice}
                                    value={formData.fullCarPrice}
                                    onChange={handleChange}
                                    placeholder="e.g., 6500"
                                    className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:border-[#A1CB35] focus:ring-1 focus:ring-[#A1CB35]"
                                />
                            </div>
                        )}

                        {showPerSeatPrice && (
                            <div className="flex flex-col gap-1.5">
                                <label htmlFor="perSeatPrice" className="text-sm font-medium text-gray-700">
                                    Per Seat Price (BDT) *
                                </label>
                                <input
                                    id="perSeatPrice"
                                    name="perSeatPrice"
                                    type="number"
                                    min={0}
                                    required={showPerSeatPrice}
                                    value={formData.perSeatPrice}
                                    onChange={handleChange}
                                    placeholder="e.g., 900"
                                    className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:border-[#A1CB35] focus:ring-1 focus:ring-[#A1CB35]"
                                />
                            </div>
                        )}

                        <div className="flex flex-col gap-1.5">
                            <label htmlFor="priceUnit" className="text-sm font-medium text-gray-700">
                                Pricing Unit
                            </label>
                            <select
                                id="priceUnit"
                                name="priceUnit"
                                value={formData.priceUnit}
                                onChange={handleChange}
                                className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm bg-white focus:outline-none focus:border-[#A1CB35] focus:ring-1 focus:ring-[#A1CB35] cursor-pointer"
                            >
                                <option value="trip">Per Trip</option>
                                <option value="day">Per Day</option>
                                <option value="hour">Per Hour</option>
                            </select>
                        </div>
                    </div>

                    <div className="flex flex-wrap gap-x-6 gap-y-2 pt-1 text-sm text-gray-700">
                        {[
                            { name: "includesFuel", label: "Fuel included" },
                            { name: "includesTolls", label: "Highway tolls included" },
                            { name: "includesParking", label: "Parking fees included" },
                            { name: "includesDriverFood", label: "Driver food/stay included" },
                        ].map((item) => (
                            <label key={item.name} className="flex items-center gap-2 cursor-pointer">
                                <input
                                    type="checkbox"
                                    name={item.name}
                                    checked={formData[item.name as keyof DriverListingFormData] as boolean}
                                    onChange={handleChange}
                                    className="w-4 h-4 rounded border-gray-300 accent-[#A1CB35]"
                                />
                                {item.label}
                            </label>
                        ))}
                    </div>
                </section>

                {/* 5. Schedule & Contact */}
                <section className="space-y-4">
                    <h2 className="flex items-center gap-2 text-base font-bold text-gray-900 border-b border-gray-100 pb-2">
                        <Calendar className="w-4 h-4 text-[#5F8314]" />
                        Schedule &amp; Contact
                    </h2>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="flex flex-col gap-1.5">
                            <label htmlFor="availableDate" className="text-sm font-medium text-gray-700">
                                Available / Departure Date
                            </label>
                            <input
                                id="availableDate"
                                name="availableDate"
                                type="date"
                                value={formData.availableDate}
                                onChange={handleChange}
                                className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:border-[#A1CB35] focus:ring-1 focus:ring-[#A1CB35]"
                            />
                        </div>

                        <div className="flex flex-col gap-1.5">
                            <label htmlFor="departureTime" className="text-sm font-medium text-gray-700">
                                Departure Time
                            </label>
                            <input
                                id="departureTime"
                                name="departureTime"
                                type="time"
                                value={formData.departureTime}
                                onChange={handleChange}
                                className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:border-[#A1CB35] focus:ring-1 focus:ring-[#A1CB35]"
                            />
                        </div>

                        <div className="flex flex-col gap-1.5">
                            <label htmlFor="phone" className="flex items-center gap-1.5 text-sm font-medium text-gray-700">
                                <Phone className="w-3.5 h-3.5 text-[#5F8314]" />
                                Phone / WhatsApp *
                            </label>
                            <input
                                id="phone"
                                name="phone"
                                type="tel"
                                required
                                value={formData.phone}
                                onChange={handleChange}
                                placeholder="e.g., +880 17XX-XXXXXX"
                                className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:border-[#A1CB35] focus:ring-1 focus:ring-[#A1CB35]"
                            />
                        </div>

                        <div className="flex flex-col gap-1.5">
                            <label htmlFor="languages" className="text-sm font-medium text-gray-700">
                                Languages Spoken
                            </label>
                            <input
                                id="languages"
                                name="languages"
                                type="text"
                                value={formData.languages}
                                onChange={handleChange}
                                placeholder="e.g., Bangla, English, Hindi"
                                className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:border-[#A1CB35] focus:ring-1 focus:ring-[#A1CB35]"
                            />
                        </div>
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <label htmlFor="description" className="text-sm font-medium text-gray-700">
                            Trip Notes / Driver Bio
                        </label>
                        <textarea
                            id="description"
                            name="description"
                            rows={3}
                            value={formData.description}
                            onChange={handleChange}
                            placeholder="Mention pickup flexibility, scenic stops, child seats, cancellation terms, etc."
                            className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:border-[#A1CB35] focus:ring-1 focus:ring-[#A1CB35]"
                        />
                    </div>
                </section>

                {/* Image & Description */}
                <div className="grid grid-cols-1 gap-4 text-sm">
                    <ImageUploadField
                        scope="hotel"
                        label="Cover Image"
                        value={formData.imageUrl ?? ""}
                        onChange={(url) =>
                            setFormData((prev) => ({ ...prev, imageUrl: url }))
                        }
                        disabled={isPending}
                    />
                </div>



                <button
                    type="submit"
                    disabled={isPending}
                    className="w-full py-3 px-5 bg-[#A1CB35] hover:bg-[#91ba29] disabled:opacity-70 text-[#1A2E05] font-bold rounded-xl transition-all cursor-pointer text-sm flex items-center justify-center gap-2"
                >
                    {isPending && <Loader2 className="w-4 h-4 animate-spin" />}
                    <span>
                        {isPending
                            ? isEditing
                                ? "Updating listing..."
                                : "Posting listing..."
                            : isEditing
                                ? "Update Driver Listing"
                                : "Publish Driver Listing"}
                    </span>
                </button>
            </form>
        </div>
    );
}
