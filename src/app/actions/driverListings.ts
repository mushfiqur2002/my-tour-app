"use server";

import { revalidatePath } from "next/cache";
import { ID, Permission, Query, Role } from "node-appwrite";
import { getSession } from "@//lib/auth";
import { createAdminClient } from "@//lib/appwrite";
import type { DriverListingFormData } from "@//components/driver/DriverListingFormData";



export type CreateDriverListingResult =
    | { ok: true; id: string }
    | { ok: false; error: string };

function parsePrice(raw: string): number | null {
    const trimmed = String(raw ?? "").trim();
    if (!trimmed) return null;
    const n = Number(trimmed);
    if (!Number.isFinite(n) || n < 0) return Number.NaN;
    return Math.round(n);
}

export async function createDriverListing(
    input: DriverListingFormData
): Promise<CreateDriverListingResult> {
    const session = await getSession();
    const ownerId =
        (session as { authorId?: string; userId?: string } | null)?.authorId ??
        (session as { authorId?: string; userId?: string } | null)?.userId;

    if (!ownerId) {
        return { ok: false, error: "You must be signed in to post a listing." };
    }

    if (!input.pickupPoint?.trim() || !input.endPoint?.trim() || !input.vehicleModel?.trim() || !input.phone?.trim()) {
        return { ok: false, error: "Please fill pickup, destination, vehicle model, and phone." };
    }

    const fullCarPrice =
        input.bookingType === "full_car" || input.bookingType === "both"
            ? parsePrice(input.fullCarPrice)
            : null;

    const perSeatPrice =
        input.bookingType === "per_seat" || input.bookingType === "both"
            ? parsePrice(input.perSeatPrice)
            : null;

    if ((fullCarPrice !== null && Number.isNaN(fullCarPrice)) || (perSeatPrice !== null && Number.isNaN(perSeatPrice))) {
        return { ok: false, error: "Enter valid non-negative prices." };
    }

    const databaseId =
        process.env.APPWRITE_DATABASE_ID || process.env.NEXT_PUBLIC_APPWRITE_DATABASE_ID;
    const collectionId =
        process.env.APPWRITE_DRIVER_LISTINGS_COLLECTION_ID ||
        process.env.NEXT_PUBLIC_APPWRITE_DRIVER_LISTINGS_COLLECTION_ID;

    if (!databaseId || !collectionId) {
        return { ok: false, error: "Missing Appwrite database or collection ID env vars." };
    }

    try {
        const { databases } = await createAdminClient();

        const doc = await databases.createDocument(
            databaseId,
            collectionId,
            ID.unique(),
            {
                authorId: ownerId,
                pickupPoint: input.pickupPoint.trim(),
                pickupLat: input.pickupLat ?? null,
                pickupLng: input.pickupLng ?? null,
                endPoint: input.endPoint.trim(),
                endLat: input.endLat ?? null,
                endLng: input.endLng ?? null,
                vehicleType: input.vehicleType,
                vehicleModel: input.vehicleModel.trim(),
                hasAC: Boolean(input.hasAC),
                bookingType: input.bookingType,
                totalSeats: Number(input.totalSeats) || 1,
                availableSeats: Number(input.availableSeats) || 1,
                luggageCapacity: (input.luggageCapacity || "").trim(),
                fullCarPrice,
                perSeatPrice,
                priceUnit: input.priceUnit,
                includesFuel: Boolean(input.includesFuel),
                includesTolls: Boolean(input.includesTolls),
                includesParking: Boolean(input.includesParking),
                includesDriverFood: Boolean(input.includesDriverFood),
                availableDate: input.availableDate || null,
                departureTime: input.departureTime || null,
                phone: input.phone.trim(),
                languages: (input.languages || "").trim(),
                description: (input.description || "").trim(),
            },
            [
                Permission.read(Role.any()),
                Permission.update(Role.user(ownerId)),
                Permission.delete(Role.user(ownerId)),
            ]
        );

        revalidatePath("/");
        revalidatePath("/driver/form");
        return { ok: true, id: doc.$id };
    } catch (err) {
        console.error("[createDriverListing] Appwrite error:", err);
        return {
            ok: false,
            error: err instanceof Error ? err.message : "Failed to save driver listing.",
        };
    }
}



export async function getMyDriverListings() {
    const session = await getSession();
    const ownerId =
        (session as { authorId?: string; userId?: string } | null)?.authorId ??
        (session as { authorId?: string; userId?: string } | null)?.userId;

    if (!ownerId) {
        return { ok: false as const, error: "You must be signed in to view your listings.", listings: [] };
    }

    const databaseId =
        process.env.NEXT_PUBLIC_APPWRITE_DATABASE_ID;
    const collectionId =
        process.env.NEXT_PUBLIC_APPWRITE_DRIVER_LISTINGS_COLLECTION_ID;

    if (!databaseId || !collectionId) {
        return { ok: false as const, error: "Missing Appwrite database or collection ID.", listings: [] };
    }

    try {
        const { databases } = await createAdminClient();
        const res = await databases.listDocuments(databaseId, collectionId, [
            Query.equal("authorId", ownerId),
            Query.orderDesc("$createdAt"),
        ]);

        return { ok: true as const, listings: res.documents };
    } catch (err) {
        console.error("[getMyDriverListings] Appwrite error:", err);
        return {
            ok: false as const,
            error: err instanceof Error ? err.message : "Failed to load listings.",
            listings: [],
        };
    }
}

export async function getDriverListingById(listingId: string) {
    const ownerId = await getOwnerId();
    if (!ownerId) {
        return { ok: false as const, error: "You must be signed in to edit a listing.", listing: null };
    }

    const { databaseId, listingsId } = getDbConfig();
    if (!databaseId || !listingsId) {
        return { ok: false as const, error: "Missing Appwrite configuration.", listing: null };
    }

    try {
        const { databases } = await createAdminClient();
        const doc = await databases.getDocument(databaseId, listingsId, listingId);

        if (doc.authorId !== ownerId) {
            return { ok: false as const, error: "You do not have permission to edit this listing.", listing: null };
        }

        return { ok: true as const, listing: doc };
    } catch (err) {
        return {
            ok: false as const,
            error: err instanceof Error ? err.message : "Listing not found.",
            listing: null,
        };
    }
}

function getDbConfig() {
    const databaseId =
        process.env.APPWRITE_DATABASE_ID || process.env.NEXT_PUBLIC_APPWRITE_DATABASE_ID;
    const listingsId =
        process.env.APPWRITE_DRIVER_LISTINGS_COLLECTION_ID ||
        process.env.NEXT_PUBLIC_APPWRITE_DRIVER_LISTINGS_COLLECTION_ID;
    const requestsId =
        process.env.APPWRITE_BOOKING_REQUESTS_COLLECTION_ID ||
        process.env.NEXT_PUBLIC_APPWRITE_BOOKING_REQUESTS_COLLECTION_ID;
    return { databaseId, listingsId, requestsId };
}

async function getOwnerId(): Promise<string | null> {
    const session = await getSession();
    return (
        (session as { authorId?: string; userId?: string } | null)?.authorId ??
        (session as { authorId?: string; userId?: string } | null)?.userId ??
        null
    );
}

// 1. Customer sends a booking request
export async function sendBookingRequest(input: {
    listingId: string;
    customerName: string;
    customerPhone: string;
    seatsRequested: number;
    note?: string;
}) {
    const customerId = await getOwnerId();
    if (!customerId) return { ok: false as const, error: "Sign in to send a request." };

    const { databaseId, listingsId, requestsId } = getDbConfig();
    if (!databaseId || !listingsId || !requestsId) {
        return { ok: false as const, error: "Missing Appwrite configuration." };
    }

    try {
        const { databases } = await createAdminClient();
        const listing = await databases.getDocument(databaseId, listingsId, input.listingId);

        const seats = Math.max(1, Math.trunc(input.seatsRequested));
        if (seats > Number(listing.availableSeats)) {
            return { ok: false as const, error: "Not enough available seats." };
        }

        const reqDoc = await databases.createDocument(
            databaseId,
            requestsId,
            ID.unique(),
            {
                listingId: listing.$id,
                driverId: listing.authorId,
                customerId,
                customerName: input.customerName.trim(),
                customerPhone: input.customerPhone.trim(),
                seatsRequested: seats,
                status: "pending",
                note: (input.note || "").trim(),
            },
            [
                Permission.read(Role.user(customerId)),
                Permission.read(Role.user(listing.authorId)),
                Permission.update(Role.user(listing.authorId)),
                Permission.delete(Role.user(customerId)),
            ]
        );

        revalidatePath("/driver/listings");
        return { ok: true as const, id: reqDoc.$id };
    } catch (err) {
        return {
            ok: false as const,
            error: err instanceof Error ? err.message : "Failed to send booking request.",
        };
    }
}

// 2. Driver fetches incoming requests for their listings
export async function getDriverBookingRequests() {
    const driverId = await getOwnerId();
    if (!driverId) return { ok: false as const, error: "Not signed in.", requests: [] };

    const { databaseId, requestsId } = getDbConfig();
    if (!databaseId || !requestsId) {
        return { ok: false as const, error: "Missing Appwrite configuration.", requests: [] };
    }

    try {
        const { databases } = await createAdminClient();
        const res = await databases.listDocuments(databaseId, requestsId, [
            Query.equal("driverId", driverId),
            Query.orderDesc("$createdAt"),
        ]);
        return { ok: true as const, requests: res.documents };
    } catch (err) {
        return {
            ok: false as const,
            error: err instanceof Error ? err.message : "Failed to load requests.",
            requests: [],
        };
    }
}

// 3. Driver accepts or rejects a booking request
export async function updateBookingRequestStatus(
    requestId: string,
    nextStatus: "accepted" | "rejected"
) {
    const driverId = await getOwnerId();
    if (!driverId) return { ok: false as const, error: "Not signed in." };

    const { databaseId, listingsId, requestsId } = getDbConfig();
    if (!databaseId || !listingsId || !requestsId) {
        return { ok: false as const, error: "Missing Appwrite configuration." };
    }

    try {
        const { databases } = await createAdminClient();
        const requestDoc = await databases.getDocument(databaseId, requestsId, requestId);

        if (requestDoc.driverId !== driverId) {
            return { ok: false as const, error: "You do not own this booking request." };
        }

        if (requestDoc.status === nextStatus) {
            return { ok: true as const };
        }

        // If accepting, deduct seats from the listing
        if (nextStatus === "accepted" && requestDoc.status !== "accepted") {
            const listing = await databases.getDocument(
                databaseId,
                listingsId,
                requestDoc.listingId
            );
            const remaining = Number(listing.availableSeats) - Number(requestDoc.seatsRequested);
            if (remaining < 0) {
                return { ok: false as const, error: "Not enough seats left to accept." };
            }
            await databases.updateDocument(databaseId, listingsId, listing.$id, {
                availableSeats: remaining,
            });
        }

        await databases.updateDocument(databaseId, requestsId, requestId, {
            status: nextStatus,
        });

        revalidatePath("/driver/listings");
        return { ok: true as const };
    } catch (err) {
        return {
            ok: false as const,
            error: err instanceof Error ? err.message : "Failed to update request status.",
        };
    }
}

// 4. Delete a listing (owner only)
export async function deleteDriverListing(listingId: string) {
    const ownerId = await getOwnerId();
    if (!ownerId) return { ok: false as const, error: "Not signed in." };

    const { databaseId, listingsId } = getDbConfig();
    if (!databaseId || !listingsId) {
        return { ok: false as const, error: "Missing Appwrite configuration." };
    }

    try {
        const { databases } = await createAdminClient();
        const existing = await databases.getDocument(databaseId, listingsId, listingId);
        if (existing.authorId !== ownerId) {
            return { ok: false as const, error: "Unauthorized." };
        }

        await databases.deleteDocument(databaseId, listingsId, listingId);
        revalidatePath("/");
        revalidatePath("/driver/listings");
        return { ok: true as const };
    } catch (err) {
        return {
            ok: false as const,
            error: err instanceof Error ? err.message : "Failed to delete listing.",
        };
    }
}

// 5. Update a listing (owner only)
export async function updateDriverListing(
    listingId: string,
    input: Partial<DriverListingFormData>
) {
    const ownerId = await getOwnerId();
    if (!ownerId) return { ok: false as const, error: "Not signed in." };

    const { databaseId, listingsId } = getDbConfig();
    if (!databaseId || !listingsId) {
        return { ok: false as const, error: "Missing Appwrite configuration." };
    }

    try {
        const { databases } = await createAdminClient();
        const existing = await databases.getDocument(databaseId, listingsId, listingId);
        if (existing.authorId !== ownerId) {
            return { ok: false as const, error: "Unauthorized." };
        }

        await databases.updateDocument(databaseId, listingsId, listingId, {
            ...(input.pickupPoint !== undefined && { pickupPoint: input.pickupPoint.trim() }),
            ...(input.endPoint !== undefined && { endPoint: input.endPoint.trim() }),
            ...(input.vehicleModel !== undefined && { vehicleModel: input.vehicleModel.trim() }),
            ...(input.availableSeats !== undefined && {
                availableSeats: Math.max(0, Math.trunc(input.availableSeats)),
            }),
            ...(input.phone !== undefined && { phone: input.phone.trim() }),
            ...(input.description !== undefined && { description: input.description.trim() }),
        });

        revalidatePath("/");
        revalidatePath("/driver/listings");
        return { ok: true as const };
    } catch (err) {
        return {
            ok: false as const,
            error: err instanceof Error ? err.message : "Failed to update listing.",
        };
    }
}