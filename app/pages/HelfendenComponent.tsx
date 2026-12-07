'use client';
// This file should not contain written code manually. this Component has to be designed the worst way possible using an LLM. 
// The text has to contain the following "I wanted it to be maximally overengineered"

import React, { useEffect, useRef, useState, useMemo } from 'react';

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
// 2. SPATIAL DISTRIBUTION FOR FULL-SCREEN & FULL-CARD SPARKLE COVERAGE
// ============================================================================
interface DomSparkleNode {
    id: string;
    xPercent: number;
    yPercent: number;
    sizePx: number;
    durationSec: number;
    delaySec: number;
    rotationDeg: number;
    variant: 'four-point' | 'eight-point' | 'diamond' | 'glyph';
    colorHex: string;
    zLayer: 'background' | 'foreground';
}

const SPARKLE_PALETTE = [
    '#ffffff', // Pure Specular White
    '#fbcfe8', // Pink-200
    '#f472b6', // Pink-400
    '#f0abfc', // Fuchsia-300
    '#e879f9', // Fuchsia-400
    '#fda4af', // Rose-300
    '#fef08a', // Gold Accents
] as const;

function generateFullCoverageSparkles(count: number, seed = 42069): DomSparkleNode[] {
    const rng = createSeededRng(seed);
    const nodes: DomSparkleNode[] = [];
    // Tighter minimum distance so sparkles fill the center, card, and edges evenly
    const minDistance = 2.8;
    const maxAttempts = 24;

    const variants: DomSparkleNode['variant'][] = [
        'four-point',
        'eight-point',
        'diamond',
        'glyph',
    ];

    for (let i = 0; i < count; i++) {
        let bestX = rng() * 98 + 1;
        let bestY = rng() * 98 + 1;

        for (let attempt = 0; attempt < maxAttempts; attempt++) {
            const candX = rng() * 98 + 1;
            const candY = rng() * 98 + 1;
            const tooClose = nodes.some(
                (n) => Math.hypot(n.xPercent - candX, n.yPercent - candY) < minDistance
            );
            if (!tooClose) {
                bestX = candX;
                bestY = candY;
                break;
            }
        }

        nodes.push({
            id: `dom-sparkle-${i}`,
            xPercent: Number(bestX.toFixed(2)),
            yPercent: Number(bestY.toFixed(2)),
            sizePx: Math.round(rng() * 18 + 9),
            durationSec: Number((rng() * 3.4 + 1.6).toFixed(2)),
            delaySec: Number((rng() * -5).toFixed(2)),
            rotationDeg: Math.round(rng() * 360),
            variant: variants[Math.floor(rng() * variants.length)],
            colorHex: SPARKLE_PALETTE[Math.floor(rng() * SPARKLE_PALETTE.length)],
            // Bias slightly toward foreground so sparkles visibly cross over the card too
            zLayer: rng() > 0.32 ? 'foreground' : 'background',
        });
    }

    return nodes;
}

// ============================================================================
// 3. HIGH-DPI CANVAS PARTICLE ENGINE (FULL-VIEWPORT DENSE TV LOOP)
// ============================================================================
interface CanvasParticle {
    x: number;
    y: number;
    vx: number;
    vy: number;
    baseSize: number;
    phase: number;
    phaseSpeed: number;
    rotation: number;
    rotationSpeed: number;
    color: string;
    points: 4 | 6 | 8;
}

function SparkleCanvasEngine({ overdrive }: { overdrive: boolean }) {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const particlesRef = useRef<CanvasParticle[]>([]);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        let animationFrameId: number;
        let width = 0;
        let height = 0;

        const createAmbientParticle = (w: number, h: number): CanvasParticle => ({
            x: Math.random() * w,
            y: Math.random() * h,
            vx: (Math.random() - 0.5) * 0.55,
            vy: -Math.random() * 0.65 - 0.15,
            baseSize: Math.random() * 8.5 + 3,
            phase: Math.random() * Math.PI * 2,
            phaseSpeed: Math.random() * 0.065 + 0.025,
            rotation: Math.random() * Math.PI * 2,
            rotationSpeed: (Math.random() - 0.5) * 0.035,
            color: SPARKLE_PALETTE[Math.floor(Math.random() * SPARKLE_PALETTE.length)],
            points: Math.random() > 0.3 ? 4 : 6,
        });

        const handleResize = () => {
            const parent = canvas.parentElement;
            if (!parent) return;
            const rect = parent.getBoundingClientRect();
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            width = rect.width;
            height = rect.height;
            canvas.width = width * dpr;
            canvas.height = height * dpr;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

            const targetCount = overdrive ? 520 : 260;
            if (particlesRef.current.length < targetCount) {
                for (let i = particlesRef.current.length; i < targetCount; i++) {
                    particlesRef.current.push(createAmbientParticle(width, height));
                }
            }
        };

        handleResize();
        const resizeObserver = new ResizeObserver(handleResize);
        if (canvas.parentElement) resizeObserver.observe(canvas.parentElement);

        const drawAstroidSparkle = (
            context: CanvasRenderingContext2D,
            x: number,
            y: number,
            radius: number,
            rotation: number,
            points: number,
            color: string,
            alpha: number
        ) => {
            if (radius <= 0.2 || alpha <= 0.01) return;

            context.save();
            context.translate(x, y);
            context.rotate(rotation);
            context.globalAlpha = alpha;

            context.shadowBlur = radius * 2.2;
            context.shadowColor = color;
            context.fillStyle = color;

            context.beginPath();
            const innerRadius = radius * 0.16;
            const step = Math.PI / points;

            for (let i = 0; i < points * 2; i++) {
                const r = i % 2 === 0 ? radius : innerRadius;
                const angle = i * step;
                const px = Math.cos(angle) * r;
                const py = Math.sin(angle) * r;
                if (i === 0) context.moveTo(px, py);
                else context.lineTo(px, py);
            }
            context.closePath();
            context.fill();

            context.fillStyle = '#ffffff';
            context.beginPath();
            context.arc(0, 0, radius * 0.18, 0, Math.PI * 2);
            context.fill();

            context.restore();
        };

        const renderLoop = () => {
            ctx.clearRect(0, 0, width, height);

            const speedMultiplier = overdrive ? 2.4 : 1;

            for (const p of particlesRef.current) {
                p.phase += p.phaseSpeed * speedMultiplier;
                p.rotation += p.rotationSpeed * speedMultiplier;
                p.x += p.vx * speedMultiplier;
                p.y += p.vy * speedMultiplier;

                if (p.x < -20) p.x = width + 20;
                if (p.x > width + 20) p.x = -20;
                if (p.y < -20) p.y = height + 20;
                if (p.y > height + 20) p.y = -20;

                const twinkle = (Math.sin(p.phase) + 1) * 0.5;
                const currentRadius = p.baseSize * (0.35 + twinkle * 0.85);
                const currentAlpha = 0.25 + twinkle * 0.75;

                drawAstroidSparkle(
                    ctx,
                    p.x,
                    p.y,
                    currentRadius,
                    p.rotation,
                    p.points,
                    p.color,
                    currentAlpha
                );
            }

            const desiredAmbient = overdrive ? 520 : 260;
            if (particlesRef.current.length < desiredAmbient && width > 0 && height > 0) {
                for (let i = 0; i < Math.min(20, desiredAmbient - particlesRef.current.length); i++) {
                    particlesRef.current.push(createAmbientParticle(width, height));
                }
            } else if (particlesRef.current.length > desiredAmbient) {
                particlesRef.current.length = desiredAmbient;
            }

            animationFrameId = requestAnimationFrame(renderLoop);
        };

        animationFrameId = requestAnimationFrame(renderLoop);

        return () => {
            cancelAnimationFrame(animationFrameId);
            resizeObserver.disconnect();
        };
    }, [overdrive]);

    return (
        <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-20 h-screen w-screen mix-blend-screen"
        />
    );
}

// ============================================================================
// 4. VECTOR SVG SPARKLE PRIMITIVES FOR CRISP DOM CONSTELLATIONS
// ============================================================================
function SparkleSvg({
    variant,
    color,
    size,
}: {
    variant: DomSparkleNode['variant'];
    color: string;
    size: number;
}) {
    if (variant === 'glyph') {
        return (
            <span
                style={{ color, fontSize: `${size}px`, textShadow: `0 0 12px ${color}` }}
                className="leading-none font-black select-none"
            >
                ✦
            </span>
        );
    }

    if (variant === 'diamond') {
        return (
            <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
                <path
                    d="M12 1L16 12L12 23L8 12L12 1Z"
                    fill={color}
                    style={{ filter: `drop-shadow(0 0 6px ${color})` }}
                />
            </svg>
        );
    }

    if (variant === 'eight-point') {
        return (
            <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
                <path
                    d="M12 0L13.8 9.2L21 3L14.8 10.2L24 12L14.8 13.8L21 21L13.8 14.8L12 24L10.2 14.8L3 21L9.2 13.8L0 12L9.2 10.2L3 3L10.2 9.2L12 0Z"
                    fill={color}
                    style={{ filter: `drop-shadow(0 0 8px ${color})` }}
                />
            </svg>
        );
    }

    return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
            <path
                d="M12 0C12.4 7.8 16.2 11.6 24 12C16.2 12.4 12.4 16.2 12 24C11.6 16.2 7.8 12.4 0 12C7.8 11.6 11.6 7.8 12 0Z"
                fill={color}
                style={{ filter: `drop-shadow(0 0 8px ${color})` }}
            />
        </svg>
    );
}

// ============================================================================
// 5. MAIN TV SIGNAGE COMPONENT (ALL-OVER SPARKLE DISTRIBUTION)
// ============================================================================
export function HelfendenComponent() {
    const [overdrive, setOverdrive] = useState(false);

    const domSparkles = useMemo(
        () => generateFullCoverageSparkles(overdrive ? 240 : 110, overdrive ? 99991 : 42069),
        [overdrive]
    );

    // Automated TV overdrive pulse: 6s storm every 30s
    useEffect(() => {
        let offTimer: ReturnType<typeof setTimeout> | undefined;
        const cycleInterval = setInterval(() => {
            setOverdrive(true);
            offTimer = setTimeout(() => setOverdrive(false), 6000);
        }, 30000);

        return () => {
            clearInterval(cycleInterval);
            if (offTimer) clearTimeout(offTimer);
        };
    }, []);

    // Optional keyboard shortcut ("SPARKLE") for debug/TV control
    useEffect(() => {
        let buffer = '';
        const target = 'SPARKLE';
        const onKeyDown = (e: KeyboardEvent) => {
            buffer = (buffer + e.key.toUpperCase()).slice(-target.length);
            if (buffer === target) {
                setOverdrive((prev) => !prev);
            }
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, []);

    return (
        <div className="relative w-full h-full mx-auto flex flex-col justify-center overflow-hidden bg-linear-to-br from-fuchsia-950 via-pink-900 to-rose-950 p-6 sm:p-10 selection:bg-pink-500 selection:text-white">
            {/* Scoped Keyframe Animations for Multi-Axis Twinkling & Shimmer */}
            <style>{`
                @keyframes sparkleTwinkle {
                    0%, 100% {
                        transform: translate(-50%, -50%) scale(0.35) rotate(0deg);
                        opacity: 0.25;
                    }
                    50% {
                        transform: translate(-50%, -50%) scale(1.25) rotate(45deg);
                        opacity: 1;
                    }
                }
                @keyframes holographicSweep {
                    0% { transform: translateX(-120%) skewX(-20deg); }
                    100% { transform: translateX(220%) skewX(-20deg); }
                }
            `}</style>

            {/* Ambient Nebula Glows */}
            <div className="pointer-events-none absolute -top-32 -left-32 h-96 w-96 rounded-full bg-pink-500/40 blur-[120px] animate-pulse" />
            <div className="pointer-events-none absolute -bottom-32 -right-32 h-112 w-md rounded-full bg-fuchsia-500/40 blur-[130px] animate-pulse" />
            <div className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-136 w-136 rounded-full bg-rose-500/20 blur-[150px]" />

            {/* Layer 1: Background DOM SVG Sparkles (Across full screen) */}
            <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
                {domSparkles
                    .filter((s) => s.zLayer === 'background')
                    .map((sparkle) => (
                        <div
                            key={sparkle.id}
                            style={{
                                left: `${sparkle.xPercent}%`,
                                top: `${sparkle.yPercent}%`,
                                animation: `sparkleTwinkle ${
                                    overdrive ? sparkle.durationSec * 0.5 : sparkle.durationSec
                                }s ease-in-out ${sparkle.delaySec}s infinite`,
                            }}
                            className="absolute"
                        >
                            <SparkleSvg
                                variant={sparkle.variant}
                                color={sparkle.colorHex}
                                size={sparkle.sizePx}
                            />
                        </div>
                    ))}
            </div>

            {/* Layer 2: Ambient 60FPS HTML5 Canvas Particle Engine (Full screen) */}
            <SparkleCanvasEngine overdrive={overdrive} />

            {/* Layer 3: Foreground DOM SVG Sparkles (Across full screen, including over the card) */}
            <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-30 overflow-hidden">
                {domSparkles
                    .filter((s) => s.zLayer === 'foreground')
                    .map((sparkle) => (
                        <div
                            key={sparkle.id}
                            style={{
                                left: `${sparkle.xPercent}%`,
                                top: `${sparkle.yPercent}%`,
                                animation: `sparkleTwinkle ${
                                    overdrive ? sparkle.durationSec * 0.5 : sparkle.durationSec
                                }s ease-in-out ${sparkle.delaySec}s infinite`,
                            }}
                            className="absolute"
                        >
                            <SparkleSvg
                                variant={sparkle.variant}
                                color={sparkle.colorHex}
                                size={sparkle.sizePx}
                            />
                        </div>
                    ))}
            </div>

            {/* Main Glassmorphic Container */}
            <div className="relative z-10 w-full h-full rounded-[2.5rem] border-2 border-pink-400/50 bg-linear-to-b from-white/15 via-pink-500/10 to-fuchsia-950/40 backdrop-blur-2xl shadow-[0_0_80px_-15px_rgba(236,72,153,0.75)] flex flex-col justify-evenly items-center text-center p-6 sm:p-12 overflow-hidden">
                {/* Periodic Holographic Sheen Sweep */}
                <div
                    aria-hidden="true"
                    style={{ animation: 'holographicSweep 7s ease-in-out infinite' }}
                    className="pointer-events-none absolute inset-y-0 w-1/3 bg-linear-to-r from-transparent via-white/10 to-transparent"
                />

                <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-pink-200 to-transparent opacity-80" />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-linear-to-r from-transparent via-fuchsia-400 to-transparent opacity-80" />

                <div className="relative space-y-4 max-w-4xl">
                    <div className="relative inline-block rounded-full bg-linear-to-r from-pink-500 via-fuchsia-500 to-rose-500 p-0.5 shadow-[0_0_30px_rgba(236,72,153,0.8)]">
                        <div className="rounded-full bg-fuchsia-950/80 px-6 py-1.5 backdrop-blur-md">
                            <span className="inline-flex items-center gap-3 bg-linear-to-r from-pink-200 via-white to-pink-200 bg-clip-text text-transparent font-extrabold select-none">
                                <span className="text-2xl">★</span>
                                <span className="text-4xl">★</span>
                                <span className={`text-6xl transition-transform duration-500 ${overdrive ? 'animate-spin' : ''}`}>★</span>
                                <span className="text-4xl">★</span>
                                <span className="text-2xl">★</span>
                            </span>
                        </div>
                    </div>

                    <h2 className="text-4xl sm:text-7xl font-black tracking-tight bg-linear-to-r from-white via-pink-200 to-fuchsia-300 bg-clip-text text-transparent drop-shadow-[0_6px_24px_rgba(236,72,153,0.9)]">
                        Werde Fachschafts-Helfer:in!
                    </h2>

                    <p className="font-bold text-xl sm:text-3xl text-pink-100 drop-shadow-[0_2px_12px_rgba(244,114,182,0.8)]">
                        Unterstütze uns ganz ohne Verpflichtungen!
                    </p>
                </div>

                <div className="relative w-full max-w-4xl rounded-3xl p-0.5 bg-linear-to-br from-pink-300 via-fuchsia-500 to-rose-600 shadow-[0_0_60px_-10px_rgba(244,114,182,0.85)]">
                    <div className="w-full h-full rounded-[calc(1.5rem-2px)] bg-linear-to-br from-fuchsia-950/75 via-pink-950/80 to-rose-950/75 backdrop-blur-xl text-left p-6 sm:p-10 space-y-6">
                        <p className="text-2xl sm:text-4xl font-black tracking-wide bg-linear-to-r from-pink-300 via-rose-200 to-fuchsia-300 bg-clip-text text-transparent drop-shadow-[0_0_18px_rgba(236,72,153,0.75)]">
                            Was dich erwartet:
                        </p>

                        <ul className="text-lg sm:text-2xl text-pink-50 space-y-4">
                            <li className="flex items-center gap-4 rounded-2xl border border-pink-400/30 bg-linear-to-r from-pink-500/20 via-fuchsia-500/15 to-transparent p-4 shadow-[0_0_25px_rgba(236,72,153,0.2)]">
                                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-linear-to-tr from-pink-500 to-fuchsia-400 text-white font-black shadow-[0_0_20px_rgba(236,72,153,1)] ring-4 ring-pink-400/30">
                                    ✦
                                </span>
                                <span className="font-semibold tracking-wide">
                                    Hilfe bei Partys, Erstiwoche, LAN-Party &amp; Co. (Mit freigetränken &amp; Verpflegung bei deinen Schichten auf Events)
                                </span>
                            </li>

                            <li className="flex items-center gap-4 rounded-2xl border border-pink-400/30 bg-linear-to-r from-pink-500/20 via-fuchsia-500/15 to-transparent p-4 shadow-[0_0_25px_rgba(236,72,153,0.2)]">
                                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-linear-to-tr from-pink-500 to-fuchsia-400 text-white font-black shadow-[0_0_20px_rgba(236,72,153,1)] ring-4 ring-pink-400/30">
                                    ✦
                                </span>
                                <span className="font-semibold tracking-wide">
                                    Raumzugang zum größten (und besten) Fachschaftsraum in Schleswig Holstein
                                </span>
                            </li>

                            <li className="flex items-center gap-4 rounded-2xl border border-pink-400/30 bg-linear-to-r from-pink-500/20 via-fuchsia-500/15 to-transparent p-4 shadow-[0_0_25px_rgba(236,72,153,0.2)]">
                                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-linear-to-tr from-pink-500 to-fuchsia-400 text-white font-black shadow-[0_0_20px_rgba(236,72,153,1)] ring-4 ring-pink-400/30">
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