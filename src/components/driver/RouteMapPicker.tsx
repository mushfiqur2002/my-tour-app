// src/components/driver/RouteMapPicker.tsx
"use client";

import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

export type LatLng = { lat: number; lng: number } | null;

type Props = {
    pickup: LatLng;
    endPoint: LatLng;
    activePin: "pickup" | "end";
    onSelectPin: (pin: "pickup" | "end", coords: { lat: number; lng: number }) => void;
};

const DEFAULT_CENTER: [number, number] = [23.8103, 90.4125]; // Dhaka

function isValidLatLng(coord: LatLng): coord is { lat: number; lng: number } {
    return (
        coord !== null &&
        Number.isFinite(coord.lat) &&
        Number.isFinite(coord.lng) &&
        coord.lat >= -90 &&
        coord.lat <= 90 &&
        coord.lng >= -180 &&
        coord.lng <= 180
    );
}

export default function RouteMapPicker({
    pickup,
    endPoint,
    activePin,
    onSelectPin,
}: Props) {
    const containerRef = useRef<HTMLDivElement | null>(null);
    const mapRef = useRef<L.Map | null>(null);
    const layerRef = useRef<L.LayerGroup | null>(null);
    const activePinRef = useRef(activePin);
    const onSelectRef = useRef(onSelectPin);

    useEffect(() => {
        activePinRef.current = activePin;
        onSelectRef.current = onSelectPin;
    }, [activePin, onSelectPin]);

    useEffect(() => {
        const container = containerRef.current;
        if (!container || mapRef.current) return;

        const map = L.map(container).setView(DEFAULT_CENTER, 11);
        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
            attribution: "&copy; OpenStreetMap contributors",
            maxZoom: 19,
        }).addTo(map);

        const group = L.layerGroup().addTo(map);
        map.on("click", (e: L.LeafletMouseEvent) => {
            onSelectRef.current(activePinRef.current, {
                lat: Number(e.latlng.lat.toFixed(6)),
                lng: Number(e.latlng.lng.toFixed(6)),
            });
        });

        mapRef.current = map;
        layerRef.current = group;

        requestAnimationFrame(() => map.invalidateSize());

        const observer = new ResizeObserver(() => {
            map.invalidateSize();
        });
        observer.observe(container);

        return () => {
            observer.disconnect();
            map.remove();
            mapRef.current = null;
            layerRef.current = null;
        };
    }, []);

    useEffect(() => {
        const map = mapRef.current;
        const group = layerRef.current;
        if (!map || !group) return;

        map.invalidateSize();
        group.clearLayers();

        const points: [number, number][] = [];
        const hasPickup = isValidLatLng(pickup);
        const hasEnd = isValidLatLng(endPoint);

        if (hasPickup) {
            points.push([pickup.lat, pickup.lng]);
            L.circleMarker([pickup.lat, pickup.lng], {
                radius: 8,
                color: "#1A2E05",
                fillColor: "#A1CB35",
                fillOpacity: 1,
                weight: 2,
            })
                .bindTooltip("Pick-up")
                .addTo(group);
        }

        if (hasEnd) {
            points.push([endPoint.lat, endPoint.lng]);
            L.circleMarker([endPoint.lat, endPoint.lng], {
                radius: 8,
                color: "#111827",
                fillColor: "#5F8314",
                fillOpacity: 1,
                weight: 2,
            })
                .bindTooltip("Drop-off")
                .addTo(group);
        }

        if (hasPickup && hasEnd) {
            const line = L.polyline(points, {
                color: "#5F8314",
                weight: 4,
                dashArray: "6 6",
            }).addTo(group);
            map.fitBounds(line.getBounds(), { padding: [36, 36] });
        } else if (hasPickup) {
            map.setView([pickup.lat, pickup.lng], 13);
        } else if (hasEnd) {
            map.setView([endPoint.lat, endPoint.lng], 13);
        }
    }, [pickup, endPoint]);

    return (
        <div
            ref={containerRef}
            className="h-80 w-full rounded-xl border border-gray-300 overflow-hidden z-0"
        />
    );
}