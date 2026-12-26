"use server";

import { revalidatePath } from "next/cache";
import { ID, Permission, Query, Role } from "node-appwrite";
import { getSession } from "@//lib/auth";
import { createAdminClient } from "@//lib/appwrite";

function getDbConfig() {
    return {
        databaseId:
            process.env.APPWRITE_DATABASE_ID ||
            process.env.NEXT_PUBLIC_APPWRITE_DATABASE_ID,
        listingsId:
            process.env.APPWRITE_DRIVER_LISTINGS_COLLECTION_ID ||
            process.env.NEXT_PUBLIC_APPWRITE_DRIVER_LISTINGS_COLLECTION_ID,
        plansId:
            process.env.APPWRITE_TRIP_PLANS_COLLECTION_ID ||
            process.env.NEXT_PUBLIC_APPWRITE_TRIP_PLANS_COLLECTION_ID,
    };
}

async function getUserId(): Promise<string | null> {
    const session = await getSession();
    return (
        (session as { authorId?: string; userId?: string } | null)?.authorId ??
        (session as { authorId?: string; userId?: string } | null)?.userId ??
        null
    );
}

export async function getAllVehicleListings(filters?: {
    q?: string;
    vehicleType?: string;
    bookingType?: string;
    hasAC?: string;
}) {
    const { databaseId, listingsId } = getDbConfig();
    if (!databaseId || !listingsId) {
        return { ok: false as const, error: "Missing Appwrite configuration.", listings: [] };
    }

    try {
        const { databases } = await createAdminClient();
        const queries: string[] = [
            Query.greaterThan("availableSeats", 0),
            Query.orderDesc("$createdAt"),
        ];

        if (filters?.vehicleType && filters.vehicleType !== "all") {
            queries.push(Query.equal("vehicleType", filters.vehicleType));
        }
        if (filters?.bookingType && filters.bookingType !== "all") {
            queries.push(Query.equal("bookingType", filters.bookingType));
        }
        if (filters?.hasAC === "true") {
            queries.push(Query.equal("hasAC", true));
        } else if (filters?.hasAC === "false") {
            queries.push(Query.equal("hasAC", false));
        }

        const res = await databases.listDocuments(databaseId, listingsId, queries);

        // Simple case-insensitive route search (pickup or destination)
        const term = filters?.q?.trim().toLowerCase();
        const listings = term
            ? res.documents.filter(
                (doc) =>
                    String(doc.pickupPoint ?? "").toLowerCase().includes(term) ||
                    String(doc.endPoint ?? "").toLowerCase().includes(term) ||
                    String(doc.vehicleModel ?? "").toLowerCase().includes(term)
            )
            : res.documents;

        return { ok: true as const, listings };
    } catch (err) {
        return {
            ok: false as const,
            error: err instanceof Error ? err.message : "Failed to load vehicles.",
            listings: [],
        };
    }
}

export async function getPublicVehicleById(listingId: string) {
    const { databaseId, listingsId } = getDbConfig();
    if (!databaseId || !listingsId) {
        return { ok: false as const, error: "Missing Appwrite configuration.", listing: null };
    }

    try {
        const { databases } = await createAdminClient();
        const doc = await databases.getDocument(databaseId, listingsId, listingId);
        return { ok: true as const, listing: doc };
    } catch (err) {
        return {
            ok: false as const,
            error: err instanceof Error ? err.message : "Vehicle not found.",
            listing: null,
        };
    }
}

export async function getMyPlannedListingIds(): Promise<string[]> {
    const userId = await getUserId();
    if (!userId) return [];

    const { databaseId, plansId } = getDbConfig();
    if (!databaseId || !plansId) return [];

    try {
        const { databases } = await createAdminClient();
        const res = await databases.listDocuments(databaseId, plansId, [
            Query.equal("userId", userId),
        ]);
        return res.documents.map((doc) => String(doc.listingId));
    } catch {
        return [];
    }
}

export async function toggleTripPlan(input: {
    listingId: string;
    pickupPoint: string;
    endPoint: string;
    vehicleType: string;
    vehicleModel: string;
    priceLabel?: string;
    availableDate?: string;
}) {
    const userId = await getUserId();
    if (!userId) {
        return { ok: false as const, error: "Please sign in to save to your plan." };
    }

    const { databaseId, plansId } = getDbConfig();
    if (!databaseId || !plansId) {
        return { ok: false as const, error: "Missing trip_plans collection config." };
    }

    try {
        const { databases } = await createAdminClient();
        const existing = await databases.listDocuments(databaseId, plansId, [
            Query.equal("userId", userId),
            Query.equal("listingId", input.listingId),
        ]);

        if (existing.documents.length > 0) {
            await databases.deleteDocument(databaseId, plansId, existing.documents[0].$id);
            revalidatePath("/vehicle");
            return { ok: true as const, saved: false };
        }

        await databases.createDocument(
            databaseId,
            plansId,
            ID.unique(),
            {
                userId,
                listingId: input.listingId,
                pickupPoint: input.pickupPoint,
                endPoint: input.endPoint,
                vehicleType: input.vehicleType,
                vehicleModel: input.vehicleModel,
                priceLabel: input.priceLabel ?? "",
                availableDate: input.availableDate ?? "",
            },
            [
                Permission.read(Role.user(userId)),
                Permission.delete(Role.user(userId)),
            ]
        );

        revalidatePath("/vehicle");
        return { ok: true as const, saved: true };
    } catch (err) {
        return {
            ok: false as const,
            error: err instanceof Error ? err.message : "Failed to update your plan.",
        };
    }
}