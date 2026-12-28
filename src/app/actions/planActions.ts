"use server";

import { revalidatePath } from "next/cache";
import { Query } from "node-appwrite";
import { getSession } from "@//lib/auth";
import { createAdminClient } from "@//lib/appwrite";

function getDbConfig() {
    return {
        databaseId:
            process.env.APPWRITE_DATABASE_ID ||
            process.env.NEXT_PUBLIC_APPWRITE_DATABASE_ID!,
        plansId:
            process.env.APPWRITE_TRIP_PLANS_COLLECTION_ID ||
            process.env.NEXT_PUBLIC_APPWRITE_TRIP_PLANS_COLLECTION_ID ||
            "trip_plans",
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

export async function getMyTripPlans() {
    const userId = await getCurrentUserId();
    if (!userId) {
        return {
            ok: false as const,
            error: "Please sign in to view your trip plan.",
            plans: [],
        };
    }

    const { databaseId, plansId } = getDbConfig();
    const { databases } = await createAdminClient();

    try {
        const res = await databases.listDocuments(databaseId, plansId, [
            Query.equal("userId", userId),
            Query.orderDesc("$createdAt"),
        ]);
        return { ok: true as const, plans: res.documents };
    } catch (err) {
        return {
            ok: false as const,
            error: err instanceof Error ? err.message : "Failed to load trip plans.",
            plans: [],
        };
    }
}

export async function removeTripPlan(planId: string) {
    const userId = await getCurrentUserId();
    if (!userId) {
        return { ok: false as const, error: "Please sign in first." };
    }

    const { databaseId, plansId } = getDbConfig();
    const { databases } = await createAdminClient();

    try {
        const doc = await databases.getDocument(databaseId, plansId, planId);
        if (String(doc.userId) !== userId) {
            return { ok: false as const, error: "Unauthorized." };
        }

        await databases.deleteDocument(databaseId, plansId, planId);
        revalidatePath("/planning");
        return { ok: true as const };
    } catch (err) {
        return {
            ok: false as const,
            error: err instanceof Error ? err.message : "Failed to remove item.",
        };
    }
}