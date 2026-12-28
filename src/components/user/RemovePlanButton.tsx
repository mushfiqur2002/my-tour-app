"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { removeTripPlan } from "@//app/actions/planActions";

export default function RemovePlanButton({ planId }: { planId: string }) {
    const router = useRouter();
    const [isPending, startTransition] = useTransition();
    const [error, setError] = useState<string | null>(null);

    const handleRemove = () => {
        setError(null);
        startTransition(async () => {
            const res = await removeTripPlan(planId);
            if (!res.ok) {
                setError(res.error);
                return;
            }
            router.refresh();
        });
    };

    return (
        <div className="flex flex-col items-end gap-1">
            <button
                type="button"
                disabled={isPending}
                onClick={handleRemove}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-red-200 text-red-600 hover:bg-red-50 disabled:opacity-50 cursor-pointer"
            >
                {isPending ? "Removing..." : "Remove"}
            </button>
            {error && <span className="text-[11px] text-red-600">{error}</span>}
        </div>
    );
}