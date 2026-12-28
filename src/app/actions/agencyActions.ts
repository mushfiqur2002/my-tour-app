"use server";

import { ID, Query } from "node-appwrite";
import { createAdminClient } from "@//lib/appwrite";
import { getSession } from "@//lib/auth";

export type AgencyPackageInput = {
    title: string;
    destination: string;
    departureCity: string;
    startDate: string;
    endDate: string;
    durationDays: number;
    pricePerPerson: number;
    totalSeats: number;
    availableSeats: number;
    category: "group" | "family" | "adventure" | "honeymoon";
    includesHotel: boolean;
    includesTransport: boolean;
    includesMeals: boolean;
    includesGuide: boolean;
    phone: string;
    coverImageUrl?: string;
    galleryUrls?: string[];
    itinerary?: string;
    description?: string;
    lat?: number;
    lng?: number;
    totalAmount: number;
};

export type AgencyPackageDoc = AgencyPackageInput & {
    $id: string;
    $createdAt: string;
    authorId: string;
};

export type PublicPackageFilters = {
    search?: string;
    category?: string;
};

export async function getPublicPackages(filters: PublicPackageFilters = {}) {
    try {
        const { databaseId, packagesCollectionId } = getAgencyConfig();
        const { databases } = await createAdminClient();

        const queries = [Query.orderDesc("$createdAt")];

        const category = filters.category?.trim().toLowerCase();
        if (
            category &&
            ["group", "family", "adventure", "honeymoon"].includes(category)
        ) {
            queries.push(Query.equal("category", category));
        }

        const res = await databases.listDocuments(
            databaseId,
            packagesCollectionId,
            queries
        );

        let packages = res.documents as unknown as AgencyPackageDoc[];

        const search = filters.search?.trim().toLowerCase();
        if (search) {
            packages = packages.filter(
                (pkg) =>
                    pkg.title.toLowerCase().includes(search) ||
                    pkg.destination.toLowerCase().includes(search) ||
                    pkg.departureCity.toLowerCase().includes(search)
            );
        }

        return {
            ok: true as const,
            packages,
        };
    } catch (err) {
        return {
            ok: false as const,
            error:
                err instanceof Error
                    ? err.message
                    : "Failed to load tour packages.",
            packages: [] as AgencyPackageDoc[],
        };
    }
}

function getAgencyConfig() {
    const databaseId =
        process.env.APPWRITE_DATABASE_ID ||
        process.env.NEXT_PUBLIC_APPWRITE_DATABASE_ID;
    const packagesCollectionId =
        process.env.APPWRITE_AGENCY_PACKAGES_COLLECTION_ID ||
        process.env.NEXT_PUBLIC_APPWRITE_AGENCY_PACKAGES_COLLECTION_ID;

    if (!databaseId || !packagesCollectionId) {
        throw new Error("Missing Appwrite agency database/collection env vars.");
    }

    return { databaseId, packagesCollectionId };
}


async function getCurrentAgencyUserId(): Promise<string | null> {
    const session = await getSession();
    const s = session as { authorId?: string; userId?: string; $id?: string } | null;
    return s?.authorId ?? s?.userId ?? s?.$id ?? null;
}

function normalizeInput(input: AgencyPackageInput) {
    const totalSeats = Math.max(1, Math.floor(Number(input.totalSeats) || 1));
    const availableSeats = Math.max(
        0,
        Math.min(totalSeats, Math.floor(Number(input.availableSeats) || 0))
    );
    const durationDays = Math.max(1, Math.floor(Number(input.durationDays) || 1));
    const pricePerPerson = Math.max(0, Number(input.pricePerPerson) || 0);

    return {
        title: input.title.trim(),
        destination: input.destination.trim(),
        departureCity: input.departureCity.trim(),
        startDate: input.startDate.trim(),
        endDate: input.endDate.trim(),
        durationDays,
        pricePerPerson,
        totalSeats,
        availableSeats,
        category: input.category,
        includesHotel: Boolean(input.includesHotel),
        includesTransport: Boolean(input.includesTransport),
        includesMeals: Boolean(input.includesMeals),
        includesGuide: Boolean(input.includesGuide),
        phone: input.phone.trim(),
        coverImageUrl: (input.coverImageUrl ?? "").trim(),
        galleryUrls: Array.isArray(input.galleryUrls) ? input.galleryUrls : [],
        itinerary: (input.itinerary ?? "").trim(),
        description: (input.description ?? "").trim(),
        lat: Number(input.lat ?? 0) || 0,
        lng: Number(input.lng ?? 0) || 0,
    };
}

export async function createPackage(input: AgencyPackageInput) {
    const userId = await getCurrentAgencyUserId();
    if (!userId) {
        return { ok: false as const, error: "Please sign in to publish a tour package." };
    }

    if (Number(input.availableSeats) > Number(input.totalSeats)) {
        return { ok: false as const, error: "Available seats cannot exceed total seats." };
    }

    const payload = normalizeInput(input);

    try {
        const { databaseId, packagesCollectionId } = getAgencyConfig();
        const { databases } = await createAdminClient();

        const created = await databases.createDocument(
            databaseId,
            packagesCollectionId,
            ID.unique(),
            {
                ...payload,
                authorId: userId,
            }
        );

        return { ok: true as const, package: created as unknown as AgencyPackageDoc };
    } catch (err) {
        return {
            ok: false as const,
            error: err instanceof Error ? err.message : "Failed to create tour package.",
        };
    }
}

export async function updatePackage(packageId: string, input: AgencyPackageInput) {
    const userId = await getCurrentAgencyUserId();
    if (!userId) {
        return { ok: false as const, error: "Not authenticated." };
    }

    if (Number(input.availableSeats) > Number(input.totalSeats)) {
        return { ok: false as const, error: "Available seats cannot exceed total seats." };
    }

    const payload = normalizeInput(input);

    try {
        const { databaseId, packagesCollectionId } = getAgencyConfig();
        const { databases } = await createAdminClient();

        const existing = (await databases.getDocument(
            databaseId,
            packagesCollectionId,
            packageId
        )) as unknown as AgencyPackageDoc;

        if (existing.authorId !== userId) {
            return { ok: false as const, error: "You do not own this tour package." };
        }

        const updated = await databases.updateDocument(
            databaseId,
            packagesCollectionId,
            packageId,
            payload
        );

        return { ok: true as const, package: updated as unknown as AgencyPackageDoc };
    } catch (err) {
        return {
            ok: false as const,
            error: err instanceof Error ? err.message : "Failed to update tour package.",
        };
    }
}

export async function deletePackage(packageId: string) {
    const userId = await getCurrentAgencyUserId();
    if (!userId) {
        return { ok: false as const, error: "Not authenticated." };
    }

    try {
        const { databaseId, packagesCollectionId } = getAgencyConfig();
        const { databases } = await createAdminClient();

        const existing = (await databases.getDocument(
            databaseId,
            packagesCollectionId,
            packageId
        )) as unknown as AgencyPackageDoc;

        if (existing.authorId !== userId) {
            return { ok: false as const, error: "You do not own this tour package." };
        }

        await databases.deleteDocument(databaseId, packagesCollectionId, packageId);
        return { ok: true as const };
    } catch (err) {
        return {
            ok: false as const,
            error: err instanceof Error ? err.message : "Failed to delete tour package.",
        };
    }
}

export async function getMyPackages() {
    const userId = await getCurrentAgencyUserId();
    if (!userId) {
        return {
            ok: false as const,
            error: "Please sign in to view your packages.",
            packages: [] as AgencyPackageDoc[],
        };
    }

    try {
        const { databaseId, packagesCollectionId } = getAgencyConfig();
        const { databases } = await createAdminClient();

        const res = await databases.listDocuments(databaseId, packagesCollectionId, [
            Query.equal("authorId", userId),
            Query.orderDesc("$createdAt"),
        ]);

        return {
            ok: true as const,
            packages: res.documents as unknown as AgencyPackageDoc[],
        };
    } catch (err) {
        return {
            ok: false as const,
            error: err instanceof Error ? err.message : "Failed to load packages.",
            packages: [] as AgencyPackageDoc[],
        };
    }
}

export async function getPackageById(packageId: string) {
    if (!packageId) {
        return { ok: false as const, error: "Missing package ID.", package: null };
    }

    try {
        const { databaseId, packagesCollectionId } = getAgencyConfig();
        const { databases } = await createAdminClient();

        const doc = (await databases.getDocument(
            databaseId,
            packagesCollectionId,
            packageId
        )) as unknown as AgencyPackageDoc;

        return { ok: true as const, package: doc };
    } catch (err) {
        return {
            ok: false as const,
            error: err instanceof Error ? err.message : "Tour package not found.",
            package: null,
        };
    }
}