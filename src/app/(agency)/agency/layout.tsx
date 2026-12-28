// "use client";
import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { getSession, clearSessionCookie } from "@//lib/auth";
import PublicNavbar from "@//components/navbars/PublicNavbar";
import UserNavbar from "@//components/navbars/UserNavbar";
import DriverNavbar from "@//components/navbars/DriverNavbar";
import AgencyNavBar from "@//components/navbars/AgencyNavbar";

// Allow this layout segment to block on session cookie reads rather than failing instant-navigation validation.
export const instant = false;

export default async function AgencyLayout({ children }: { children: ReactNode }) {
    const session = await getSession();

    async function handleLogout() {
        "use server";
        await clearSessionCookie();
        redirect("/");
    }

    return (
        <div className="flex min-h-screen flex-col">D
            {session ? (
                <AgencyNavBar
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