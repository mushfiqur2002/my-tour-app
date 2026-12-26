"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowRight,
  Backpack,
  Bus,
  CheckCircle2,
  Compass,
  Hotel,
  Lightbulb,
  RotateCcw,
  Users,
  Utensils,
} from "lucide-react";

const groupConfigs = {
  family: {
    label: "Family Trip",
    Icon: Users,
    tagline: "Comfort, safety & family-suite discounts",
    savingsTip:
      "Save up to 22% on interconnected hotel rooms & private AC microbus rentals.",
    dailyBasePerPerson: 2200,
    discountRate: 0.22,
    breakdown: { hotel: 45, transport: 30, food: 25 },
  },
  friends: {
    label: "Friends Hangout",
    Icon: Backpack,
    tagline: "Shared rooms, local food & split transport",
    savingsTip:
      "Split reserve jeeps/boats and quad-share rooms to cut per-head cost by 35%.",
    dailyBasePerPerson: 1600,
    discountRate: 0.35,
    breakdown: { hotel: 30, transport: 40, food: 30 },
  },
  solo: {
    label: "Solo Explorer",
    Icon: Compass,
    tagline: "Flexible stays & budget-friendly transit",
    savingsTip:
      "Lock in early hostel/single-room rates and pre-book bus tickets to avoid peak surcharges.",
    dailyBasePerPerson: 1800,
    discountRate: 0.18,
    breakdown: { hotel: 40, transport: 35, food: 25 },
  },
};

const whyPlanReasons = [
  {
    Icon: Hotel,
    title: "Smarter Hotel Deals",
    savings: "Save up to 30%",
    description:
      "Early group or family bookings lock in off-peak room rates before weekend price hikes.",
  },
  {
    Icon: Bus,
    title: "Zero Transport Hassle",
    savings: "Save up to 35%",
    description:
      "Pre-booking shared or reserved transport avoids last-minute syndicate fares at tourist spots.",
  },
  {
    Icon: Utensils,
    title: "Controlled Food Budget",
    savings: "Save up to 20%",
    description:
      "Know the best local eateries and set a daily meal cap so unexpected dining bills never ruin your trip.",
  },
];

function PlannerContent() {
  const searchParams = useSearchParams();
  const initialDestination = searchParams.get("destination") || "";

  const [groupType, setGroupType] = useState("family");
  const [destination, setDestination] = useState(initialDestination);
  const [days, setDays] = useState(3);
  const [members, setMembers] = useState(4);
  const [generatedPlan, setGeneratedPlan] = useState(null);

  const activeConfig = groupConfigs[groupType];
  const activeMembers = groupType === "solo" ? 1 : members;

  const unoptimizedTotal =
    activeConfig.dailyBasePerPerson * days * activeMembers;
  const estimatedSavings = Math.round(
    unoptimizedTotal * activeConfig.discountRate
  );
  const plannedTotal = unoptimizedTotal - estimatedSavings;
  const perPersonCost = Math.round(plannedTotal / activeMembers);

  const handlePlanSubmit = (e) => {
    e.preventDefault();
    const hotelBudget = Math.round(
      (plannedTotal * activeConfig.breakdown.hotel) / 100
    );
    const transportBudget = Math.round(
      (plannedTotal * activeConfig.breakdown.transport) / 100
    );
    const foodBudget = plannedTotal - hotelBudget - transportBudget;

    setGeneratedPlan({
      destination: destination.trim(),
      groupLabel: activeConfig.label,
      days,
      members: activeMembers,
      plannedTotal,
      estimatedSavings,
      perPersonCost,
      hotelBudget,
      transportBudget,
      foodBudget,
    });
  };

  return (
    <section id="planning" className="py-10 md:py-14 px-4 md:px-8">
      <div className="max-w-6xl mx-auto">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="inline-block text-xs font-semibold uppercase tracking-wider px-3 py-1 rounded-full bg-[#A1CB35]/15 text-[#5F8314]">
            Plan Smart, Spend Less
          </span>
          <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 mt-3 tracking-tight">
            Why Plan Your Tour Ahead?
          </h1>
          <p className="text-sm md:text-base text-gray-600 mt-3">
            Last-minute trips cost up to 35% more. Estimate your hotel,
            transport, and food budget before you leave.
          </p>
        </div>

        {/* 3 Value Pillars */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-12">
          {whyPlanReasons.map((item, idx) => {
            const Icon = item.Icon;
            return (
              <div
                key={idx}
                className="bg-white p-6 rounded-2xl border border-gray-200/80 hover:border-[#A1CB35] transition-colors shadow-xs"
              >
                <div className="flex items-center justify-between mb-4">
                  <span className="w-11 h-11 rounded-xl bg-[#A1CB35]/15 text-[#5F8314] flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </span>
                  <span className="text-xs font-bold px-3 py-1 rounded-full bg-[#A1CB35]/15 text-[#5F8314]">
                    {item.savings}
                  </span>
                </div>
                <h2 className="text-lg font-bold text-gray-900 mb-1.5">
                  {item.title}
                </h2>
                <p className="text-sm text-gray-600 leading-relaxed">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>

        {/* Interactive Group & Budget Planner */}
        <div className="bg-white rounded-2xl border border-gray-200/80 p-6 md:p-8 shadow-xs">
          {/* Step 1 */}
          <div className="mb-8">
            <p className="block text-sm font-bold text-gray-900 mb-3">
              1. Who are you planning this tour with?
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {Object.entries(groupConfigs).map(([key, config]) => {
                const isSelected = groupType === key;
                const GroupIcon = config.Icon;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      setGroupType(key);
                      if (key === "solo") setMembers(1);
                      if (key === "family" && members < 2) setMembers(4);
                      if (key === "friends" && members < 2) setMembers(5);
                    }}
                    className={`p-4 rounded-xl border text-left transition-all cursor-pointer ${
                      isSelected
                        ? "border-[#A1CB35] bg-[#A1CB35]/12 ring-1 ring-[#A1CB35]"
                        : "border-gray-200 hover:border-gray-300 bg-white"
                    }`}
                  >
                    <div className="flex items-center gap-2.5 font-bold text-gray-900">
                      <span
                        className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                          isSelected
                            ? "bg-[#A1CB35] text-[#1A2E05]"
                            : "bg-gray-100 text-gray-600"
                        }`}
                      >
                        <GroupIcon className="w-4 h-4" />
                      </span>
                      <span>{config.label}</span>
                    </div>
                    <p className="text-xs text-gray-600 mt-2">
                      {config.tagline}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Dynamic Savings Tip */}
            <div className="mt-4 px-4 py-3 rounded-xl bg-[#f9faf7] border border-[#A1CB35]/35 text-sm text-gray-700 flex items-start sm:items-center gap-2.5">
              <Lightbulb className="w-4 h-4 text-[#5F8314] shrink-0 mt-0.5 sm:mt-0" />
              <span>
                <strong className="text-[#5F8314]">Tip:</strong>{" "}
                {activeConfig.savingsTip}
              </span>
            </div>
          </div>

          {/* Step 2 */}
          <form
            onSubmit={handlePlanSubmit}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
          >
            {/* Left Inputs */}
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-3">
                <label
                  htmlFor="planner-destination"
                  className="block text-sm font-medium text-gray-700 mb-1.5"
                >
                  2. Destination
                </label>
                <input
                  id="planner-destination"
                  type="text"
                  placeholder="e.g., Sajek, Cox's Bazar, Sreemangal"
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-gray-800 focus:outline-none focus:border-[#A1CB35] focus:ring-1 focus:ring-[#A1CB35]"
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="planner-days"
                  className="block text-sm font-medium text-gray-700 mb-1.5"
                >
                  Duration (Days)
                </label>
                <input
                  id="planner-days"
                  type="number"
                  min="1"
                  max="15"
                  value={days}
                  onChange={(e) =>
                    setDays(Math.max(1, Math.min(15, Number(e.target.value) || 1)))
                  }
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-gray-800 focus:outline-none focus:border-[#A1CB35] focus:ring-1 focus:ring-[#A1CB35]"
                />
              </div>

              <div>
                <label
                  htmlFor="planner-members"
                  className="block text-sm font-medium text-gray-700 mb-1.5"
                >
                  Total Members
                </label>
                <input
                  id="planner-members"
                  type="number"
                  min="1"
                  max="30"
                  disabled={groupType === "solo"}
                  value={activeMembers}
                  onChange={(e) =>
                    setMembers(Math.max(1, Math.min(30, Number(e.target.value) || 1)))
                  }
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-gray-800 disabled:bg-gray-100 disabled:text-gray-500 focus:outline-none focus:border-[#A1CB35] focus:ring-1 focus:ring-[#A1CB35]"
                />
              </div>

              <div className="flex items-end">
                <button
                  type="submit"
                  className="w-full py-2.5 px-4 rounded-xl bg-[#A1CB35] hover:bg-[#91ba29] text-[#1A2E05] font-semibold transition-colors cursor-pointer"
                >
                  Build Plan
                </button>
              </div>
            </div>

            {/* Right Live Budget Card */}
            <div className="lg:col-span-5 bg-[#f9faf7] p-5 rounded-2xl border border-gray-200">
              <div className="flex items-center justify-between border-b border-gray-200 pb-3 mb-3">
                <span className="text-sm font-semibold text-gray-700">
                  Planned Est. Cost
                </span>
                <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-[#A1CB35] text-[#1A2E05]">
                  Save ৳{estimatedSavings.toLocaleString()}
                </span>
              </div>

              <div className="flex items-baseline justify-between mb-4">
                <div>
                  <span className="text-2xl font-extrabold text-gray-900">
                    ৳{plannedTotal.toLocaleString()}
                  </span>
                  <span className="text-xs text-gray-500 block">
                    Total for{" "}
                    {groupType === "solo"
                      ? "1 person"
                      : `${activeMembers} members`}{" "}
                    ({days} {days === 1 ? "day" : "days"})
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-base font-bold text-[#5F8314]">
                    ৳{perPersonCost.toLocaleString()}
                  </span>
                  <span className="text-xs text-gray-500 block">
                    per person
                  </span>
                </div>
              </div>

              {/* Allocation Bar */}
              <div className="text-xs text-gray-600 flex flex-wrap justify-between gap-2 mb-2">
                <span className="inline-flex items-center gap-1">
                  <Hotel className="w-3.5 h-3.5 text-[#5F8314]" />
                  Hotel ({activeConfig.breakdown.hotel}%)
                </span>
                <span className="inline-flex items-center gap-1">
                  <Bus className="w-3.5 h-3.5 text-[#5F8314]" />
                  Transport ({activeConfig.breakdown.transport}%)
                </span>
                <span className="inline-flex items-center gap-1">
                  <Utensils className="w-3.5 h-3.5 text-[#5F8314]" />
                  Food ({activeConfig.breakdown.food}%)
                </span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-gray-200 overflow-hidden flex">
                <div
                  style={{ width: `${activeConfig.breakdown.hotel}%` }}
                  className="bg-[#A1CB35]"
                />
                <div
                  style={{ width: `${activeConfig.breakdown.transport}%` }}
                  className="bg-[#6e911c]"
                />
                <div
                  style={{ width: `${activeConfig.breakdown.food}%` }}
                  className="bg-[#cde396]"
                />
              </div>
            </div>
          </form>

          {/* Inline Generated Plan Summary */}
          {generatedPlan && (
            <div className="mt-8 pt-6 border-t border-gray-200">
              <div className="rounded-2xl bg-[#f9faf7] border border-[#A1CB35]/50 p-5 md:p-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-5 h-5 text-[#5F8314] shrink-0 mt-0.5" />
                    <div>
                      <h3 className="text-lg font-bold text-gray-900">
                        Your {generatedPlan.groupLabel} Plan:{" "}
                        {generatedPlan.destination}
                      </h3>
                      <p className="text-xs text-gray-600">
                        {generatedPlan.days}{" "}
                        {generatedPlan.days === 1 ? "Day" : "Days"} •{" "}
                        {generatedPlan.members}{" "}
                        {generatedPlan.members === 1 ? "Traveler" : "Travelers"}{" "}
                        • Est. ৳{generatedPlan.perPersonCost.toLocaleString()}{" "}
                        per person
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setGeneratedPlan(null)}
                    className="self-start inline-flex items-center gap-1.5 text-xs font-semibold text-gray-600 hover:text-gray-900 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Dismiss
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-5">
                  <div className="bg-white p-3.5 rounded-xl border border-gray-200">
                    <span className="text-xs text-gray-500 block">
                      Hotel Allocation
                    </span>
                    <span className="text-base font-bold text-gray-900">
                      ৳{generatedPlan.hotelBudget.toLocaleString()}
                    </span>
                  </div>
                  <div className="bg-white p-3.5 rounded-xl border border-gray-200">
                    <span className="text-xs text-gray-500 block">
                      Transport Allocation
                    </span>
                    <span className="text-base font-bold text-gray-900">
                      ৳{generatedPlan.transportBudget.toLocaleString()}
                    </span>
                  </div>
                  <div className="bg-white p-3.5 rounded-xl border border-gray-200">
                    <span className="text-xs text-gray-500 block">
                      Food Allocation
                    </span>
                    <span className="text-base font-bold text-gray-900">
                      ৳{generatedPlan.foodBudget.toLocaleString()}
                    </span>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                  <p className="text-xs text-gray-600">
                    Want to split transport &amp; room costs even further? Post
                    open seats on Tour Sharing.
                  </p>
                  <Link
                    href="/sharing"
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#A1CB35] hover:bg-[#91ba29] text-[#1A2E05] text-sm font-semibold transition-colors shrink-0"
                  >
                    Share This Trip
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export default function TourPlannerSection() {
  return (
    <Suspense
      fallback={
        <div className="max-w-6xl mx-auto py-14 px-4 text-sm text-gray-500">
          Loading trip planner...
        </div>
      }
    >
      <PlannerContent />
    </Suspense>
  );
}
