// src/lib/appwrite.ts
import { Client, Account, Databases, ID, Query } from "node-appwrite";
import { cookies } from "next/headers";

export const SESSION_COOKIE = "my-appwrite-session";

function baseClient() {
    return new Client()
        .setEndpoint(process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT!)
        .setProject(process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID!);
}

export function createAdminClient() {
    const client = baseClient().setKey(process.env.NEXT_PUBLIC_APPWRITE_API_KEY!);
    return {
        get account() {
            return new Account(client);
        },
        get databases() {
            return new Databases(client);
        },
    };
}

export async function createSessionClient() {
    const cookieStore = await cookies();
    const session = cookieStore.get(SESSION_COOKIE)?.value;
    if (!session) throw new Error("No session");

    const client = baseClient().setSession(session);
    return {
        get account() {
            return new Account(client);
        },
        get databases() {
            return new Databases(client);
        },
    };
}

export { ID, Query };