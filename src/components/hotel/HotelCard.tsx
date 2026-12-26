import Link from "next/link";
import SendHotelRequestButton from "./SendHotelRequestButton";
import HotelCardActions from "./HotelCardAction";

type HotelCardItem = {
    $id: string;
    roomTitle: string;
    hotelName: string;
    location: string;
    pricePerNight: number | string;
    bedrooms: number | string;
    washrooms: number | string;
    maxGuests: number | string;
    availableRooms: number | string;
};

type Props = {
    item: HotelCardItem;
    userRole: "hotelier" | "user";
};

export default function HotelCard({ item, userRole }: Props) {
    return (
        <div className="w-full sm:w-[320px] rounded-2xl border border-gray-200 bg-white overflow-hidden flex flex-col justify-between p-4 space-y-3 shadow-sm">
            <div className="space-y-1.5">
                <div className="flex items-start justify-between gap-2">
                    <div>
                        <h3 className="font-bold text-[#1A2E05] text-base leading-tight">
                            {item.roomTitle}
                        </h3>
                        <p className="text-xs text-gray-500">
                            {item.hotelName} • {item.location}
                        </p>
                    </div>
                    <span className="text-sm font-bold text-[#1A2E05] whitespace-nowrap">
                        ৳{item.pricePerNight}
                        <span className="text-[11px] font-normal text-gray-500">/night</span>
                    </span>
                </div>

                <p className="text-xs text-gray-600">
                    {item.bedrooms} bed • {item.washrooms} bath • Max {item.maxGuests} guests
                </p>

                <p className="text-xs font-medium text-[#5F8314]">
                    {item.availableRooms} room(s) available
                </p>
            </div>

            {userRole === "hotelier" ? (
                <HotelCardActions hotelId={item.$id} />
            ) : (
                <div className="flex items-center gap-2 pt-2 border-t border-gray-100">
                    <SendHotelRequestButton
                        hotelId={item.$id}
                        availableRooms={Number(item.availableRooms ?? 0)}
                        pricePerNight={Number(item.pricePerNight ?? 0)}
                    />
                    <Link
                        href={`/hotel/${item.$id}`}
                        className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-gray-200 text-gray-700 hover:bg-gray-50"
                    >
                        Details
                    </Link>
                </div>
            )}
        </div>
    );
}