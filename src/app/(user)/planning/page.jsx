import Link from "next/link";
import { getMyTripPlans } from "@//app/actions/planActions";
import { getSession } from "@//lib/auth";
import { getAgencyBookings } from "@//app/actions/agencyBookingList";
import RemovePlanButton from "@//components/user/RemovePlanButton";

export default async function PlanningPage() {
  const result = await getMyTripPlans();
  const session = await getSession();
  const currentUserId = session?.authorId ?? "";

  const agency = currentUserId
    ? await getAgencyBookings({ customerId: currentUserId, status: "accepted" })
    : "";

  const myAcceptedBookings = agency.ok ? agency.bookings : [];

  const totalEstimate = result.ok
    ? result.plans.reduce(
        (sum, item) =>
          sum + Number(item.price ?? 0) * Number(item.quantity ?? 1),
        0,
      )
    : 0;

  const hasAnyItem =
    (result.ok && result.plans.length > 0) || myAcceptedBookings.length > 0;

  return (
    <main className="max-w-4xl mx-auto px-4 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#1A2E05]">My Trip Plan</h1>
          <p className="text-sm text-gray-500">
            Vehicles, hotels, and accepted tour packages appear here.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/vehicle"
            className="px-3.5 py-2 rounded-xl border border-gray-200 bg-white text-xs font-semibold text-gray-700 hover:bg-gray-50"
          >
            + Vehicle
          </Link>
          <Link
            href="/hotel"
            className="px-3.5 py-2 rounded-xl border border-gray-200 bg-white text-xs font-semibold text-gray-700 hover:bg-gray-50"
          >
            + Hotel
          </Link>
          <Link
            href="/agency"
            className="px-3.5 py-2 rounded-xl bg-[#A1CB35] text-[#1A2E05] text-xs font-semibold hover:bg-[#91b82e]"
          >
            + Tour
          </Link>
        </div>
      </div>

      {!result.ok && (
        <p className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
          {result.error}
        </p>
      )}

      {result.ok && !hasAnyItem && (
        <div className="p-10 text-center rounded-2xl border border-dashed border-gray-300 bg-white space-y-2">
          <p className="text-sm text-gray-600">Your trip plan is empty.</p>
          <p className="text-xs text-gray-400">
            Send a vehicle, hotel, or tour booking request—once accepted, it
            appears here.
          </p>
        </div>
      )}

      {hasAnyItem && (
        <div className="space-y-4">
          <div className="space-y-3">
            {/* Existing trip_plans (Vehicle / Hotel) */}
            {result.ok &&
              result.plans.map((plan) => {
                const isHotel = plan.itemType === "hotel";
                const href = isHotel
                  ? `/hotel/${plan.itemId}`
                  : `/vehicle/${plan.itemId}`;
                const unitLabel = isHotel ? "room(s)" : "seat(s)";

                return (
                  <div
                    key={plan.$id}
                    className="p-4 rounded-2xl border border-gray-200 bg-white flex flex-wrap items-center justify-between gap-4"
                  >
                    <div className="space-y-1 text-sm">
                      <div className="flex items-center gap-2">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[11px] font-semibold capitalize ${
                            isHotel
                              ? "bg-blue-50 text-blue-700 border border-blue-200"
                              : "bg-lime-50 text-[#3F6212] border border-lime-200"
                          }`}
                        >
                          {isHotel ? "Hotel" : "Vehicle"}
                        </span>
                        <p className="font-semibold text-[#1A2E05]">
                          {plan.title}
                        </p>
                      </div>
                      {plan.subtitle && (
                        <p className="text-gray-600">{plan.subtitle}</p>
                      )}
                      <p className="text-xs text-gray-500">
                        Qty: {plan.quantity ?? 1} {unitLabel}
                        {plan.date ? ` • Date: ${plan.date}` : ""}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="text-sm font-bold text-[#1A2E05]">
                        ৳{Number(plan.price ?? 0) * Number(plan.quantity ?? 1)}
                      </span>
                      <Link
                        href={href}
                        className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-gray-200 text-gray-700 hover:bg-gray-50"
                      >
                        View
                      </Link>
                      <RemovePlanButton planId={plan.$id} />
                    </div>
                  </div>
                );
              })}

            <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200 flex items-center justify-between">
              <p className="text-sm font-medium text-gray-700">
                Items:{" "}
                <span className="font-bold">
                  {(result.ok ? result.plans.length : 0) +
                    myAcceptedBookings.length}
                </span>
              </p>
              <p className="text-base font-bold text-[#1A2E05]">
                Estimated Total: ৳{totalEstimate}
              </p>
            </div>

            {/* Accepted Agency Tour Bookings */}
            {myAcceptedBookings.map((booking) => (
              <div
                key={booking.$id}
                className="p-4 rounded-2xl border border-gray-200 bg-white flex flex-wrap items-center justify-between gap-4"
              >
                <div className="space-y-1 text-sm">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-800 border border-amber-200">
                      Tour Agency
                    </span>
                    <p className="font-semibold text-[#1A2E05]">
                      {booking.customerName || "Tour Booking"}
                    </p>
                    <p>{booking.price}</p>
                  </div>
                  <p className="text-xs text-gray-500">
                    Seats: {booking.seatsRequested} • Phone:{" "}
                    {booking.customerPhone}
                  </p>
                  {booking.note && (
                    <p className="text-xs text-gray-400 italic">
                      &ldquo;{booking.note}&rdquo;
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-green-100 text-green-800 border border-green-200 capitalize">
                    {booking.status}
                  </span>
                  {booking.listingId && (
                    <Link
                      href={`/agency/${booking.listingId}`}
                      className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-gray-200 text-gray-700 hover:bg-gray-50"
                    >
                      View
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </main>
  );
}
