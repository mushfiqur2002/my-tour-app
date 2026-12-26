"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Clock,
  MapPin,
  Search,
  Star,
  X,
  CheckCircle2,
  RotateCcw,
} from "lucide-react";

interface TourCard {
  id: number;
  image: string;
  place: string;
  category: "Mountains" | "Beach" | "Forest" | "Heritage";
  poweredBy: string;
  price: string;
  duration: string;
  rating: string;
  condition: string;
  pickupPoint: string;
  pickupKm: number;
  highlights: string[];
}

const tourCards: TourCard[] = [
  {
    id: 1,
    image:
      "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=800&q=80",
    place: "Sajek Valley Cloud Retreat",
    category: "Mountains",
    poweredBy: "HillTrack Tours",
    price: "৳4,800",
    duration: "3 Days, 2 Nights",
    rating: "4.9",
    condition: "Available Today",
    pickupPoint: "Kallyanpur Bus Counter",
    pickupKm: 4,
    highlights: [
      "Reserve Chander Gari jeep from Khagrachari",
      "Konglak Hill sunrise viewpoint walk",
      "2 nights eco-cottage stay with breakfast",
    ],
  },
  {
    id: 2,
    image:
      "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80",
    place: "Cox's Bazar & Marine Drive",
    category: "Beach",
    poweredBy: "Ocean Breeze Travels",
    price: "৳5,500",
    duration: "3 Days, 2 Nights",
    rating: "4.8",
    condition: "Popular",
    pickupPoint: "Sayedabad AC Terminal",
    pickupKm: 8,
    highlights: [
      "Sunset tour at Inani & Himchari",
      "Beachfront hotel near Kolatoli",
      "Complimentary local seafood dinner",
    ],
  },
  {
    id: 3,
    image:
      "https://images.unsplash.com/photo-1510414842594-a61c69b5ae53?auto=format&fit=crop&w=800&q=80",
    place: "Old Dhaka Heritage Walk",
    category: "Heritage",
    poweredBy: "Heritage Walks BD",
    price: "৳1,200",
    duration: "Full Day",
    rating: "4.7",
    condition: "Best Value",
    pickupPoint: "TSC, Dhaka University",
    pickupKm: 3,
    highlights: [
      "Lalbagh Fort & Ahsan Manzil guided entry",
      "Sadarghat wooden boat crossing",
      "Traditional Old Dhaka lunch stop",
    ],
  },
  {
    id: 4,
    image:
      "https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=800&q=80",
    place: "Sylhet & Ratargul Swamp Forest",
    category: "Forest",
    poweredBy: "Green Trails Co.",
    price: "৳3,900",
    duration: "2 Days, 1 Night",
    rating: "4.8",
    condition: "Weekend Spot",
    pickupPoint: "Kamalapur Railway Station",
    pickupKm: 6,
    highlights: [
      "Country boat ride inside Ratargul forest",
      "Jaflong & Lalakhal river sightseeing",
      "Tea garden walk in Sreemangal",
    ],
  },
  {
    id: 5,
    image:
      "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=800&q=80",
    place: "Bandarban Nilgiri & Bogalake",
    category: "Mountains",
    poweredBy: "Summit Explorers",
    price: "৳6,400",
    duration: "4 Days, 3 Nights",
    rating: "4.9",
    condition: "Small Group",
    pickupPoint: "Gabtoli Coach Terminal",
    pickupKm: 12,
    highlights: [
      "Guided trek to Bogalake & Keokradong trail",
      "Nilgiri morning cloud view",
      "All local hill transport & permits",
    ],
  },
  {
    id: 6,
    image:
      "https://images.unsplash.com/photo-1519046904884-53103b34b206?auto=format&fit=crop&w=800&q=80",
    place: "Saint Martin's Coral Island",
    category: "Beach",
    poweredBy: "Bay Hopper Tours",
    price: "৳7,200",
    duration: "3 Days, 2 Nights",
    rating: "4.8",
    condition: "Seasonal",
    pickupPoint: "Arambagh Bus Stand",
    pickupKm: 14,
    highlights: [
      "Round-trip ship ticket from Teknaf",
      "Chhera Dwip tidal island visit",
      "Beachside BBQ & stargazing night",
    ],
  },
];

const categories = ["All", "Mountains", "Beach", "Forest", "Heritage"] as const;

export default function Hero() {
  const [searchQuery, setSearchQuery] = useState("");
  const [pickupRange, setPickupRange] = useState("all");
  const [selectedCategory, setSelectedCategory] =
    useState<(typeof categories)[number]>("All");
  const [selectedTour, setSelectedTour] = useState<TourCard | null>(null);

  useEffect(() => {
    if (!selectedTour) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedTour(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedTour]);

  const filteredTours = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return tourCards.filter((card) => {
      const matchesCategory =
        selectedCategory === "All" || card.category === selectedCategory;
      const matchesRange =
        pickupRange === "all" || card.pickupKm <= Number(pickupRange);
      const matchesQuery =
        !query ||
        card.place.toLowerCase().includes(query) ||
        card.poweredBy.toLowerCase().includes(query) ||
        card.pickupPoint.toLowerCase().includes(query) ||
        card.category.toLowerCase().includes(query);
      return matchesCategory && matchesRange && matchesQuery;
    });
  }, [searchQuery, pickupRange, selectedCategory]);

  const resetFilters = () => {
    setSearchQuery("");
    setPickupRange("all");
    setSelectedCategory("All");
  };

  return (
    <section className="w-full flex flex-col items-center gap-8 py-10 md:py-14 px-4 md:px-8">
      {/* Hero Heading */}
      <div className="text-center space-y-3 max-w-2xl">
        <span className="inline-block text-xs font-semibold uppercase tracking-wider px-3 py-1 rounded-full bg-[#A1CB35]/15 text-[#5F8314]">
          Curated Local Tours &amp; Easy Pickups
        </span>
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-gray-900 tracking-tight leading-tight">
          Discover Your Next{" "}
          <span className="text-[#5F8314]">Adventure</span>
        </h1>
        <p className="text-sm md:text-base text-gray-600">
          Browse verified tours, filter by nearby pickup points, and preview clear pricing before you book.
        </p>
      </div>

      {/* Search & Filter Bar */}
      <div className="w-full max-w-4xl bg-white p-4 rounded-2xl shadow-xs border border-gray-200/80 flex flex-col gap-3.5">
        <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
          {/* Search Input */}
          <div className="flex items-center flex-1 relative">
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search places, operators, or pickup points..."
              aria-label="Search tours"
              className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:border-[#A1CB35] focus:ring-1 focus:ring-[#A1CB35] text-sm text-gray-800 transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setSearchQuery("")}
                className="absolute right-3 text-gray-400 hover:text-gray-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Pickup Range Select */}
          <div className="flex items-center gap-2.5 shrink-0">
            <label
              htmlFor="range"
              className="text-xs font-semibold text-gray-600 whitespace-nowrap"
            >
              Pickup within:
            </label>
            <select
              id="range"
              name="range"
              value={pickupRange}
              onChange={(e) => setPickupRange(e.target.value)}
              className="w-full md:w-32 px-3 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:border-[#A1CB35] focus:ring-1 focus:ring-[#A1CB35] text-sm text-gray-800 bg-white transition-colors cursor-pointer"
            >
              <option value="all">Any distance</option>
              <option value="5">5 km</option>
              <option value="10">10 km</option>
              <option value="15">15 km</option>
            </select>
          </div>
        </div>

        {/* Category Filter Chips */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-gray-100">
          <div className="flex flex-wrap items-center gap-2">
            {categories.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                    active
                      ? "bg-[#A1CB35] text-[#1A2E05]"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <span className="text-xs text-gray-500">
            Showing {filteredTours.length} of {tourCards.length} tours
          </span>
        </div>
      </div>

      {/* Tour Cards Grid */}
      <div className="w-full max-w-6xl">
        <div className="flex items-center justify-between mb-4 px-1">
          <h2 className="text-lg md:text-xl font-bold text-gray-900">
            Featured Tours
          </h2>
          {(searchQuery || pickupRange !== "all" || selectedCategory !== "All") && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5F8314] hover:underline cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset filters
            </button>
          )}
        </div>

        {filteredTours.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-200 p-10 text-center space-y-3">
            <p className="text-base font-semibold text-gray-800">
              No tours match your current filters.
            </p>
            <p className="text-sm text-gray-500">
              Try widening your pickup distance or clearing the search text.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="px-4 py-2 rounded-xl bg-[#A1CB35] text-[#1A2E05] text-sm font-semibold hover:bg-[#91ba29] transition-colors cursor-pointer"
            >
              Show All Tours
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTours.map((card) => (
              <article
                key={card.id}
                onClick={() => setSelectedTour(card)}
                className="bg-white rounded-2xl overflow-hidden border border-gray-200/80 shadow-xs hover:shadow-md hover:border-[#A1CB35] transition-all flex flex-col group cursor-pointer"
              >
                {/* Tour Image */}
                <div className="relative h-48 w-full overflow-hidden bg-gray-100">
                  <img
                    src={card.image}
                    alt={card.place}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <span className="absolute top-3 left-3 bg-white/95 backdrop-blur-xs text-xs font-semibold px-2.5 py-1 rounded-lg text-gray-800 shadow-xs">
                    {card.condition}
                  </span>
                  <span className="absolute top-3 right-3 inline-flex items-center gap-1 bg-white/95 backdrop-blur-xs text-xs font-bold px-2.5 py-1 rounded-lg text-gray-800 shadow-xs">
                    <Star className="w-3.5 h-3.5 fill-[#A1CB35] text-[#A1CB35]" />
                    {card.rating}
                  </span>
                </div>

                {/* Tour Details */}
                <div className="p-5 flex flex-col flex-1 justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-bold text-gray-900 text-base leading-snug line-clamp-1">
                        {card.place}
                      </h3>
                      <span className="font-extrabold text-[#5F8314] text-base shrink-0">
                        {card.price}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500">
                      Operated by{" "}
                      <span className="font-semibold text-gray-700">
                        {card.poweredBy}
                      </span>
                    </p>
                  </div>

                  <div className="pt-3 border-t border-gray-100 flex flex-col gap-1.5 text-xs text-gray-600">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-[#5F8314]" />
                        {card.duration}
                      </span>
                      <span className="font-medium text-gray-500">
                        {card.pickupKm} km away
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#5F8314] shrink-0" />
                      <span className="line-clamp-1">
                        Pickup: {card.pickupPoint}
                      </span>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {/* Tour Detail Modal */}
      {selectedTour && (
        <div
          onClick={() => setSelectedTour(null)}
          className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 z-50"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="tour-modal-title"
            className="bg-white rounded-2xl max-w-lg w-full overflow-hidden shadow-xl border border-gray-100"
          >
            <div className="relative h-52 w-full bg-gray-100">
              <img
                src={selectedTour.image}
                alt={selectedTour.place}
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                aria-label="Close tour details"
                onClick={() => setSelectedTour(null)}
                className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/95 text-gray-800 flex items-center justify-center shadow-sm hover:bg-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
              <span className="absolute bottom-3 left-3 bg-white/95 text-xs font-semibold px-3 py-1 rounded-full text-gray-800">
                {selectedTour.category} • {selectedTour.duration}
              </span>
            </div>

            <div className="p-6 space-y-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3
                    id="tour-modal-title"
                    className="text-xl font-bold text-gray-900"
                  >
                    {selectedTour.place}
                  </h3>
                  <p className="text-sm text-gray-500 mt-0.5">
                    Operated by{" "}
                    <span className="font-semibold text-gray-700">
                      {selectedTour.poweredBy}
                    </span>
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <span className="text-xl font-extrabold text-[#5F8314] block">
                    {selectedTour.price}
                  </span>
                  <span className="text-xs text-gray-500">per person</span>
                </div>
              </div>

              <div className="flex items-center gap-2 text-sm text-gray-700 bg-[#f9faf7] px-3.5 py-2.5 rounded-xl border border-gray-200/70">
                <MapPin className="w-4 h-4 text-[#5F8314] shrink-0" />
                <span>
                  Pickup: <strong>{selectedTour.pickupPoint}</strong> (
                  {selectedTour.pickupKm} km away)
                </span>
              </div>

              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2.5">
                  Included Highlights
                </h4>
                <ul className="space-y-2">
                  {selectedTour.highlights.map((item, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2 text-sm text-gray-700"
                    >
                      <CheckCircle2 className="w-4 h-4 text-[#5F8314] shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-2 flex flex-col sm:flex-row gap-3">
                <Link
                  href={`/planning?destination=${encodeURIComponent(
                    selectedTour.place
                  )}`}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-[#A1CB35] hover:bg-[#91ba29] text-[#1A2E05] text-sm font-semibold text-center transition-colors"
                >
                  Plan Budget for This
                </Link>
                <Link
                  href="/sharing"
                  className="flex-1 py-2.5 px-4 rounded-xl border border-gray-300 hover:border-[#A1CB35] text-gray-700 text-sm font-semibold text-center transition-colors"
                >
                  Find Travel Buddies
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
