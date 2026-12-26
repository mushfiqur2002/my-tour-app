// "use client";
import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { getSession, clearSessionCookie } from "@//lib/auth";
import PublicNavbar from "@//components/navbars/PublicNavbar";
import HotelNavBar from "@//components/navbars/HotelierNavbar";

// Allow this layout segment to block on session cookie reads rather than failing instant-navigation validation.
export const instant = false;

export default async function DriverLayout({ children }: { children: ReactNode }) {
    const session = await getSession();

    async function handleLogout() {
        "use server";
        await clearSessionCookie();
        redirect("/");
    }

    return (
        <div className="flex min-h-screen flex-col">
            {session ? (
                <HotelNavBar
                    userName={session.name}
                    onLogoutAction={handleLogout}
                />
            ) : (
                <PublicNavbar />
            )}
            <main className="flex-1">{children}</main>
        </div>
    );
}