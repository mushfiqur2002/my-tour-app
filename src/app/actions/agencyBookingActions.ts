"use server";

import { ID, Query } from "node-appwrite";
import { revalidatePath } from "next/cache";
import { createAdminClient } from "@//lib/appwrite";
import { getSession } from "@//lib/auth";

export type BookingStatus = "pending" | "accepted" | "rejected";

export type AgencyBookingDoc = {
    $id: string;
    $createdAt: string;
    packageId: string;
    agencyId: string;
    customerId: string;
    customerName: string;
    customerPhone: string;
    travelersCount: number;
    totalAmount: number;
    note?: string;
    status: BookingStatus;
};

export type SendAgencyBookingInput = {
    packageId: string;
    customerName: string;
    customerPhone: string;
    travelersCount: number;
    note?: string;
};

function getAgencyBookingConfig() {
    const databaseId =
        process.env.APPWRITE_DATABASE_ID ||
        process.env.NEXT_PUBLIC_APPWRITE_DATABASE_ID;
    const packagesCollectionId =
        process.env.APPWRITE_AGENCY_PACKAGES_COLLECTION_ID ||
        process.env.NEXT_PUBLIC_APPWRITE_AGENCY_PACKAGES_COLLECTION_ID;
    const bookingsCollectionId =
        process.env.APPWRITE_AGENCY_BOOKINGS_COLLECTION_ID ||
        process.env.NEXT_PUBLIC_APPWRITE_AGENCY_BOOKINGS_COLLECTION_ID;

    if (!databaseId || !packagesCollectionId || !bookingsCollectionId) {
        throw new Error("Missing Appwrite agency booking env vars.");
    }

    return { databaseId, packagesCollectionId, bookingsCollectionId };
}

async function getCurrentUserId(): Promise<string | null> {
    const session = await getSession();
    const s = session as { authorId?: string; userId?: string; $id?: string } | null;
    return s?.authorId ?? s?.userId ?? s?.$id ?? null;
}

export async function sendPackageBooking(input: SendAgencyBookingInput) {
    const customerId = await getCurrentUserId();
    if (!customerId) {
        return { ok: false as const, error: "Please sign in to book a tour package." };
    }

    const travelersCount = Math.max(1, Math.floor(Number(input.travelersCount) || 1));
    const customerName = input.customerName.trim();
    const customerPhone = input.customerPhone.trim();

    if (!input.packageId || !customerName || !customerPhone) {
        return { ok: false as const, error: "Name, phone, and package are required." };
    }

    try {
        const { databaseId, packagesCollectionId, bookingsCollectionId } =
            getAgencyBookingConfig();
        const { databases } = await createAdminClient();

        const pkg = (await databases.getDocument(
            databaseId,
            packagesCollectionId,
            input.packageId
        )) as unknown as {
            $id: string;
            authorId: string;
            pricePerPerson?: number;
            availableSeats?: number;
        };

        const availableSeats = Math.max(0, Number(pkg.availableSeats ?? 0));
        if (travelersCount > availableSeats) {
            return {
                ok: false as const,
                error: `Only ${availableSeats} seat(s) available for this package.`,
            };
        }

        const pricePerPerson = Math.max(0, Number(pkg.pricePerPerson ?? 0));
        const totalAmount = pricePerPerson * travelersCount;

        const created = await databases.createDocument(
            databaseId,
            bookingsCollectionId,
            ID.unique(),
            {
                packageId: pkg.$id,
                agencyId: pkg.authorId,
                customerId,
                customerName,
                customerPhone,
                travelersCount,
                totalAmount,
                note: (input.note ?? "").trim(),
                status: "pending" satisfies BookingStatus,
            }
        );

        revalidatePath("/agency/dashboard");
        revalidatePath("/booking");

        return { ok: true as const, booking: created as unknown as AgencyBookingDoc };
    } catch (err) {
        return {
            ok: false as const,
            error: err instanceof Error ? err.message : "Failed to submit booking request.",
        };
    }
}

export async function getAgencyBookings() {
    const agencyId = await getCurrentUserId();
    if (!agencyId) {
        return {
            ok: false as const,
            error: "Please sign in to view incoming bookings.",
            bookings: [] as AgencyBookingDoc[],
        };
    }

    try {
        const { databaseId, bookingsCollectionId } = getAgencyBookingConfig();
        const { databases } = await createAdminClient();

        const res = await databases.listDocuments(databaseId, bookingsCollectionId, [
            Query.equal("agencyId", agencyId),
            Query.orderDesc("$createdAt"),
        ]);

        return {
            ok: true as const,
            bookings: res.documents as unknown as AgencyBookingDoc[],
        };
    } catch (err) {
        return {
            ok: false as const,
            error: err instanceof Error ? err.message : "Failed to load incoming bookings.",
            bookings: [] as AgencyBookingDoc[],
        };
    }
}

export async function getMyBookings() {
    const customerId = await getCurrentUserId();
    if (!customerId) {
        return {
            ok: false as const,
            error: "Please sign in to view your bookings.",
            bookings: [] as AgencyBookingDoc[],
        };
    }

    try {
        const { databaseId, bookingsCollectionId } = getAgencyBookingConfig();
        const { databases } = await createAdminClient();

        const res = await databases.listDocuments(databaseId, bookingsCollectionId, [
            Query.equal("customerId", customerId),
            Query.orderDesc("$createdAt"),
        ]);

        return {
            ok: true as const,
            bookings: res.documents as unknown as AgencyBookingDoc[],
        };
    } catch (err) {
        return {
            ok: false as const,
            error: err instanceof Error ? err.message : "Failed to load bookings.",
            bookings: [] as AgencyBookingDoc[],
        };
    }
}

export async function updateBookingStatus(
    bookingId: string,
    nextStatus: BookingStatus
) {
    const agencyId = await getCurrentUserId();
    if (!agencyId) {
        return { ok: false as const, error: "Not authenticated." };
    }

    try {
        const { databaseId, packagesCollectionId, bookingsCollectionId } =
            getAgencyBookingConfig();
        const { databases } = await createAdminClient();

        const booking = (await databases.getDocument(
            databaseId,
            bookingsCollectionId,
            bookingId
        )) as unknown as AgencyBookingDoc;

        if (booking.agencyId !== agencyId) {
            return { ok: false as const, error: "You do not own this booking." };
        }

        const prevStatus = booking.status;
        if (prevStatus === nextStatus) {
            return { ok: true as const, booking, seatsUpdated: false };
        }

        const seats = Math.max(1, Math.floor(Number(booking.travelersCount) || 1));
        let seatsUpdated = false;

        // Read package once for atomic-style seat guard
        const pkg = (await databases.getDocument(
            databaseId,
            packagesCollectionId,
            booking.packageId
        )) as unknown as {
            $id: string;
            availableSeats?: number;
            totalSeats?: number;
        };

        const currentAvailable = Math.max(0, Number(pkg.availableSeats ?? 0));
        const totalSeats = Math.max(currentAvailable, Number(pkg.totalSeats ?? currentAvailable));

        if (prevStatus !== "accepted" && nextStatus === "accepted") {
            if (seats > currentAvailable) {
                return {
                    ok: false as const,
                    error: `Not enough seats left (${currentAvailable} available).`,
                };
            }
            const nextAvailable = currentAvailable - seats;
            await databases.updateDocument(databaseId, packagesCollectionId, pkg.$id, {
                availableSeats: nextAvailable,
            });
            seatsUpdated = true;
        } else if (prevStatus === "accepted" && nextStatus === "rejected") {
            const restored = Math.min(totalSeats, currentAvailable + seats);
            await databases.updateDocument(databaseId, packagesCollectionId, pkg.$id, {
                availableSeats: restored,
            });
            seatsUpdated = true;
        }

        const updated = (await databases.updateDocument(
            databaseId,
            bookingsCollectionId,
            bookingId,
            { status: nextStatus }
        )) as unknown as AgencyBookingDoc;

        revalidatePath("/agency/dashboard");
        revalidatePath("/booking");
        revalidatePath(`/agency/${booking.packageId}`);

        return { ok: true as const, booking: updated, seatsUpdated };
    } catch (err) {
        return {
            ok: false as const,
            error: err instanceof Error ? err.message : "Failed to update booking status.",
        };
    }
}