import React from "react";
import { ListingCardActions } from "@//components/driver/ListingActions";
import {
  CarFront,
  CalendarDays,
  Clock,
  Send,
  Eye,
  Phone,
  Car,
  Mail,
  MailBadge,
  AirVent,
  Clock1,
} from "lucide-react";
import Link from "next/link";
import SendRequestButton from "../user/SendRequestButton";
import { getUserByAuthorId } from "@//app/actions/usersListings";

export default async function Card({ item, userRole, defaultName }) {
  const name = await getUserByAuthorId(defaultName);
  return (
    <div
      key={item.$id}
      className="relative w-full overflow-hidden rounded-[22px] border border-gray-100 bg-white shadow-[0_4px_18px_rgba(0,0,0,0.08)] flex flex-col justify-between transition-shadow duration-300 hover:shadow-lg"
    >
      <div className="relative">
        {item.imageUrl ? (
          <img
            src={item.imageUrl}
            alt={`${item.pickupPoint ?? ""} to ${item.endPoint ?? ""}`}
            className="w-full h-40 object-cover"
          />
        ) : (
          <div className="w-full h-40 bg-gray-100 flex items-center justify-center text-gray-400">
            <Car size={28} />
          </div>
        )}

        <div className="p-4">
          {/* Header: Booking Type and Driver */}

          {/* route */}
          <div className="space-y-2 flex w-full justify-between items-center">
            <div className="flex items-center gap-3">
              <div className="min-w-0 flex-1">
                <p className="text-xs text-gray-500 mb-0.5">Pickup Point</p>
                <h2 className="font-semibold text-sm leading-tight text-gray-900 capitalize truncate">
                  {item.pickupPoint}
                </h2>
              </div>
            </div>
            <div className="w-[80%] flex justify-between items-center px-6">
              <span className="w-3 h-3 rounded-full bg-[#A1CB35] ring-4 ring-[#A1CB35]/15 shrink-0" />
              <div className="w-[80%] h-[1px] bg-gray-300" />
              <span className="w-3 h-3 rounded-full bg-gray-800 ring-4 ring-gray-200 shrink-0" />
            </div>

            <div className="flex items-center gap-3">
              <div className="min-w-0 flex-1">
                <p className="text-xs text-gray-500 mb-0.5">Destination</p>
                <h2 className="font-semibold text-sm leading-tight text-gray-900 capitalize truncate">
                  {item.endPoint}
                </h2>
              </div>
            </div>
          </div>

          <div className="absolute top-2 right-2">
            <span className=" gap-4 inline-flex items-center rounded-full border border-[#DCE8C9] bg-[#A1CB35] px-3 py-1.5 text-xs font-semibold text-[#1a2e05] capitalize">
              <span className="w-2 h-2 rounded-full bg-[#1a2e05]"></span>
              {String(item.bookingType).replaceAll("_", " ")}
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            {userRole === "user" && (
              <div className="flex flex-col items-start justify-end gap-2">
                <span className="text-md font-medium text-gray-700 capitalize">
                  {defaultName ? `${name.name}` : "Driver: N/A"}
                </span>

                <div className="flex flex-col gap-2">
                  {defaultName && (
                    <span className="inline-flex items-center gap-1.5 text-xs text-gray-500">
                      <Mail size={16} />
                      <span className="text-xs text-gray-600">
                        {name.email}
                      </span>
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1.5 text-xs text-gray-500">
                    <Phone className="w-3.5 h-3.5" />
                    <span className="text-xs text-gray-600">{item.phone}</span>
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Vehicle Information */}
          <div className="flex flex-wrap gap-3 rounded-xl border border-gray-100 bg-gray-50 capitalize pt-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#DCE8C9] bg-[#F7FAF2] px-3 py-1.5 text-sm text-[#5F8314] font-medium">
              <CarFront size={14} />
              <p className="text-xs text-gray-500">
                {[item.vehicleType, item.vehicleModel]
                  .filter(Boolean)
                  .join(" • ") || "Vehicle"}
              </p>
            </span>

            <span className="text-xs text-gray-500 inline-flex items-center gap-1.5 rounded-full border border-[#DCE8C9] bg-[#fff] px-3 py-1.5 text-sm text-[#5F8314] font-medium">
              <AirVent size={14} />
              {item.hasAC ? "AC" : "Non-AC"}
            </span>

            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#DCE8C9] bg-[#fff] px-3 py-1.5 text-sm text-[#5F8314] font-medium">
              <p className="text-xs text-gray-500">
                Available Seats {item.availableSeats}
              </p>
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#DCE8C9] bg-[#fff] px-3 py-1.5 text-sm text-[#5F8314] font-medium">
              <p className="text-xs text-gray-500">
                Total Seats {item.totalSeats}
              </p>
            </span>
          </div>

          {/* Seats and Pricing */}
          <div className="grid gap-3 pt-2">
            {/* Price Per Seat */}
            <div className="rounded-xl border border-[#DCE8C9] bg-[#F7FAF2] p-3">
              <p className="text-xs text-gray-500 mb-1">Price per seat</p>

              {item.perSeatPrice != null ? (
                <p className="text-xl font-semibold text-[#5F8314]">
                  ৳{item.perSeatPrice}
                </p>
              ) : (
                <p className="text-sm text-gray-400">Not available</p>
              )}
            </div>

            <div className="rounded-xl border border-[#DCE8C9] bg-[#fff] p-3">
              <p className="text-xs text-gray-500 mb-1">Full Vehicle Price</p>

              {item.fullCarPrice != null ? (
                <p className="text-xl font-semibold text-[#5F8314]">
                  ৳{item.fullCarPrice}
                </p>
              ) : (
                <p className="text-sm text-gray-400">Not available</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="px-4 flex flex-col gap-2">
        {/* Travel Schedule */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-gray-100 pt-2">
          {item.departureTime && (
            <div className="shrink-0 inline-flex items-center gap-2 rounded-xl bg-blue-50 px-3 py-2">
              <Clock1 size={15} className="text-blue-600" />
              <div>
                <p className="text-[10px] text-blue-500 font-medium">
                  Departure Time
                </p>
                <p className="text-xs font-semibold text-blue-700">
                  {new Date(
                    `1970-01-01T${item.departureTime}`,
                  ).toLocaleTimeString("en-BD", {
                    hour: "2-digit",
                    minute: "2-digit",
                    hour12: true,
                  })}
                </p>
              </div>
            </div>
          )}
          {item.availableDate && (
            <div className="shrink-0 inline-flex items-center gap-2 rounded-xl bg-blue-50 px-3 py-2">
              <CalendarDays size={15} className="text-blue-600" />
              <div>
                <p className="text-[10px] text-blue-500 font-medium">
                  Available Date ON
                </p>
                <p className="text-xs font-semibold text-blue-700">
                  {new Date(item.availableDate).toLocaleString("en-BD", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                    hour12: true,
                  })}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="pb-2">
          {userRole === "driver" ? (
            <ListingCardActions listingId={item.$id} />
          ) : (
            <div className="flex items-center gap-2">
              <div className="flex-1 min-w-0">
                <SendRequestButton
                  listingId={item.$id}
                  availableSeats={item.availableSeats}
                />
              </div>

              <Link
                href={`/vehicle/${item.$id}`}
                className="shrink-0 inline-flex items-center justify-center gap-2 px-5 py-1 rounded-full text-sm font-medium border border-gray-300 text-gray-800 hover:bg-gray-50 transition-colors"
              >
                Details
                <Eye className="w-4 h-4" />
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

{
  /* Route Information */
}
{
  /* <div className="space-y-2">
          <div className="flex items-center gap-3">
            <span className="w-3 h-3 rounded-full bg-[#A1CB35] ring-4 ring-[#A1CB35]/15 shrink-0" />

            <div className="min-w-0 flex-1">
              <p className="text-xs text-gray-500 mb-0.5">Pickup Point</p>
              <h2 className="font-semibold text-lg leading-tight text-gray-900 capitalize truncate">
                {item.pickupPoint}
              </h2>
            </div>
          </div>

          <div className="border-l-2 border-dashed border-gray-300 h-5 ml-[5px]" />

          <div className="flex items-center gap-3">
            <span className="w-3 h-3 rounded-full bg-gray-800 ring-4 ring-gray-200 shrink-0" />

            <div className="min-w-0 flex-1">
              <p className="text-xs text-gray-500 mb-0.5">Destination</p>
              <h2 className="font-semibold text-lg leading-tight text-gray-900 capitalize truncate">
                {item.endPoint}
              </h2>
            </div>
          </div>
        </div> */
}
