import Link from "next/link";
import { Compass } from "lucide-react";

export default function Footer() {
  return (
    <footer className="w-full bg-white border-t border-gray-200/80 py-8 px-4 md:px-8 2xl:px-16">
      <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <span className="w-8 h-8 rounded-lg bg-[#A1CB35] text-[#1A2E05] flex items-center justify-center">
            <Compass className="w-4 h-4" />
          </span>
          <div>
            <span className="font-bold text-gray-900 capitalize">tour</span>
            <p className="text-xs text-gray-500">
              Practical trip discovery, budget planning &amp; group sharing.
            </p>
          </div>
        </div>

        <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-5 text-sm text-gray-600">
          <Link href="/" className="hover:text-[#5F8314] transition-colors">
            Home
          </Link>
          <Link href="/about" className="hover:text-[#5F8314] transition-colors">
            About
          </Link>
          <Link href="/planning" className="hover:text-[#5F8314] transition-colors">
            Planning
          </Link>
          <Link href="/sharing" className="hover:text-[#5F8314] transition-colors">
            Sharing
          </Link>
          <Link href="/signin" className="hover:text-[#5F8314] transition-colors">
            Sign In
          </Link>
        </nav>
      </div>
    </footer>
  );
}
