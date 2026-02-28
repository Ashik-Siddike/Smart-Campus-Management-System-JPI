"use client";

import { cn } from "@/lib/utils";
import { useRef, useEffect, useCallback } from "react";

const DEFAULT_MARKERS = [
    { lat: 23.17, lng: 89.21, label: "Jashore" },
    { lat: 23.81, lng: 90.41, label: "Dhaka" },
    { lat: 22.36, lng: 91.78, label: "Chittagong" },
    { lat: 24.75, lng: 89.25, label: "Rajshahi" },
    { lat: 22.85, lng: 89.54, label: "Khulna" },
    { lat: 25.74, lng: 89.25, label: "Rangpur" },
    { lat: 24.90, lng: 91.87, label: "Sylhet" },
    { lat: 22.70, lng: 90.37, label: "Barishal" },
];

const DEFAULT_CONNECTIONS = [
    { from: [23.17, 89.21], to: [23.81, 90.41] },
    { from: [23.17, 89.21], to: [22.85, 89.54] },
    { from: [23.81, 90.41], to: [22.36, 91.78] },
    { from: [23.81, 90.41], to: [24.75, 89.25] },
    { from: [23.81, 90.41], to: [24.90, 91.87] },
    { from: [23.81, 90.41], to: [25.74, 89.25] },
    { from: [23.81, 90.41], to: [22.70, 90.37] },
    { from: [23.17, 89.21], to: [22.36, 91.78] },
    { from: [24.75, 89.25], to: [25.74, 89.25] },
];

function latLngToXYZ(lat, lng, radius) {
    const phi = ((90 - lat) * Math.PI) / 180;
    const theta = ((lng + 180) * Math.PI) / 180;
    return [
        -(radius * Math.sin(phi) * Math.cos(theta)),
        radius * Math.cos(phi),
        radius * Math.sin(phi) * Math.sin(theta),
    ];
}

function rotateY(x, y, z, angle) {
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    return [x * cos + z * sin, y, -x * sin + z * cos];
}

function rotateX(x, y, z, angle) {
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    return [x, y * cos - z * sin, y * sin + z * cos];
}

function project(x, y, z, cx, cy, fov) {
    const scale = fov / (fov + z);
    return [x * scale + cx, y * scale + cy, z];
}

export function InteractiveGlobe({
    className,
    size = 600,
    dotColor = "rgba(100, 180, 255, ALPHA)",
    arcColor = "rgba(100, 180, 255, 0.5)",
    markerColor = "rgba(100, 220, 255, 1)",
    autoRotateSpeed = 0.002,
    connections = DEFAULT_CONNECTIONS,
    markers = DEFAULT_MARKERS,
}) {
    const canvasRef = useRef(null);
    const rotYRef = useRef(0.4);
    const rotXRef = useRef(0.3);
    const dragRef = useRef({ active: false, startX: 0, startY: 0, startRotY: 0, startRotX: 0 });
    const animRef = useRef(0);
    const timeRef = useRef(0);
    const dotsRef = useRef([]);

    useEffect(() => {
        const dots = [];
        const numDots = 1200;
        const goldenRatio = (1 + Math.sqrt(5)) / 2;
        for (let i = 0; i < numDots; i++) {
            const theta = (2 * Math.PI * i) / goldenRatio;
            const phi = Math.acos(1 - (2 * (i + 0.5)) / numDots);
            const x = Math.cos(theta) * Math.sin(phi);
            const y = Math.cos(phi);
            const z = Math.sin(theta) * Math.sin(phi);
            dots.push([x, y, z]);
        }
        dotsRef.current = dots;
    }, []);

    const draw = useCallback(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        const dpr = window.devicePixelRatio || 1;
        const w = canvas.clientWidth;
        const h = canvas.clientHeight;
        canvas.width = w * dpr;
        canvas.height = h * dpr;
        ctx.scale(dpr, dpr);

        const cx = w / 2;
        const cy = h / 2;
        const radius = Math.min(w, h) * 0.44;
        const fov = 600;

        if (!dragRef.current.active) {
            rotYRef.current += autoRotateSpeed;
        }

        timeRef.current += 0.015;
        const time = timeRef.current;

        ctx.clearRect(0, 0, w, h);

        // Outer glow
        const glowGrad = ctx.createRadialGradient(cx, cy, radius * 0.8, cx, cy, radius * 1.5);
        glowGrad.addColorStop(0, "rgba(60, 140, 255, 0.03)");
        glowGrad.addColorStop(1, "rgba(60, 140, 255, 0)");
        ctx.fillStyle = glowGrad;
        ctx.fillRect(0, 0, w, h);

        // Globe outline
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(100, 180, 255, 0.06)";
        ctx.lineWidth = 1;
        ctx.stroke();

        const ry = rotYRef.current;
        const rx = rotXRef.current;

        // Draw dots
        const dots = dotsRef.current;
        for (let i = 0; i < dots.length; i++) {
            let [x, y, z] = dots[i];
            x *= radius;
            y *= radius;
            z *= radius;

            [x, y, z] = rotateX(x, y, z, rx);
            [x, y, z] = rotateY(x, y, z, ry);

            if (z > 0) continue;

            const [sx, sy] = project(x, y, z, cx, cy, fov);
            const depthAlpha = Math.max(0.1, 1 - (z + radius) / (2 * radius));
            const dotSize = 1 + depthAlpha * 0.8;

            ctx.beginPath();
            ctx.arc(sx, sy, dotSize, 0, Math.PI * 2);
            ctx.fillStyle = dotColor.replace("ALPHA", depthAlpha.toFixed(2));
            ctx.fill();
        }




        animRef.current = requestAnimationFrame(draw);
    }, [dotColor, arcColor, markerColor, autoRotateSpeed, connections, markers]);

    useEffect(() => {
        animRef.current = requestAnimationFrame(draw);
        return () => cancelAnimationFrame(animRef.current);
    }, [draw]);

    const onPointerDown = useCallback((e) => {
        dragRef.current = {
            active: true,
            startX: e.clientX,
            startY: e.clientY,
            startRotY: rotYRef.current,
            startRotX: rotXRef.current,
        };
        e.target.setPointerCapture(e.pointerId);
    }, []);

    const onPointerMove = useCallback((e) => {
        if (!dragRef.current.active) return;
        const dx = e.clientX - dragRef.current.startX;
        const dy = e.clientY - dragRef.current.startY;
        rotYRef.current = dragRef.current.startRotY + dx * 0.005;
        rotXRef.current = Math.max(-1, Math.min(1, dragRef.current.startRotX + dy * 0.005));
    }, []);

    const onPointerUp = useCallback(() => {
        dragRef.current.active = false;
    }, []);

    return (
        <canvas
            ref={canvasRef}
            className={cn("w-full h-full cursor-grab active:cursor-grabbing", className)}
            style={{ width: size, height: size }}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
        />
    );
}

export default InteractiveGlobe;
