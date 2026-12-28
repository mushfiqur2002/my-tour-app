"use client";

import { useState } from "react";
import { uploadMedia, type UploadScope } from "@//app/actions/uploadMedia";

type Props = {
    scope?: UploadScope;
    label?: string;
    value: string;
    onChange: (url: string) => void;
    onUploaded?: (meta: { fileId: string; url: string }) => void;
    disabled?: boolean;
};

export default function ImageUploadField({
    scope,
    label = "Image",
    value,
    onChange,
    onUploaded,
    disabled = false,
}: Props) {
    const [isUploading, setIsUploading] = useState(false);
    const [errMsg, setErrMsg] = useState<string | null>(null);

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setErrMsg(null);
        setIsUploading(true);

        try {
            const fd = new FormData();
            fd.append("file", file);
            if (scope) fd.append("scope", scope);

            const res = await uploadMedia(fd);
            if (!res.ok) {
                setErrMsg(res.error);
                return;
            }

            onChange(res.url);
            onUploaded?.({ fileId: res.fileId, url: res.url });
        } finally {
            setIsUploading(false);
            e.target.value = "";
        }
    };

    return (
        <div className="space-y-2 text-sm">
            <span className="font-medium text-gray-700 block">{label}</span>

            <div className="flex flex-wrap items-center gap-3">
                <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/avif"
                    onChange={handleFileChange}
                    disabled={disabled || isUploading}
                    className="text-xs text-gray-600 file:mr-3 file:px-3 file:py-2 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-[#A1CB35] file:text-[#1A2E05] hover:file:bg-[#91b82e]"
                />
                {isUploading && (
                    <span className="text-xs text-gray-500">Uploading...</span>
                )}
            </div>

            <input
                value={value}
                onChange={(e) => onChange(e.target.value)}
                placeholder="Or paste an image URL (https://...)"
                className="w-full px-3 py-2 rounded-xl border border-gray-200"
            />

            {errMsg && <p className="text-xs text-red-600">{errMsg}</p>}

            {value && (
                <img
                    src={value}
                    alt={label}
                    className="w-full max-h-56 object-cover rounded-xl border border-gray-200"
                />
            )}
        </div>
    );
}