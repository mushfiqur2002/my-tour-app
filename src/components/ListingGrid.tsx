import Link from "next/link";
import { ArrowUpRight, Compass, MapPin } from "lucide-react";

export type UnifiedListing = {
    id: string;
    type: "vehicle" | "agency" | "hotel";
    title: string;
    subtitle: string;
    priceLabel: string;
    imageUrl?: string;
    badge?: string;
    href: string;
};

const TYPE_STYLE: Record<UnifiedListing["type"], string> = {
    vehicle: "bg-lime-50 text-[#3F6212] border-lime-200",
    agency: "bg-amber-50 text-amber-800 border-amber-200",
    hotel: "bg-blue-50 text-blue-700 border-blue-200",
};

export default function ListingGrid({ items }: { items: UnifiedListing[] }) {
    if (items.length === 0) {
        return (
            <div className="p-8 text-center rounded-2xl border border-dashed border-gray-300 bg-white text-sm text-gray-500">
                No listings available right now.
            </div>
        );
    }

    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {items.map((item) => (
                <article
                    key={`${item.type}-${item.id}`}
                    className="group bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm hover:shadow-lg hover:border-[#A1CB35]/60 transition-all flex flex-col justify-between"
                >
                    <div>
                        <div className="relative h-44 bg-gray-100">
                            {item.imageUrl ? (
                                <img
                                    src={item.imageUrl}
                                    alt={item.title}
                                    className="w-full h-full object-cover"
                                />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center text-gray-400">
                                    <Compass size={30} />
                                </div>
                            )}
                            <span
                                className={`absolute top-3 left-3 px-2.5 py-1 rounded-full text-[11px] font-semibold border capitalize ${TYPE_STYLE[item.type]}`}
                            >
                                {item.badge ?? item.type}
                            </span>
                        </div>

                        <div className="p-4 space-y-1.5">
                            <h3 className="font-bold text-base text-gray-900 line-clamp-1">
                                {item.title}
                            </h3>
                            <p className="inline-flex items-center gap-1 text-xs text-gray-500 line-clamp-1">
                                <MapPin size={13} className="text-[#5F8314] shrink-0" />
                                {item.subtitle}
                            </p>
                        </div>
                    </div>

                    <div className="px-4 py-3 border-t border-gray-100 bg-gray-50/70 flex items-center justify-between gap-2">
                        <span className="text-sm font-bold text-[#1A2E05]">
                            {item.priceLabel}
                        </span>
                        <Link
                            href={item.href}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#A1CB35] text-[#1A2E05] text-xs font-semibold hover:bg-[#91b82e]"
                        >
                            View
                            <ArrowUpRight size={13} />
                        </Link>
                    </div>
                </article>
            ))}
        </div>
    );
}