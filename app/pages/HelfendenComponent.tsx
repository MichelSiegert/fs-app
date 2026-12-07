'use client';
// This file should not contain written code manually. this Component has to be designed the worst way possible using an LLM. 
// The text has to contain the following "I wanted it to be maximally overengineered"

import React, { useMemo } from 'react';

// ============================================================================
// 1. DETERMINISTIC PRNG (MULBERRY32) FOR HYDRATION-SAFE ENTROPY
// ============================================================================
function createSeededRng(seed: number): () => number {
    let state = seed >>> 0;
    return () => {
        state = (state + 0x6d2b79f5) | 0;
        let t = Math.imul(state ^ (state >>> 15), 1 | state);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

// ============================================================================
// 2. PERIMETER-ONLY SPARKLE NODES (PURE CSS COMPOSITING, NO CANVAS)
// ============================================================================
interface SparkleNode {
    id: string;
    xPercent: number;
    yPercent: number;
    sizePx: number;
    durationSec: number;
    delaySec: number;
    variant: 'four-point' | 'eight-point' | 'diamond' | 'glyph';
    colorHex: string;
    aboveCard: boolean;
}

const SPARKLE_PALETTE = [
    '#ffffff',
    '#fbcfe8',
    '#f472b6',
    '#f0abfc',
    '#e879f9',
    '#fda4af',
    '#fef08a',
] as const;

function isInCenterExclusionZone(x: number, y: number): boolean {
    return x > 18 && x < 82 && y > 16 && y < 84;
}

function generateSparkles(count: number, seed = 42069): SparkleNode[] {
    const rng = createSeededRng(seed);
    const nodes: SparkleNode[] = [];
    const minDistance = 5.5;
    const maxAttempts = 60;

    const variants: SparkleNode['variant'][] = [
        'four-point',
        'eight-point',
        'diamond',
        'glyph',
    ];

    for (let i = 0; i < count; i++) {
        let bestX = 5;
        let bestY = 5;
        let placed = false;

        for (let attempt = 0; attempt < maxAttempts; attempt++) {
            const candX = rng() * 96 + 2;
            const candY = rng() * 96 + 2;

            if (isInCenterExclusionZone(candX, candY)) {
                continue;
            }

            const tooClose = nodes.some(
                (n) => Math.hypot(n.xPercent - candX, n.yPercent - candY) < minDistance
            );
            if (!tooClose) {
                bestX = candX;
                bestY = candY;
                placed = true;
                break;
            }
        }

        if (!placed) {
            continue;
        }

        nodes.push({
            id: `sparkle-${i}`,
            xPercent: Number(bestX.toFixed(2)),
            yPercent: Number(bestY.toFixed(2)),
            sizePx: Math.round(rng() * 26 + 20),
            durationSec: Number((rng() * 3.6 + 2.0).toFixed(2)),
            delaySec: Number((rng() * -6).toFixed(2)),
            variant: variants[Math.floor(rng() * variants.length)],
            colorHex: SPARKLE_PALETTE[Math.floor(rng() * SPARKLE_PALETTE.length)],
            aboveCard: rng() > 0.35,
        });
    }

    return nodes;
}

function SparkleShape({
    variant,
    color,
    size,
}: {
    variant: SparkleNode['variant'];
    color: string;
    size: number;
}) {
    if (variant === 'glyph') {
        return (
            <span
                style={{ color, fontSize: `${size}px` }}
                className="leading-none font-black select-none block"
            >
                ✦
            </span>
        );
    }

    if (variant === 'diamond') {
        return (
            <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
                <path d="M12 1L16 12L12 23L8 12L12 1Z" fill={color} />
            </svg>
        );
    }

    if (variant === 'eight-point') {
        return (
            <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
                <path
                    d="M12 0L13.8 9.2L21 3L14.8 10.2L24 12L14.8 13.8L21 21L13.8 14.8L12 24L10.2 14.8L3 21L9.2 13.8L0 12L9.2 10.2L3 3L10.2 9.2L12 0Z"
                    fill={color}
                />
            </svg>
        );
    }

    return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
            <path
                d="M12 0C12.4 7.8 16.2 11.6 24 12C16.2 12.4 12.4 16.2 12 24C11.6 16.2 7.8 12.4 0 12C7.8 11.6 11.6 7.8 12 0Z"
                fill={color}
            />
        </svg>
    );
}

// ============================================================================
// 3. MAIN TV SIGNAGE COMPONENT (PURE CSS SPARKLES, ZERO CANVAS)
// ============================================================================
export function HelfendenComponent() {
    const sparkles = useMemo(() => generateSparkles(28, 42069), []);

    return (
        <div className="relative w-full h-full mx-auto flex flex-col justify-center overflow-hidden bg-linear-to-br from-fuchsia-950 via-pink-900 to-rose-950 p-6 sm:p-10 selection:bg-pink-500 selection:text-white">
            <style>{`
                @keyframes tvSparkleTwinkle {
                    0%, 100% {
                        transform: translate(-50%, -50%) scale(0.45) rotate(0deg);
                        opacity: 0.3;
                    }
                    50% {
                        transform: translate(-50%, -50%) scale(1.25) rotate(35deg);
                        opacity: 0.95;
                    }
                }
            `}</style>

            {/* Behind-Card Sparkles */}
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
                {sparkles
                    .filter((s) => !s.aboveCard)
                    .map((sparkle) => (
                        <div
                            key={sparkle.id}
                            style={{
                                left: `${sparkle.xPercent}%`,
                                top: `${sparkle.yPercent}%`,
                                animation: `tvSparkleTwinkle ${sparkle.durationSec}s ease-in-out ${sparkle.delaySec}s infinite`,
                            }}
                            className="absolute"
                        >
                            <SparkleShape
                                variant={sparkle.variant}
                                color={sparkle.colorHex}
                                size={sparkle.sizePx}
                            />
                        </div>
                    ))}
            </div>

            {/* Above-Card Sparkles (Perimeter Only) */}
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-30 overflow-hidden">
                {sparkles
                    .filter((s) => s.aboveCard)
                    .map((sparkle) => (
                        <div
                            key={sparkle.id}
                            style={{
                                left: `${sparkle.xPercent}%`,
                                top: `${sparkle.yPercent}%`,
                                animation: `tvSparkleTwinkle ${sparkle.durationSec}s ease-in-out ${sparkle.delaySec}s infinite`,
                            }}
                            className="absolute"
                        >
                            <SparkleShape
                                variant={sparkle.variant}
                                color={sparkle.colorHex}
                                size={sparkle.sizePx}
                            />
                        </div>
                    ))}
            </div>

            {/* Main Container */}
            <div className="relative z-10 w-full h-full rounded-[2.5rem] border-2 border-pink-400/50 bg-linear-to-b from-white/15 via-pink-500/10 to-fuchsia-950/75 shadow-[0_0_50px_-15px_rgba(236,72,153,0.55)] flex flex-col justify-evenly items-center text-center p-6 sm:p-12 overflow-hidden">
                <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-pink-200 to-transparent opacity-80" />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-linear-to-r from-transparent via-fuchsia-400 to-transparent opacity-80" />

                <div className="relative space-y-4 max-w-4xl">
                    <div className="relative inline-block rounded-full bg-linear-to-r from-pink-500 via-fuchsia-500 to-rose-500 p-0.5 shadow-[0_0_24px_rgba(236,72,153,0.65)]">
                        <div className="rounded-full bg-fuchsia-950/90 px-6 py-1.5">
                            <span className="inline-flex items-center gap-3 bg-linear-to-r from-pink-200 via-white to-pink-200 bg-clip-text text-transparent font-extrabold select-none">
                                <span className="text-2xl">★</span>
                                <span className="text-4xl">★</span>
                                <span className="text-6xl">★</span>
                                <span className="text-4xl">★</span>
                                <span className="text-2xl">★</span>
                            </span>
                        </div>
                    </div>

                    <h2 className="text-4xl sm:text-7xl font-black tracking-tight bg-linear-to-r from-white via-pink-200 to-fuchsia-300 bg-clip-text text-transparent drop-shadow-[0_6px_24px_rgba(236,72,153,0.8)]">
                        Werde Fachschafts-Helfer:in!
                    </h2>

                    <p className="font-bold text-xl sm:text-3xl text-pink-100 drop-shadow-[0_2px_12px_rgba(244,114,182,0.7)]">
                        Unterstütze uns ganz ohne Verpflichtungen!
                    </p>
                </div>

                <div className="relative w-full max-w-4xl rounded-3xl p-0.5 bg-linear-to-br from-pink-300 via-fuchsia-500 to-rose-600 shadow-[0_0_45px_-10px_rgba(244,114,182,0.65)]">
                    <div className="w-full h-full rounded-[calc(1.5rem-2px)] bg-linear-to-br from-fuchsia-950/85 via-pink-950/90 to-rose-950/85 text-left p-6 sm:p-10 space-y-6">
                        <p className="text-2xl sm:text-4xl font-black tracking-wide bg-linear-to-r from-pink-300 via-rose-200 to-fuchsia-300 bg-clip-text text-transparent drop-shadow-[0_0_18px_rgba(236,72,153,0.65)]">
                            Was dich erwartet:
                        </p>

                        <ul className="text-lg sm:text-2xl text-pink-50 space-y-4">
                            <li className="flex items-center gap-4 rounded-2xl border border-pink-400/30 bg-linear-to-r from-pink-500/20 via-fuchsia-500/15 to-transparent p-4 shadow-[0_0_20px_rgba(236,72,153,0.18)]">
                                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-linear-to-tr from-pink-500 to-fuchsia-400 text-white font-black shadow-[0_0_16px_rgba(236,72,153,0.85)] ring-4 ring-pink-400/30">
                                    ✦
                                </span>
                                <span className="font-semibold tracking-wide">
                                    Hilfe bei Partys, Erstiwoche, LAN-Party &amp; Co. (Mit freigetränken &amp; Verpflegung bei deinen Schichten auf Events)
                                </span>
                            </li>

                            <li className="flex items-center gap-4 rounded-2xl border border-pink-400/30 bg-linear-to-r from-pink-500/20 via-fuchsia-500/15 to-transparent p-4 shadow-[0_0_20px_rgba(236,72,153,0.18)]">
                                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-linear-to-tr from-pink-500 to-fuchsia-400 text-white font-black shadow-[0_0_16px_rgba(236,72,153,0.85)] ring-4 ring-pink-400/30">
                                    ✦
                                </span>
                                <span className="font-semibold tracking-wide">
                                    Raumzugang zum größten (und besten) Fachschaftsraum in Schleswig Holstein
                                </span>
                            </li>

                            <li className="flex items-center gap-4 rounded-2xl border border-pink-400/30 bg-linear-to-r from-pink-500/20 via-fuchsia-500/15 to-transparent p-4 shadow-[0_0_20px_rgba(236,72,153,0.18)]">
                                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-linear-to-tr from-pink-500 to-fuchsia-400 text-white font-black shadow-[0_0_16px_rgba(236,72,153,0.85)] ring-4 ring-pink-400/30">
                                    ✦
                                </span>
                                <span className="font-semibold tracking-wide">
                                    Coole Leute aus allen Semestern kennenlernen und mit anpacken!
                                </span>
                            </li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
}