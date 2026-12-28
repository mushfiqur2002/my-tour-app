"use server";

import { Query } from "node-appwrite";
import { createAdminClient } from "@//lib/appwrite";

export type AcceptedAgencyBookingUser = {
    bookingId: string;
    customerId: string;
    customerName: string;
    customerPhone: string;
    listingId: string;
    driverId: string; // agency owner ID
    seatsRequested: number;
    $createdAt: string;
};

function getConfig() {
    const databaseId =
        process.env.APPWRITE_DATABASE_ID ||
        process.env.NEXT_PUBLIC_APPWRITE_DATABASE_ID;
    const collectionId =
        process.env.APPWRITE_AGENCY_BOOKINGS_COLLECTION_ID ||
        process.env.APPWRITE_BOOKING_REQUESTS_COLLECTION_ID ||
        "agency_bookings";

    if (!databaseId) {
        throw new Error("Missing Appwrite database ID.");
    }

    return { databaseId, collectionId };
}

/**
 * Returns all accepted agency bookings (optionally scoped to one package or agency)
 * plus a deduplicated list of accepted customerIds.
 */
export async function getAcceptedAgencyUsers(options?: {
    listingId?: string;
    agencyId?: string; // stored as driverId in booking_requests
}) {
    try {
        const { databaseId, collectionId } = getConfig();
        const { databases } = await createAdminClient();

        const queries = [
            Query.equal("status", "accepted"),
            Query.orderDesc("$createdAt"),
            Query.limit(100),
        ];

        // If using shared booking_requests, keep this filter; remove if your collection is strictly agency_bookings
        if (collectionId === "booking_requests") {
            queries.push(Query.equal("listingType", "agency"));
        }

        if (options?.listingId) {
            queries.push(Query.equal("listingId", options.listingId));
        }

        if (options?.agencyId) {
            queries.push(Query.equal("driverId", options.agencyId));
        }

        const res = await databases.listDocuments(databaseId, collectionId, queries);

        const bookings: AcceptedAgencyBookingUser[] = res.documents.map((doc) => ({
            bookingId: String(doc.$id),
            customerId: String(doc.customerId ?? ""),
            customerName: String(doc.customerName ?? ""),
            customerPhone: String(doc.customerPhone ?? ""),
            listingId: String(doc.listingId ?? doc.packageId ?? ""),
            driverId: String(doc.driverId ?? doc.agencyId ?? ""),
            seatsRequested: Number(doc.seatsRequested ?? doc.travelersCount ?? 1),
            $createdAt: String(doc.$createdAt ?? ""),
        }));

        const acceptedUserIds = Array.from(
            new Set(bookings.map((b) => b.customerId).filter(Boolean))
        );

        return {
            ok: true as const,
            acceptedUserIds,
            bookings,
        };
    } catch (err) {
        return {
            ok: false as const,
            error: err instanceof Error ? err.message : "Failed to check accepted users.",
            acceptedUserIds: [] as string[],
            bookings: [] as AcceptedAgencyBookingUser[],
        };
    }
}

/**
 * Quick boolean check for a single user (optionally for a specific package).
 */
export async function isUserAcceptedForAgency(
    customerId: string,
    listingId?: string
): Promise<boolean> {
    if (!customerId) return false;

    try {
        const { databaseId, collectionId } = getConfig();
        const { databases } = await createAdminClient();

        const queries = [
            Query.equal("customerId", customerId),
            Query.equal("status", "accepted"),
            Query.limit(1),
        ];

        if (collectionId === "booking_requests") {
            queries.push(Query.equal("listingType", "agency"));
        }

        if (listingId) {
            queries.push(Query.equal("listingId", listingId));
        }

        const res = await databases.listDocuments(databaseId, collectionId, queries);
        return res.documents.length > 0;
    } catch {
        return false;
    }
}