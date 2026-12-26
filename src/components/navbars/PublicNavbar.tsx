"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Compass, Menu, X } from "lucide-react";
import Button from "../Button";


const publicNavbarLinks = [
    { name: "home", href: "/" },
    { name: "agency", href: "/agency" },
    { name: "vehicle", href: "/driver" },
    { name: "hotel", href: "/hotelier" },
];

export default function PublicNavBar() {
    const pathname = usePathname();
    const [menuOpen, setMenuOpen] = useState(false);
    const [isScrolled, setIsScrolled] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 10);
        };
        handleScroll();
        window.addEventListener("scroll", handleScroll, { passive: true });
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    return (
        <header
            className={`fixed top-0 left-0 right-0 max-w-[1920px] w-full h-20 mx-auto flex items-center justify-between px-4 md:px-8 2xl:px-16 transition-all duration-300 z-50 ${isScrolled || menuOpen
                ? "bg-white/95 backdrop-blur-md shadow-xs border-b border-gray-100"
                : "bg-[#f9faf7]/90 backdrop-blur-xs border-b border-transparent"
                }`}
        >
            {/* Logo / Brand */}
            <Link
                href="/"
                className="flex items-center gap-2 text-xl font-extrabold tracking-tight text-gray-900"
            >
                <span className="w-9 h-9 rounded-xl bg-[#A1CB35] text-[#1A2E05] flex items-center justify-center">
                    <Compass className="w-5 h-5" />
                </span>
                <span className="capitalize">tour</span>
            </Link>

            {/* Desktop Navigation Links */}
            <nav aria-label="Main navigation" className="hidden md:flex">
                <ul className="flex items-center gap-6 lg:gap-10 text-[15px]">
                    {publicNavbarLinks.map((nav) => {
                        const isActive =
                            nav.href === "/"
                                ? pathname === "/"
                                : pathname.startsWith(nav.href);
                        return (
                            <li key={nav.href}>
                                <Link
                                    href={nav.href}
                                    className={`capitalize transition-colors duration-200 py-1 ${isActive
                                        ? "text-[#5F8314] font-semibold border-b-2 border-[#A1CB35]"
                                        : "text-gray-600 hover:text-[#5F8314] font-medium"
                                        }`}
                                >
                                    {nav.name}
                                </Link>
                            </li>
                        );
                    })}
                </ul>
            </nav>

            {/* Right Action Area */}
            <div className="flex items-center gap-2.5">
                <div className="hidden sm:flex items-center gap-2">
                    <Button text="sign in" isDark={false} link="/signin" />
                    <Button text="sign up" isDark={true} link="/signup" />
                </div>


                {/* Mobile Hamburger / Close Toggle */}
                <button
                    type="button"
                    aria-label={menuOpen ? "Close menu" : "Open menu"}
                    aria-expanded={menuOpen}
                    onClick={() => setMenuOpen((prev) => !prev)}
                    className="md:hidden w-10 h-10 rounded-xl bg-white border border-gray-200 flex items-center justify-center text-gray-700 cursor-pointer hover:border-[#A1CB35] transition-colors"
                >
                    {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                </button>
            </div>

            {/* Mobile Dropdown Menu Drawer */}
            {menuOpen && (
                <div className="absolute top-20 left-0 w-full bg-white shadow-lg border-t border-gray-100 py-5 px-5 flex flex-col gap-4 md:hidden z-40">
                    <ul className="flex flex-col gap-2 text-base">
                        {publicNavbarLinks.map((nav) => {
                            const isActive =
                                nav.href === "/"
                                    ? pathname === "/"
                                    : pathname.startsWith(nav.href);
                            return (
                                <li key={nav.href}>
                                    <Link
                                        href={nav.href}
                                        onClick={() => setMenuOpen(false)}
                                        className={`capitalize block px-3 py-2.5 rounded-xl transition-colors ${isActive
                                            ? "bg-[#A1CB35]/15 text-[#5F8314] font-semibold"
                                            : "text-gray-700 hover:bg-gray-50 font-medium"
                                            }`}
                                    >
                                        {nav.name}
                                    </Link>
                                </li>
                            );
                        })}
                    </ul>

                    <div className="sm:hidden pt-3 border-t border-gray-100 grid grid-cols-2 gap-2.5">
                        <Button text="sign in" isDark={false} link="/signin" />
                        <Button text="sign up" isDark={true} link="/signup" />
                    </div>

                </div>
            )}
        </header>
    );
}
