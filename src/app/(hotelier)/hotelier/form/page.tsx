import { getHotelById, type HotelInput } from "@//app/actions/hotelActions";
import MapLngLatForm from "@//components/driver/MapLngLatForm";
import HotelForm from "@//components/hotel/HotelForm";
import { getSession } from "@//lib/auth";

type PageProps = {
    searchParams: Promise<{ id?: string }>;
};

export default async function HotelierFormPage({ searchParams }: PageProps) {
    const { id } = await searchParams;

    const session = await getSession();
    const hotelName = session?.name
    console.log("session :", session)
    let initialData: Partial<HotelInput> | null = null;
    let notFound = false;

    if (id) {
        const res = await getHotelById(id);
        if (!res.ok || !res.hotel) {
            notFound = true;
        } else {
            const h = res.hotel;
            initialData = {
                lng: Number(h.lat ?? 0),
                lat: Number(h.lat ?? 0),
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
                <div className="w-full mx-2 md:mx-6 grid grid-cols-1 md:grid-cols-9 gap-4">
                    <div className="h-fit sticky top-22 md:col-span-4">
                        <MapLngLatForm mapFor={"hotel"} />
                    </div>
                    <div className="md:col-span-5">
                        <HotelForm
                            hotelId={id}
                            initialData={initialData}
                            hotelName={hotelName ?? ""} />
                    </div>
                </div>
            )}
        </main>
    );
}