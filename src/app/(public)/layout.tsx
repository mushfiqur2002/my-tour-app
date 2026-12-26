// src/app/(public)/layout.tsx
import PublicNavbar from "@//components/navbars/PublicNavbar";
import type { ReactNode } from "react";

export default function PublicLayout({ children }: { children: ReactNode }) {
    return (
        <div className="flex min-h-screen flex-col">
            <PublicNavbar />
            <main className="flex-1">{children}</main>
        </div>
    );
}