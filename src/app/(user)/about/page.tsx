import Link from "next/link";
import { Calculator, Compass, MapPin, Users } from "lucide-react";

const pillars = [
  {
    Icon: Compass,
    title: "1. Discover Nearby Tours",
    description:
      "Search destinations, filter by pickup distance, and review transparent per-person prices before committing.",
    href: "/",
    cta: "Browse Tours",
  },
  {
    Icon: Calculator,
    title: "2. Plan Smart Budgets",
    description:
      "Choose Family, Friends, or Solo mode to calculate realistic hotel, transport, and food allocations.",
    href: "/planning",
    cta: "Open Planner",
  },
  {
    Icon: Users,
    title: "3. Share Trips & Split Costs",
    description:
      "Post open seats or request to join fellow travelers heading to the same destination to cut per-head expenses.",
    href: "/sharing",
    cta: "Explore Shared Trips",
  },
];

export default function AboutPage() {
  return (
    <main className="py-12 md:py-16 px-4 md:px-8">
      <div className="max-w-5xl mx-auto space-y-12">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider px-3 py-1 rounded-full bg-[#A1CB35]/15 text-[#5F8314]">
            <MapPin className="w-3.5 h-3.5" />
            About Tour
          </span>
          <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 tracking-tight">
            Practical Travel Planning, Built for Real Trips
          </h1>
          <p className="text-sm md:text-base text-gray-600 leading-relaxed">
            Tour brings tour discovery, upfront budget estimation, and
            peer-to-peer trip sharing into one simple interface so you can spend
            less time guessing costs and more time exploring.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {pillars.map((pillar) => {
            const Icon = pillar.Icon;
            return (
              <div
                key={pillar.title}
                className="bg-white rounded-2xl border border-gray-200/80 p-6 flex flex-col justify-between gap-6 shadow-xs"
              >
                <div className="space-y-3">
                  <span className="w-11 h-11 rounded-xl bg-[#A1CB35]/15 text-[#5F8314] flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </span>
                  <h2 className="text-lg font-bold text-gray-900">
                    {pillar.title}
                  </h2>
                  <p className="text-sm text-gray-600 leading-relaxed">
                    {pillar.description}
                  </p>
                </div>

                <Link
                  href={pillar.href}
                  className="inline-flex items-center justify-center px-4 py-2.5 rounded-xl bg-[#A1CB35] hover:bg-[#91ba29] text-[#1A2E05] text-sm font-semibold transition-colors"
                >
                  {pillar.cta}
                </Link>
              </div>
            );
          })}
        </div>
      </div>
    </main>
  );
}
