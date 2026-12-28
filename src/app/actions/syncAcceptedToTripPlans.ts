"use server";

import { ID, Query } from "node-appwrite";
import { revalidatePath } from "next/cache";
import { createAdminClient } from "@//lib/appwrite";

export type SyncTripPlansResult = {
    ok: boolean;
    checkedCount: number;
    syncedCount: number;
    createdCount: number;
    updatedCount: number;
    acceptedUserIds: string[];
    errors: string[];
};

function getConfig() {
    const databaseId =
        process.env.APPWRITE_DATABASE_ID ||
        process.env.NEXT_PUBLIC_APPWRITE_DATABASE_ID;
    const bookingsCollectionId =
        process.env.APPWRITE_AGENCY_BOOKINGS_COLLECTION_ID ||
        process.env.APPWRITE_BOOKING_REQUESTS_COLLECTION_ID ||
        "agency_bookings";
    const tripPlansCollectionId =
        process.env.APPWRITE_TRIP_PLANS_COLLECTION_ID || "trip_plans";

    if (!databaseId) {
        throw new Error("Missing Appwrite database ID.");
    }

    return { databaseId, bookingsCollectionId, tripPlansCollectionId };
}

/**
 * Finds all accepted agency bookings, deduplicates users, and stores/updates
 * each one in the `trip_plans` collection keyed by `requestId`.
 */
export async function syncAcceptedAgencyUsersToTripPlans(options?: {
    listingId?: string;
    agencyId?: string; // stored as driverId in booking_requests
}): Promise<SyncTripPlansResult> {
    const errors: string[] = [];
    const acceptedUserSet = new Set<string>();

    let createdCount = 0;
    let updatedCount = 0;

    try {
        const { databaseId, bookingsCollectionId, tripPlansCollectionId } =
            getConfig();
        const { databases } = await createAdminClient();

        const queries = [
            Query.equal("status", "accepted"),
            Query.orderDesc("$createdAt"),
            Query.limit(100),
        ];

        if (bookingsCollectionId === "booking_requests") {
            queries.push(Query.equal("listingType", "agency"));
        }
        if (options?.listingId) {
            queries.push(Query.equal("listingId", options.listingId));
        }
        if (options?.agencyId) {
            queries.push(Query.equal("driverId", options.agencyId));
        }

        const res = await databases.listDocuments(
            databaseId,
            bookingsCollectionId,
            queries
        );

        for (const doc of res.documents) {
            const requestId = String(doc.$id);
            const customerId = String(doc.customerId ?? "").trim();
            const listingId = String(doc.listingId ?? doc.packageId ?? "").trim();
            const driverId = String(doc.driverId ?? doc.agencyId ?? "").trim();
            const seatsRequested = Number(
                doc.seatsRequested ?? doc.travelersCount ?? 1
            );

            if (!customerId) continue;
            acceptedUserSet.add(customerId);

            const payload = {
                customerId,
                requestId,
                listingType: "agency",
                listingId,
                driverId,
                seatsRequested: Math.max(1, seatsRequested),
                status: "confirmed",
            };

            try {
                const existing = await databases.listDocuments(
                    databaseId,
                    tripPlansCollectionId,
                    [Query.equal("requestId", requestId), Query.limit(1)]
                );

                if (existing.documents[0]) {
                    await databases.updateDocument(
                        databaseId,
                        tripPlansCollectionId,
                        existing.documents[0].$id,
                        payload
                    );
                    updatedCount += 1;
                } else {
                    await databases.createDocument(
                        databaseId,
                        tripPlansCollectionId,
                        ID.unique(),
                        payload
                    );
                    createdCount += 1;
                }
            } catch (err) {
                errors.push(
                    `requestId=${requestId}: ${err instanceof Error ? err.message : "Failed to save trip_plans row"
                    }`
                );
            }
        }

        revalidatePath("/planning");
        revalidatePath("/booking");
        revalidatePath("/agency/dashboard");

        return {
            ok: errors.length === 0,
            checkedCount: res.documents.length,
            syncedCount: createdCount + updatedCount,
            createdCount,
            updatedCount,
            acceptedUserIds: Array.from(acceptedUserSet),
            errors,
        };
    } catch (err) {
        return {
            ok: false,
            checkedCount: 0,
            syncedCount: 0,
            createdCount: 0,
            updatedCount: 0,
            acceptedUserIds: [],
            errors: [
                err instanceof Error ? err.message : "Failed to sync accepted users.",
            ],
        };
    }
}