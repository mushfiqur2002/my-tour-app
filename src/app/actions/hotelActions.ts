"use server";

import { revalidatePath } from "next/cache";
import { ID, Permission, Query, Role } from "node-appwrite";
import { getSession } from "@//lib/auth";
import { createAdminClient } from "@//lib/appwrite";

function getDbConfig() {
    return {
        databaseId:
            process.env.APPWRITE_DATABASE_ID ||
            process.env.NEXT_PUBLIC_APPWRITE_DATABASE_ID!,
        hotelsId:
            process.env.APPWRITE_HOTEL_LISTINGS_COLLECTION_ID ||
            process.env.NEXT_PUBLIC_APPWRITE_HOTEL_LISTINGS_COLLECTION_ID ||
            "hotel_listings",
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

export type HotelInput = {
    lng: number,
    lat:number,
    hotelName: string;
    roomTitle: string;
    roomType: string;
    location: string;
    address?: string;
    pricePerNight: number;
    maxGuests: number;
    bedrooms: number;
    beds: number;
    washrooms: number;
    totalRooms: number;
    availableRooms: number;
    checkInTime?: string;
    checkOutTime?: string;
    phone: string;
    hasAC?: boolean;
    hasWifi?: boolean;
    includesBreakfast?: boolean;
    hasParking?: boolean;
    hasPool?: boolean;
    description?: string;
    imageUrl?: string;
};

// USER: Public browse list
export async function getAllHotels() {
    const { databaseId, hotelsId } = getDbConfig();
    const { databases } = await createAdminClient();

    try {
        const res = await databases.listDocuments(databaseId, hotelsId, [
            Query.orderDesc("$createdAt"),
            Query.limit(100),
        ]);
        return { ok: true as const, hotels: res.documents };
    } catch (err) {
        return {
            ok: false as const,
            error: err instanceof Error ? err.message : "Failed to load hotels.",
            hotels: [],
        };
    }
}

// USER: Single hotel detail
export async function getHotelById(id: string) {
    const { databaseId, hotelsId } = getDbConfig();
    const { databases } = await createAdminClient();

    try {
        const doc = await databases.getDocument(databaseId, hotelsId, id);
        return { ok: true as const, hotel: doc };
    } catch {
        return { ok: false as const, error: "Hotel not found.", hotel: null };
    }
}

// HOTELIER: Only logged-in owner's hotels
export async function getMyHotels() {
    const authorId = await getCurrentUserId();
    if (!authorId) {
        return { ok: false as const, error: "Not authenticated.", hotels: [] };
    }

    const { databaseId, hotelsId } = getDbConfig();
    const { databases } = await createAdminClient();

    try {
        const res = await databases.listDocuments(databaseId, hotelsId, [
            Query.equal("authorId", authorId),
            Query.orderDesc("$createdAt"),
        ]);
        return { ok: true as const, hotels: res.documents };
    } catch (err) {
        return {
            ok: false as const,
            error: err instanceof Error ? err.message : "Failed to load hotels.",
            hotels: [],
        };
    }
}

// HOTELIER: Create
export async function createHotelListing(input: HotelInput) {
    const authorId = await getCurrentUserId();
    if (!authorId) {
        return { ok: false as const, error: "Please sign in first." };
    }

    const { databaseId, hotelsId } = getDbConfig();
    const { databases } = await createAdminClient();

    try {
        await databases.createDocument(
            databaseId,
            hotelsId,
            ID.unique(),
            {
                authorId,
                ...input,
                pricePerNight: Number(input.pricePerNight),
                maxGuests: Number(input.maxGuests),
                bedrooms: Number(input.bedrooms),
                beds: Number(input.beds),
                washrooms: Number(input.washrooms),
                totalRooms: Number(input.totalRooms),
                availableRooms: Number(input.availableRooms),
            },
            [
                Permission.read(Role.any()),
                Permission.update(Role.user(authorId)),
                Permission.delete(Role.user(authorId)),
            ]
        );

        revalidatePath("/hotel");
        revalidatePath("/hotel/dashboard");
        return { ok: true as const };
    } catch (err) {
        return {
            ok: false as const,
            error: err instanceof Error ? err.message : "Failed to create hotel.",
        };
    }
}

// HOTELIER: Update (Edit Mode)
export async function updateHotelListing(hotelId: string, input: HotelInput) {
    const authorId = await getCurrentUserId();
    if (!authorId) {
        return { ok: false as const, error: "Not authenticated." };
    }

    const { databaseId, hotelsId } = getDbConfig();
    const { databases } = await createAdminClient();

    try {
        const existing = await databases.getDocument(databaseId, hotelsId, hotelId);
        if (String(existing.authorId) !== authorId) {
            return { ok: false as const, error: "Unauthorized." };
        }

        await databases.updateDocument(databaseId, hotelsId, hotelId, {
            ...input,
            pricePerNight: Number(input.pricePerNight),
            maxGuests: Number(input.maxGuests),
            bedrooms: Number(input.bedrooms),
            beds: Number(input.beds),
            washrooms: Number(input.washrooms),
            totalRooms: Number(input.totalRooms),
            availableRooms: Number(input.availableRooms),
        });

        revalidatePath("/hotel");
        revalidatePath(`/hotel/${hotelId}`);
        revalidatePath("/hotel/dashboard");
        return { ok: true as const };
    } catch (err) {
        return {
            ok: false as const,
            error: err instanceof Error ? err.message : "Failed to update hotel.",
        };
    }
}

// HOTELIER: Delete
export async function deleteHotelListing(hotelId: string) {
    const authorId = await getCurrentUserId();
    if (!authorId) {
        return { ok: false as const, error: "Not authenticated." };
    }

    const { databaseId, hotelsId } = getDbConfig();
    const { databases } = await createAdminClient();

    try {
        const existing = await databases.getDocument(databaseId, hotelsId, hotelId);
        if (String(existing.authorId) !== authorId) {
            return { ok: false as const, error: "Unauthorized." };
        }

        await databases.deleteDocument(databaseId, hotelsId, hotelId);
        revalidatePath("/hotel");
        revalidatePath("/hotel/dashboard");
        return { ok: true as const };
    } catch (err) {
        return {
            ok: false as const,
            error: err instanceof Error ? err.message : "Failed to delete hotel.",
        };
    }
}