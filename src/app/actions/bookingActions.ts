"use server";

import { revalidatePath } from "next/cache";
import { ID, Permission, Query, Role } from "node-appwrite";
import { getSession } from "@//lib/auth";
import { createAdminClient } from "@//lib/appwrite";

function getDbConfig() {
    return {
        databaseId: process.env.NEXT_PUBLIC_APPWRITE_DATABASE_ID!,
        listingsId: process.env.NEXT_PUBLIC_APPWRITE_DRIVER_LISTINGS_COLLECTION_ID,
        requestsId: process.env.NEXT_PUBLIC_APPWRITE_BOOKING_REQUESTS_COLLECTION_ID,
        hotelsId: process.env.NEXT_PUBLIC_APPWRITE_HOTEL_LISTINGS_COLLECTION_ID
    };
}

async function getCurrentUserId(): Promise<string | null> {
    const session = await getSession();
    return (
        (session as { authorId?: string; userId?: string } | null)?.authorId ??
        (session as { authorId?: string; userId?: string } | null)?.userId ??
        null
    );
}

export type ListingType = "vehicle" | "hotel";
export type SendBookingRequestInput = {
    listingId: string;
    listingType?: ListingType; // defaults to "vehicle"
    customerName: string;
    customerPhone: string;
    seatsRequested: number; // seats for vehicle, rooms for hotel
    checkInDate?: string; // required for hotel
    checkOutDate?: string;
};


// USER SIDE: Send a booking request
export async function sendBookingRequest(input: SendBookingRequestInput) {
    const customerId = await getCurrentUserId();
    if (!customerId) {
        return { ok: false as const, error: "Please sign in to send a request." };
    }

    const listingType: ListingType = input.listingType ?? "vehicle";
    const unitsRequested = Number(input.seatsRequested ?? 0);

    if (!Number.isFinite(unitsRequested) || unitsRequested < 1) {
        return {
            ok: false as const,
            error:
                listingType === "hotel"
                    ? "Please select at least 1 room."
                    : "Please select at least 1 seat.",
        };
    }

    if (listingType === "hotel") {
        if (!input.checkInDate || !input.checkOutDate) {
            return {
                ok: false as const,
                error: "Check-in and check-out dates are required for hotel bookings.",
            };
        }
        if (input.checkOutDate <= input.checkInDate) {
            return {
                ok: false as const,
                error: "Check-out date must be after check-in date.",
            };
        }
    }

    const { databaseId, listingsId, hotelsId, requestsId } = getDbConfig();
    const { databases } = await createAdminClient();

    try {
        const targetCollectionId =
            listingType === "hotel" ? hotelsId : listingsId;
        const listing = await databases.getDocument(
            databaseId,
            targetCollectionId as string,
            input.listingId
        );

        const ownerId = String(listing.authorId);
        const availableUnits =
            listingType === "hotel"
                ? Number(listing.availableRooms ?? 0)
                : Number(listing.availableSeats ?? 0);

        if (unitsRequested > availableUnits) {
            return {
                ok: false as const,
                error:
                    listingType === "hotel"
                        ? `Only ${availableUnits} room(s) available.`
                        : `Only ${availableUnits} seat(s) available.`,
            };
        }

        const payload: Record<string, unknown> = {
            listingId: input.listingId,
            listingType,
            driverId: ownerId, // keeps compatibility with your existing dashboard query
            customerId,
            customerName: input.customerName.trim(),
            customerPhone: input.customerPhone.trim(),
            seatsRequested: unitsRequested,
            status: "pending",
        };

        if (listingType === "hotel") {
            payload.checkInDate = input.checkInDate;
            payload.checkOutDate = input.checkOutDate;
        }

        await databases.createDocument(
            databaseId,
            requestsId as string,
            ID.unique(),
            payload,
            [
                Permission.read(Role.user(customerId)),
                Permission.read(Role.user(ownerId)),
                Permission.update(Role.user(ownerId)),
            ]
        );

        revalidatePath("/driver/dashboard");
        revalidatePath("/hotel/dashboard");
        revalidatePath("/booking");
        return { ok: true as const };
    } catch (err) {
        return {
            ok: false as const,
            error: err instanceof Error ? err.message : "Failed to send request.",
        };
    }
}

// DRIVER SIDE: Load incoming requests for logged-in driver
export async function getDriverBookingRequests() {
    const driverId = await getCurrentUserId();
    if (!driverId) {
        return { ok: false as const, error: "Not authenticated.", requests: [] };
    }

    const { databaseId, requestsId } = getDbConfig();
    const { databases } = await createAdminClient();

    try {
        const res = await databases.listDocuments(databaseId, requestsId as string, [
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

// DRIVER SIDE: Accept or Reject a request
export async function updateBookingRequestStatus(
    requestId: string,
    status: "accepted" | "rejected"
) {
    const ownerId = await getCurrentUserId();
    if (!ownerId) {
        return { ok: false as const, error: "Not authenticated." };
    }

    const { databaseId, listingsId, hotelsId, requestsId } = getDbConfig();
    const { databases } = await createAdminClient();

    try {
        const reqDoc = await databases.getDocument(databaseId, requestsId as string, requestId);

        if (String(reqDoc.driverId) !== ownerId) {
            return { ok: false as const, error: "Unauthorized." };
        }
        if (reqDoc.status !== "pending") {
            return { ok: false as const, error: "Request already handled." };
        }

        const listingType: ListingType =
            reqDoc.listingType === "hotel" ? "hotel" : "vehicle";
        const unitsRequested = Number(reqDoc.seatsRequested ?? 0);

        if (status === "accepted") {
            const targetCollectionId =
                listingType === "hotel" ? hotelsId : listingsId;
            const listing = await databases.getDocument(
                databaseId,
                targetCollectionId as string,
                String(reqDoc.listingId)
            );

            if (listingType === "hotel") {
                const availableRooms = Number(listing.availableRooms ?? 0);
                if (availableRooms < unitsRequested) {
                    return {
                        ok: false as const,
                        error: `Not enough rooms left (${availableRooms} available).`,
                    };
                }

                await databases.updateDocument(
                    databaseId,
                    hotelsId as string,
                    String(reqDoc.listingId),
                    { availableRooms: availableRooms - unitsRequested }
                );
            } else {
                const availableSeats = Number(listing.availableSeats ?? 0);
                if (availableSeats < unitsRequested) {
                    return {
                        ok: false as const,
                        error: `Not enough seats left (${availableSeats} available).`,
                    };
                }

                await databases.updateDocument(
                    databaseId,
                    listingsId as string,
                    String(reqDoc.listingId),
                    { availableSeats: availableSeats - unitsRequested }
                );
            }
        }

        await databases.updateDocument(databaseId, requestsId as string, requestId, { status });

        revalidatePath("/driver/dashboard");
        revalidatePath("/hotel/dashboard");
        revalidatePath("/vehicle");
        revalidatePath("/hotel");
        revalidatePath("/booking");
        return { ok: true as const };
    } catch (err) {
        return {
            ok: false as const,
            error: err instanceof Error ? err.message : "Failed to update status.",
        };
    }
}

// USER SIDE: Load booking requests sent by the logged-in user
export async function getMyBookingRequests() {
    const customerId = await getCurrentUserId();
    if (!customerId) {
        return {
            ok: false as const,
            error: "Please sign in to view your bookings.",
            requests: [],
        };
    }

    const { databaseId, listingsId, requestsId } = getDbConfig();
    const usersCollectionId =
        process.env.APPWRITE_USERS_COLLECTION_ID ||
        process.env.NEXT_PUBLIC_APPWRITE_USERS_COLLECTION_ID!;

    const { databases } = await createAdminClient();

    try {
        const res = await databases.listDocuments(databaseId, requestsId as string, [
            Query.equal("customerId", customerId),
            Query.orderDesc("$createdAt"),
        ]);

        const requests = res.documents;
        if (requests.length === 0) {
            return { ok: true as const, requests: [] };
        }

        // Fetch matching listings (for route & driver phone) and drivers (for name)
        const listingIds = [...new Set(requests.map((r) => String(r.listingId)).filter(Boolean))];
        const driverIds = [...new Set(requests.map((r) => String(r.driverId)).filter(Boolean))];

        const [listingsRes, usersRes] = await Promise.all([
            listingIds.length > 0
                ? databases.listDocuments(databaseId, listingsId as string, [
                    Query.equal("$id", listingIds),
                    Query.limit(100),
                ])
                : Promise.resolve({ documents: [] }),
            driverIds.length > 0 && usersCollectionId
                ? databases.listDocuments(databaseId, usersCollectionId, [
                    Query.equal("authorId", driverIds),
                    Query.limit(100),
                ])
                : Promise.resolve({ documents: [] }),
        ]);

        const listingMap = new Map(listingsRes.documents.map((doc) => [doc.$id, doc]));
        const driverMap = new Map(
            usersRes.documents.map((doc) => [String(doc.authorId ?? doc.$id), doc])
        );

        const enriched = requests.map((req) => {
            const listing = listingMap.get(String(req.listingId));
            const driver = driverMap.get(String(req.driverId));

            return {
                ...req,
                pickupPoint: String(listing?.pickupPoint ?? "Unknown pickup"),
                endPoint: String(listing?.endPoint ?? "Unknown destination"),
                driverPhone: String(listing?.phone ?? "Not provided"),
                driverName: String(driver?.name ?? "Driver"),
            };
        });

        return { ok: true as const, requests: enriched };
    } catch (err) {
        return {
            ok: false as const,
            error: err instanceof Error ? err.message : "Failed to load bookings.",
            requests: [],
        };
    }
}