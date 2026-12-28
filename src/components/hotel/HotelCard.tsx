import Link from "next/link";
import SendHotelRequestButton from "./SendHotelRequestButton";
import HotelCardActions from "./HotelCardAction";
import { MapPin, MapPinPlus } from "lucide-react";

export type HotelCardItem = {
    $id: string;
    authorId?: string;
    hotelName: string;
    roomTitle: string;
    roomType?: string;
    location: string;
    pricePerNight: number;
    bedrooms: number;
    beds?: number;
    washrooms: number;
    maxGuests: number;
    availableRooms: number;
    imageUrl?: string;
};

type Props = {
    item: HotelCardItem;
    userRole: "hotelier" | "user";
};

export default function HotelCard({ item, userRole }: Props) {
    return (
        <div className="w-full overflow-hidden rounded-[22px] border border-gray-100 bg-white shadow-[0_4px_18px_rgba(0,0,0,0.08)] flex flex-col justify-between">

            <div className="space-y-4">
                {/* Hotel Image */}
                <div className="w-full h-[190px] overflow-hidden">
                    <img
                        src={item.imageUrl}
                        alt={item.roomTitle}
                        className="w-full h-full object-cover"
                    />
                </div>

                <div className="px-4 space-y-3">

                    {/* Title and Price */}
                    <div className="flex items-start justify-between gap-2 capitalize">
                        <div className="min-w-0 flex flex-col gap-2">
                            <h3 className="font-semibold text-gray-900 text-xl leading-tight">
                                {item.roomTitle}
                            </h3>
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#DCE8C9] bg-[#F7FAF2] px-3 py-1.5 text-sm text-[#5F8314] font-medium">
                                <MapPin size={14} />
                                {item.location}
                            </span>
                        </div>

                        <span className="text-lg font-semibold text-gray-900 whitespace-nowrap">
                            ৳{item.pricePerNight}
                            <span className="text-xs font-normal text-gray-500">/night</span>
                        </span>
                    </div>

                    {/* Feature Badges */}
                    <div className="flex flex-wrap items-center gap-1.5 pt-1">

                        {/* Bedrooms */}
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-gray-300 bg-gray-50 px-3 py-1.5 text-sm text-gray-800">
                            <svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M2 4v16M2 8h18a2 2 0 0 1 2 2v10M2 17h20M6 8v9" />
                                <path d="M6 8a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2" />
                            </svg>
                            {item.bedrooms} Bed
                        </span>

                        {/* Washrooms */}
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-gray-300 bg-gray-50 px-3 py-1.5 text-sm text-gray-800">
                            <svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M9 6V4a2 2 0 0 0-4 0v2" />
                                <path d="M5 6h14a2 2 0 0 1 2 2v4H3V8a2 2 0 0 1 2-2Z" />
                                <path d="M3 12v2a5 5 0 0 0 5 5h8a5 5 0 0 0 5-5v-2M7 19v2M17 19v2" />
                            </svg>
                            {item.washrooms} Bath
                        </span>

                        {/* Guests */}
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-gray-300 bg-gray-50 px-3 py-1.5 text-sm text-gray-800">
                            <svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                                <circle cx="9" cy="7" r="4" />
                                <path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
                            </svg>
                            Max {item.maxGuests} Guests
                        </span>

                        {/* Availability */}
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#DCE8C9] bg-[#F7FAF2] px-3 py-1.5 text-sm font-medium text-[#5F8314]">
                            <svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                                <path d="m9 12 2 2 4-4" />
                                <circle cx="12" cy="12" r="9" />
                            </svg>
                            {item.availableRooms} Available
                        </span>

                    </div>
                </div>
            </div>

            {/* Actions */}
            <div className="px-4 pb-4 pt-5">
                {userRole === "hotelier" ? (
                    <HotelCardActions hotelId={item.$id} />
                ) : (
                    <div className="flex items-center gap-2 border-t border-gray-100 pt-4">
                        <div className="flex-1 min-w-0">
                            <SendHotelRequestButton
                                hotelId={item.$id}
                                availableRooms={Number(item.availableRooms ?? 0)}
                                pricePerNight={Number(item.pricePerNight ?? 0)}
                            />
                        </div>

                        <Link
                            href={`/hotel/${item.$id}`}
                            className="shrink-0 px-5 py-2.5 rounded-full text-sm font-medium border border-gray-300 text-gray-800 hover:bg-gray-50 transition-colors"
                        >
                            Details
                        </Link>
                    </div>
                )}
            </div>

        </div>
    )
}