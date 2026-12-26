import { getHotelById, type HotelInput } from "@//app/actions/hotelActions";
import HotelForm from "@//components/hotel/HotelForm";

type PageProps = {
    searchParams: Promise<{ id?: string }>;
};

export default async function HotelierFormPage({ searchParams }: PageProps) {
    const { id } = await searchParams;

    let initialData: Partial<HotelInput> | null = null;
    let notFound = false;

    if (id) {
        const res = await getHotelById(id);
        if (!res.ok || !res.hotel) {
            notFound = true;
        } else {
            const h = res.hotel;
            initialData = {
                hotelName: String(h.hotelName ?? ""),
                roomTitle: String(h.roomTitle ?? ""),
                roomType: String(h.roomType ?? "deluxe"),
                location: String(h.location ?? ""),
                address: String(h.address ?? ""),
                pricePerNight: Number(h.pricePerNight ?? 0),
                maxGuests: Number(h.maxGuests ?? 2),
                bedrooms: Number(h.bedrooms ?? 1),
                beds: Number(h.beds ?? 1),
                washrooms: Number(h.washrooms ?? 1),
                totalRooms: Number(h.totalRooms ?? 1),
                availableRooms: Number(h.availableRooms ?? 1),
                checkInTime: String(h.checkInTime ?? "14:00"),
                checkOutTime: String(h.checkOutTime ?? "12:00"),
                phone: String(h.phone ?? ""),
                hasAC: Boolean(h.hasAC),
                hasWifi: Boolean(h.hasWifi),
                includesBreakfast: Boolean(h.includesBreakfast),
                hasParking: Boolean(h.hasParking),
                hasPool: Boolean(h.hasPool),
                description: String(h.description ?? ""),
                imageUrl: String(h.imageUrl ?? ""),
            };
        }
    }

    return (
        <main className="min-h-screen bg-gray-50/60 px-4 py-8">
            {notFound ? (
                <div className="max-w-xl mx-auto p-6 rounded-2xl bg-red-50 border border-red-200 text-sm text-red-700">
                    Hotel listing not found.
                </div>
            ) : (
                <HotelForm hotelId={id} initialData={initialData} />
            )}
        </main>
    );
}