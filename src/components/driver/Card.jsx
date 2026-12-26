import React from "react";
import { ListingCardActions } from "@//components/driver/ListingActions";
import { CarFront, CalendarDays, Clock, Send, Eye } from "lucide-react";
import Link from "next/link";
import SendRequestButton from "../user/SendRequestButton";

export default async function Card({ item, userRole, defaultName }) {
  return (
    <div
      key={item.$id}
      className="w-[350px] group rounded-2xl border border-gray-200 bg-white shadow-sm hover:shadow-xl hover:border-[#A1CB35]/60 transition-all duration-300 overflow-hidden"
    >
      {/* Header */}
      <div className="p-5 pb-0 space-y-4">
        <div className="flex items-center justify-between">
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#A1CB35]/15 text-[#526F13] capitalize">
            {String(item.bookingType).replaceAll("_", " ")}
          </span>

          {userRole === "user" && (
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#A1CB35]/15 text-[#526F13] capitalize">
              {defaultName ? `Driver: ${defaultName}` : "Driver: N/A"}
            </span>
          )}
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#A1CB35]/15 text-[#526F13] capitalize">
            {String(item.bookingType).replaceAll("_", " ")}
          </span>
        </div>

        {/* Route */}
        <div className="flex items-center gap-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#A1CB35] shrink-0" />
              <h2 className="font-bold text-lg text-gray-900 capitalize truncate">
                {item.pickupPoint}
              </h2>
            </div>

            <div className="border-l-2 border-dashed border-gray-300 h-5 ml-[5px]" />

            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-gray-800 shrink-0" />
              <h2 className="font-bold text-lg text-gray-900 capitalize truncate">
                {item.endPoint}
              </h2>
            </div>
          </div>
        </div>

        {/* Vehicle */}
        <div className="flex items-center gap-3 bg-gray-50 rounded-xl">
          <div className="w-8 h-8 rounded-xl bg-[#A1CB35]/15 flex items-center justify-center">
            <CarFront className="w-6 h-6 text-[#526F13]" />
          </div>

          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-gray-900 capitalize">
              {item.vehicleModel}
            </p>
            <p className="text-xs text-gray-500 capitalize">
              {item.vehicleType} · {item.hasAC ? "Air Conditioned" : "Non-AC"}
            </p>
          </div>

          <span className="text-xs font-medium px-2 py-1 bg-white rounded-lg border text-gray-600">
            {item.hasAC ? "AC" : "Non-AC"}
          </span>
        </div>

        {/* Seats and pricing */}
        <div className="grid grid-cols-2 gap-3">
          <div className="">
            <p className="text-xs text-gray-500 mb-1">Available Seats</p>
            <p className="text-lg font-bold text-gray-900">
              {item.availableSeats}
              <span className="text-sm font-normal text-gray-400">
                /{item.totalSeats}
              </span>
            </p>
          </div>

          <div className="">
            <p className="text-xs text-gray-500 mb-1">Price per seat</p>
            {item.perSeatPrice != null ? (
              <p className="text-lg font-bold text-[#526F13]">
                ৳{item.perSeatPrice}
              </p>
            ) : (
              <p className="text-sm text-gray-400">Not available</p>
            )}
          </div>
        </div>

        {/* Full car price */}
        {item.fullCarPrice != null && (
          <div className="flex items-center justify-between text-sm">
            <span className="font-bold text-gray-900">
              <span className="text-lg">৳{item.fullCarPrice}</span>
              <span className="text-xs font-normal text-gray-500">
                / {item.priceUnit}
              </span>
            </span>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="border-t border-gray-100 bg-gray-50/70 pt-2 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-gray-500">
          {item.availableDate && (
            <span className="text-sm flex items-center gap-1.5">
              <CalendarDays className="w-4 h-4" />
              {item.availableDate}
            </span>
          )}

          {item.departureTime && (
            <span className="text-sm flex items-center gap-1.5">
              <Clock className="w-4 h-4" />
              {item.departureTime}
            </span>
          )}
        </div>

        <div className="flex items-center justify-between gap-2">
          <span className="text-xs text-gray-500">Phone: {item.phone}</span>
        </div>

        {userRole === "driver" ? (
          <ListingCardActions listingId={item.$id} />
        ) : (
          <div className="flex items-center gap-3 pt-4 border-t border-gray-100">
            <SendRequestButton
              listingId={item.$id}
              availableSeats={item.availableSeats}
            />

            <Link
              href={`/vehicle/${item.$id}`}
              className="group flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold border border-gray-200 bg-white text-gray-700 hover:border-[#A1CB35] hover:bg-[#A1CB35]/10 transition-all duration-200"
            >
              Details
              <Eye className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
