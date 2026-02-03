"use client";

import Link from "next/link";
import AuthButton from "./AuthButton";

export default function Navbar() {
    return (
        <nav className="w-full flex justify-between items-center py-4 px-6 md:px-12 fixed top-0 left-0 bg-transparent z-40 text-white bg-gradient-to-b from-black/50 to-transparent">
            <Link href="/" className="text-2xl font-black tracking-tighter italic">
                AMADEUS <span className="text-blue-400">TRIP</span>
            </Link>

            <div className="flex items-center gap-6 text-xs font-bold uppercase tracking-wide">
                <span className="hidden md:block cursor-pointer hover:text-blue-300 transition-colors">List Your Property</span>
                <span className="hidden md:block cursor-pointer hover:text-blue-300 transition-colors">My Trips</span>
                <AuthButton />
            </div>
        </nav>
    );
}
