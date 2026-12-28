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

export type HotelierListingInput = {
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

// Public: Browse all hotels
export async function getAllHotelListings() {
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

// Public / Edit: Single hotel by ID
export async function getHotelListingById(hotelId: string) {
    const { databaseId, hotelsId } = getDbConfig();
    const { databases } = await createAdminClient();

    try {
        const hotel = await databases.getDocument(databaseId, hotelsId, hotelId);
        return { ok: true as const, hotel };
    } catch {
        return { ok: false as const, error: "Hotel listing not found.", hotel: null };
    }
}

// Hotelier: Only logged-in owner's hotels
export async function getMyHotelListings() {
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

// Hotelier: Create
export async function createHotelListing(input: HotelierListingInput) {
    const authorId = await getCurrentUserId();
    if (!authorId) {
        return { ok: false as const, error: "Please sign in first." };
    }

    const { databaseId, hotelsId } = getDbConfig();
    const { databases } = await createAdminClient();

    try {
        const doc = await databases.createDocument(
            databaseId,
            hotelsId,
            ID.unique(),
            {
                authorId,
                hotelName: input.hotelName.trim(),
                roomTitle: input.roomTitle.trim(),
                roomType: input.roomType.trim() || "deluxe",
                location: input.location.trim(),
                address: input.address?.trim() ?? "",
                pricePerNight: Number(input.pricePerNight),
                maxGuests: Number(input.maxGuests),
                bedrooms: Number(input.bedrooms),
                beds: Number(input.beds),
                washrooms: Number(input.washrooms),
                totalRooms: Number(input.totalRooms),
                availableRooms: Number(input.availableRooms),
                checkInTime: input.checkInTime?.trim() || "14:00",
                checkOutTime: input.checkOutTime?.trim() || "12:00",
                phone: input.phone.trim(),
                hasAC: Boolean(input.hasAC),
                hasWifi: Boolean(input.hasWifi),
                includesBreakfast: Boolean(input.includesBreakfast),
                hasParking: Boolean(input.hasParking),
                hasPool: Boolean(input.hasPool),
                description: input.description?.trim() ?? "",
                imageUrl: input.imageUrl?.trim() ?? "",
            },
            [
                Permission.read(Role.any()),
                Permission.update(Role.user(authorId)),
                Permission.delete(Role.user(authorId)),
            ]
        );

        revalidatePath("/hotel");
        revalidatePath("/hotel/dashboard");
        return { ok: true as const, id: doc.$id };
    } catch (err) {
        return {
            ok: false as const,
            error: err instanceof Error ? err.message : "Failed to create hotel.",
        };
    }
}

// Hotelier: Update
export async function updateHotelListing(
    hotelId: string,
    input: HotelierListingInput
) {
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
            hotelName: input.hotelName.trim(),
            roomTitle: input.roomTitle.trim(),
            roomType: input.roomType.trim() || "deluxe",
            location: input.location.trim(),
            address: input.address?.trim() ?? "",
            pricePerNight: Number(input.pricePerNight),
            maxGuests: Number(input.maxGuests),
            bedrooms: Number(input.bedrooms),
            beds: Number(input.beds),
            washrooms: Number(input.washrooms),
            totalRooms: Number(input.totalRooms),
            availableRooms: Number(input.availableRooms),
            checkInTime: input.checkInTime?.trim() || "14:00",
            checkOutTime: input.checkOutTime?.trim() || "12:00",
            phone: input.phone.trim(),
            hasAC: Boolean(input.hasAC),
            hasWifi: Boolean(input.hasWifi),
            includesBreakfast: Boolean(input.includesBreakfast),
            hasParking: Boolean(input.hasParking),
            hasPool: Boolean(input.hasPool),
            description: input.description?.trim() ?? "",
            imageUrl: input.imageUrl?.trim() ?? "",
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

// Hotelier: Delete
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