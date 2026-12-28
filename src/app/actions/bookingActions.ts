"use server";

import { revalidatePath } from "next/cache";
import { ID, Permission, Query, Role, type Databases } from "node-appwrite";
import { getSession } from "@//lib/auth";
import { createAdminClient } from "@//lib/appwrite";

export type ListingType = "vehicle" | "hotel";

function getDbConfig() {
    return {
        databaseId:
            process.env.APPWRITE_DATABASE_ID ||
            process.env.NEXT_PUBLIC_APPWRITE_DATABASE_ID!,
        listingsId:
            process.env.APPWRITE_DRIVER_LISTINGS_COLLECTION_ID ||
            process.env.NEXT_PUBLIC_APPWRITE_DRIVER_LISTINGS_COLLECTION_ID!,
        hotelsId:
            process.env.APPWRITE_HOTEL_LISTINGS_COLLECTION_ID ||
            process.env.NEXT_PUBLIC_APPWRITE_HOTEL_LISTINGS_COLLECTION_ID ||
            "hotel_listings",
        requestsId:
            process.env.APPWRITE_BOOKING_REQUESTS_COLLECTION_ID ||
            process.env.NEXT_PUBLIC_APPWRITE_BOOKING_REQUESTS_COLLECTION_ID!,
        plansId:
            process.env.APPWRITE_TRIP_PLANS_COLLECTION_ID ||
            process.env.NEXT_PUBLIC_APPWRITE_TRIP_PLANS_COLLECTION_ID ||
            "trip_plans",
    };
}

// CUSTOMER: Outgoing booking requests sent by the logged-in traveler
export async function getMyBookingRequests() {
    const customerId = await getCurrentUserId();
    if (!customerId) {
        return { ok: false as const, error: "Not authenticated.", requests: [] };
    }

    const { databaseId, requestsId } = getDbConfig();
    const { databases } = await createAdminClient();

    try {
        const res = await databases.listDocuments(databaseId, requestsId, [
            Query.equal("customerId", customerId),
            Query.orderDesc("$createdAt"),
        ]);
        return { ok: true as const, requests: res.documents };
    } catch (err) {
        return {
            ok: false as const,
            error: err instanceof Error ? err.message : "Failed to load bookings.",
            requests: [],
        };
    }
} 

async function getCurrentUserId(): Promise<string | null> {
    const session = await getSession();
    return (
        (session as { authorId?: string; userId?: string } | null)?.authorId ??
        (session as { authorId?: string; userId?: string } | null)?.userId ??
        null
    );
}

function pickPositiveNumber(
    doc: Record<string, unknown>,
    keys: string[]
): number {
    for (const key of keys) {
        const raw = doc[key];
        if (raw === null || raw === undefined || raw === "") continue;
        const num = Number(raw);
        if (Number.isFinite(num) && num > 0) return num;
    }
    return 0;
}

function resolveListingPrice(
    listing: Record<string, unknown>,
    resolvedType: ListingType,
    reqDoc: Record<string, unknown>
): number {
    if (resolvedType === "hotel") {
        return pickPositiveNumber(listing, [
            "pricePerNight",
            "price_per_night",
            "roomPrice",
            "pricePerRoom",
            "price",
            "nightlyRate",
        ]);
    }

    const bookingType = String(listing.bookingType ?? reqDoc.bookingType ?? "");
    const vehicleKeys =
        bookingType === "full_car"
            ? [
                "fullCarPrice",
                "full_car_price",
                "perSeatPrice",
                "pricePerSeat",
                "price",
            ]
            : [
                "perSeatPrice",
                "per_seat_price",
                "pricePerSeat",
                "fullCarPrice",
                "price",
            ];

    return pickPositiveNumber(listing, vehicleKeys);
}

export type SendBookingRequestInput = {
    listingId: string;
    listingType?: ListingType;
    customerName: string;
    customerPhone: string;
    seatsRequested: number; // seats for vehicle, rooms for hotel
    checkInDate?: string; // required for hotel
    checkOutDate?: string; // required for hotel
};

// USER: Send booking request (vehicle or hotel)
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
        const targetCollectionId = listingType === "hotel" ? hotelsId : listingsId;
        const listing = await databases.getDocument(
            databaseId,
            targetCollectionId,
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
            driverId: ownerId,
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

        await databases.createDocument(databaseId, requestsId, ID.unique(), payload, [
            Permission.read(Role.user(customerId)),
            Permission.read(Role.user(ownerId)),
            Permission.update(Role.user(ownerId)),
        ]);

        revalidatePath("/driver/dashboard");
        revalidatePath("/hotel/dashboard");
        revalidatePath("/hotelier/dashboard");
        revalidatePath("/booking");
        return { ok: true as const };
    } catch (err) {
        return {
            ok: false as const,
            error: err instanceof Error ? err.message : "Failed to send request.",
        };
    }
}

// Helper: Upsert accepted booking into traveler's trip_plans cart
async function syncAcceptedBookingToPlan(
    databases: Databases,
    params: {
        databaseId: string;
        plansId: string;
        userId: string;
        itemId: string;
        itemType: ListingType;
        title: string;
        subtitle: string;
        price: number;
        quantity: number;
        date: string;
    }
) {
    const data = {
        userId: String(params.userId),
        itemId: String(params.itemId),
        itemType: params.itemType,
        title: String(params.title ?? "").slice(0, 255),
        subtitle: String(params.subtitle ?? "").slice(0, 255),
        price: Math.round(Number(params.price) || 0),
        quantity: Math.max(1, Math.round(Number(params.quantity) || 1)),
        date: String(params.date ?? ""),
    };

    let existingDocs: { $id: string }[] = [];
    try {
        const existing = await databases.listDocuments(
            params.databaseId,
            params.plansId,
            [
                Query.equal("userId", data.userId),
                Query.equal("itemType", data.itemType),
                Query.equal("itemId", data.itemId),
                Query.limit(1),
            ]
        );
        existingDocs = existing.documents;
    } catch {
        // Fallback if compound indexes aren't created yet
        const fallback = await databases.listDocuments(
            params.databaseId,
            params.plansId,
            [Query.equal("userId", data.userId), Query.limit(100)]
        );
        existingDocs = fallback.documents.filter(
            (d) =>
                String(d.itemType) === data.itemType &&
                String(d.itemId) === data.itemId
        );
    }

    if (existingDocs.length > 0) {
        await databases.updateDocument(
            params.databaseId,
            params.plansId,
            existingDocs[0].$id,
            data
        );
        return;
    }

    await databases.createDocument(
        params.databaseId,
        params.plansId,
        ID.unique(),
        data,
        [
            Permission.read(Role.user(data.userId)),
            Permission.update(Role.user(data.userId)),
            Permission.delete(Role.user(data.userId)),
        ]
    );
}

// Helper: Find listing in preferred collection, falling back to the other for legacy requests
async function findListingDocument(
    databases: Databases,
    databaseId: string,
    listingId: string,
    preferredType: ListingType,
    hotelsId: string,
    listingsId: string
) {
    const primaryCol = preferredType === "hotel" ? hotelsId : listingsId;
    const fallbackCol = preferredType === "hotel" ? listingsId : hotelsId;

    let primaryErr = "";
    let fallbackErr = "";

    try {
        const doc = await databases.getDocument(databaseId, primaryCol, listingId);
        return { doc, collectionId: primaryCol, resolvedType: preferredType };
    } catch (err) {
        primaryErr = err instanceof Error ? err.message : String(err);
    }

    const fallbackType: ListingType =
        preferredType === "hotel" ? "vehicle" : "hotel";

    try {
        const doc = await databases.getDocument(databaseId, fallbackCol, listingId);
        return { doc, collectionId: fallbackCol, resolvedType: fallbackType };
    } catch (err) {
        fallbackErr = err instanceof Error ? err.message : String(err);
    }

    throw new Error(
        `[lookup] db=${databaseId} id=${listingId} | primary(${primaryCol}): ${primaryErr} | fallback(${fallbackCol}): ${fallbackErr}`
    );
}

// DRIVER / HOTELIER: Accept or Reject request + add to customer's trip_plans
export async function updateBookingRequestStatus(
    requestId: string,
    status: "accepted" | "rejected"
) {
    const ownerId = await getCurrentUserId();
    if (!ownerId) {
        return { ok: false as const, error: "Not authenticated." };
    }

    const { databaseId, listingsId, hotelsId, requestsId, plansId } =
        getDbConfig();
    const { databases } = await createAdminClient();

    let reqDoc: Record<string, unknown>;
    try {
        const doc = await databases.getDocument(databaseId, requestsId, requestId);
        reqDoc = doc as unknown as Record<string, unknown>;
    } catch (err) {
        return {
            ok: false as const,
            error: `[request] '${requestId}' not found in '${requestsId}': ${err instanceof Error ? err.message : String(err)
                }`,
        };
    }

    try {
        if (String(reqDoc.driverId) !== ownerId) {
            return { ok: false as const, error: "Unauthorized." };
        }
        if (reqDoc.status !== "pending") {
            return { ok: false as const, error: "Request already handled." };
        }

        const preferredType: ListingType =
            reqDoc.listingType === "hotel" ? "hotel" : "vehicle";
        const unitsRequested = Number(reqDoc.seatsRequested ?? 0);
        const customerId = String(reqDoc.customerId ?? "");
        const listingId = String(reqDoc.listingId ?? "");

        if (!listingId) {
            return {
                ok: false as const,
                error: "Booking request is missing listingId.",
            };
        }

        let planWarning: string | null = null;

        if (status === "accepted") {
            // 1. Lookup listing
            let listing: Record<string, unknown>;
            let collectionId: string;
            let resolvedType: ListingType;

            try {
                const found = await findListingDocument(
                    databases,
                    databaseId,
                    listingId,
                    preferredType,
                    hotelsId,
                    listingsId
                );
                listing = found.doc as unknown as Record<string, unknown>;
                collectionId = found.collectionId;
                resolvedType = found.resolvedType;
            
            } catch (err) {
                return {
                    ok: false as const,
                    error: err instanceof Error ? err.message : String(err),
                };
            }

            // 2. Deduct inventory
            try {
                if (resolvedType === "hotel") {
                    const availableRooms = Number(listing.availableRooms ?? 0);
                    if (availableRooms < unitsRequested) {
                        return {
                            ok: false as const,
                            error: `Not enough rooms left (${availableRooms} available).`,
                        };
                    }

                    await databases.updateDocument(databaseId, collectionId, listingId, {
                        availableRooms: availableRooms - unitsRequested,
                    });
                } else {
                    const availableSeats = Number(listing.availableSeats ?? 0);
                    if (availableSeats < unitsRequested) {
                        return {
                            ok: false as const,
                            error: `Not enough seats left (${availableSeats} available).`,
                        };
                    }

                    await databases.updateDocument(databaseId, collectionId, listingId, {
                        availableSeats: availableSeats - unitsRequested,
                    });
                }
            } catch (err) {
                return {
                    ok: false as const,
                    error: `[inventory] Failed updating ${collectionId}: ${err instanceof Error ? err.message : String(err)
                        }`,
                };
            }

            // 3. Mark request accepted FIRST so inventory is never double-deducted on retry
            await databases.updateDocument(databaseId, requestsId, requestId, {
                status: "accepted",
            });

            // 4. Sync to customer's trip_plans (non-fatal warning if schema/env fails)
            try {
                if (customerId && plansId) {
                    const resolvedPrice = resolveListingPrice(
                        listing,
                        resolvedType,
                        reqDoc
                    );

                    await syncAcceptedBookingToPlan(databases, {
                        databaseId,
                        plansId,
                        userId: customerId,
                        itemId: listingId,
                        itemType: resolvedType,
                        title:
                            resolvedType === "hotel"
                                ? `${String(listing.hotelName ?? "Hotel")} — ${String(
                                    listing.roomTitle ?? "Room"
                                )}`
                                : `${String(listing.pickupPoint ?? "Pickup")} → ${String(
                                    listing.endPoint ?? "Destination"
                                )}`,
                        subtitle:
                            resolvedType === "hotel"
                                ? `${String(listing.location ?? "")} • ${reqDoc.checkInDate && reqDoc.checkOutDate
                                    ? `${reqDoc.checkInDate} → ${reqDoc.checkOutDate}`
                                    : "Confirmed stay"
                                }`
                                : `${String(listing.vehicleType ?? "Vehicle")} • ${String(
                                    listing.vehicleModel ?? ""
                                )}`,
                        price: resolvedPrice,
                        quantity: unitsRequested,
                        date:
                            resolvedType === "hotel"
                                ? String(reqDoc.checkInDate ?? "")
                                : String(listing.availableDate ?? ""),
                    });
                }
            } catch (err) {
                planWarning = err instanceof Error ? err.message : String(err);
                console.error("[trip_plans] Failed syncing plan:", planWarning);
            }
        } else {
            await databases.updateDocument(databaseId, requestsId, requestId, {
                status: "rejected",
            });
        }

        revalidatePath("/driver/dashboard");
        revalidatePath("/hotel/dashboard");
        revalidatePath("/hotelier/dashboard");
        revalidatePath("/vehicle");
        revalidatePath("/hotel");
        revalidatePath("/booking");
        revalidatePath("/planning");

        if (planWarning) {
            return {
                ok: true as const,
                warning: `Accepted, but failed adding to trip_plans: ${planWarning}`,
            };
        }

        return { ok: true as const };
    } catch (err) {
        return {
            ok: false as const,
            error: err instanceof Error ? err.message : "Failed to update status.",
        };
    }
}

// OWNER DASHBOARD: Incoming requests
export async function getDriverBookingRequests() {
    const ownerId = await getCurrentUserId();
    if (!ownerId) {
        return { ok: false as const, error: "Not authenticated.", requests: [] };
    }

    const { databaseId, requestsId } = getDbConfig();
    const { databases } = await createAdminClient();

    try {
        const res = await databases.listDocuments(databaseId, requestsId, [
            Query.equal("driverId", ownerId),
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