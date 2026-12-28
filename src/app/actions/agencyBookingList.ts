"use server";

import { Query } from "node-appwrite";
import { createAdminClient } from "@//lib/appwrite";

export type AgencyBookingRow = {
    $id: string;
    $createdAt: string;
    customerId: string;
    customerName: string;
    customerPhone: string;
    listingId: string;
    driverId: string;
    seatsRequested: number;
    status: "pending" | "accepted" | "rejected";
    note: string;
};

function getAgencyBookingsConfig() {
    const databaseId =
        process.env.APPWRITE_DATABASE_ID ||
        process.env.NEXT_PUBLIC_APPWRITE_DATABASE_ID;

    const agencyBooking =
        process.env.NEXT_PUBLIC_APPWRITE_AGENCY_BOOKINGS_COLLECTION_ID ||
        process.env.APPWRITE_AGENCY_BOOKINGS_COLLECTION_ID ||
        process.env.APPWRITE_BOOKING_REQUESTS_COLLECTION_ID ||
        "booking_requests";

    if (!databaseId) {
        throw new Error("Missing Appwrite database ID.");
    }

    return { databaseId, agencyBooking };
}

export async function getAgencyBookings(options?: {
    agencyId?: string;
    customerId?: string;
    status?: "pending" | "accepted" | "rejected";
}) {
    try {
        const { databaseId, agencyBooking } = getAgencyBookingsConfig();
        const { databases } = await createAdminClient();

        const queries = [Query.orderDesc("$createdAt"), Query.limit(100)];

        if (agencyBooking === "booking_requests") {
            queries.push(Query.equal("listingType", "agency"));
        }
        if (options?.agencyId) {
            queries.push(Query.equal("driverId", options.agencyId));
        }
        if (options?.customerId) {
            queries.push(Query.equal("customerId", options.customerId));
        }
        if (options?.status) {
            queries.push(Query.equal("status", options.status));
        }

        const res = await databases.listDocuments(databaseId, agencyBooking, queries);

        const bookings: AgencyBookingRow[] = res.documents.map((doc) => {
            const rawStatus = String(doc.status ?? "pending");
            const status: AgencyBookingRow["status"] =
                rawStatus === "accepted" || rawStatus === "rejected"
                    ? rawStatus
                    : "pending";

            return {
                $id: String(doc.$id),
                $createdAt: String(doc.$createdAt ?? ""),
                customerId: String(doc.customerId ?? ""),
                customerName: String(doc.customerName ?? ""),
                customerPhone: String(doc.customerPhone ?? ""),
                listingId: String(doc.listingId ?? doc.packageId ?? ""),
                driverId: String(doc.driverId ?? doc.agencyId ?? ""),
                seatsRequested: Number(doc.seatsRequested ?? doc.travelersCount ?? 1),
                status,
                note: String(doc.note ?? ""),
            };
        });

        return { ok: true as const, bookings };
    } catch (err) {
        return {
            ok: false as const,
            error:
                err instanceof Error ? err.message : "Failed to fetch agency bookings.",
            bookings: [] as AgencyBookingRow[],
        };
    }
}