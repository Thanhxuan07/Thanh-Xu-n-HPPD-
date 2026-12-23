import React, { useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    ChevronLeft,
    ChevronRight,
    Gift,
    RotateCcw,
    SlidersHorizontal,
    Sparkles,
    Star,
    X,
    ZoomIn,
    ZoomOut,
} from 'lucide-react';
import type { GiftBoxItem, TreeConfig, TreeDecorations } from '../types/gift';
import { SnowCanvas } from './SnowCanvas';

interface ChristmasTreeStageProps {
    tree: TreeConfig;
    onNext?: () => void;
    onPrev?: () => void;
    previewMode?: boolean;
}

const DECOR_LABELS: Array<{ key: keyof TreeDecorations; label: string }> = [
    { key: 'snow', label: 'Tuyết rơi' },
    { key: 'lights', label: 'Đèn LED' },
    { key: 'star', label: 'Ngôi sao' },
    { key: 'ornaments', label: 'Quả châu' },
    { key: 'glow', label: 'Ánh sáng vàng' },
    { key: 'sparkles', label: 'Hạt lấp lánh' },
    { key: 'gifts', label: 'Hộp quà' },
];

export const ChristmasTreeStage: React.FC<ChristmasTreeStageProps> = ({
    tree,
    onNext,
    onPrev,
    previewMode = false,
}) => {
    const [localDecor, setLocalDecor] = useState<TreeDecorations>(tree.decorations);
    const [zoom, setZoom] = useState(1);
    const [tilt, setTilt] = useState({ x: 0, y: 0 });
    const [showDecorPanel, setShowDecorPanel] = useState(false);
    const [openedGift, setOpenedGift] = useState<GiftBoxItem | null>(null);
    const [openedIds, setOpenedIds] = useState<Set<string>>(new Set());
    const stageRef = useRef<HTMLDivElement | null>(null);

    const decor = previewMode ? tree.decorations : localDecor;

    const ledPoints = useMemo(
        () => [
            { left: '49%', top: '12%', d: '0.1s' },
            { left: '43%', top: '24%', d: '0.6s' },
            { left: '57%', top: '26%', d: '1.1s' },
            { left: '36%', top: '38%', d: '0.3s' },
            { left: '64%', top: '40%', d: '1.5s' },
            { left: '29%', top: '54%', d: '0.9s' },
            { left: '70%', top: '55%', d: '0.4s' },
            { left: '24%', top: '70%', d: '1.2s' },
            { left: '75%', top: '71%', d: '0.7s' },
            { left: '45%', top: '46%', d: '1.7s' },
            { left: '56%', top: '61%', d: '0.5s' },
        ],
        []
    );

    const ornaments = useMemo(
        () => [
            { left: '14%', top: '22%', size: 18, color: '#9c1f35' },
            { left: '84%', top: '19%', size: 22, color: '#d4ae5e' },
            { left: '10%', top: '58%', size: 16, color: '#d4ae5e' },
            { left: '88%', top: '54%', size: 19, color: '#8f1d32' },
        ],
        []
    );

    const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
        if (!stageRef.current) return;
        const rect = stageRef.current.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / rect.width - 0.5;
        const ny = (e.clientY - rect.top) / rect.height - 0.5;
        setTilt({ x: -ny * 7, y: nx * 9 });
    };

    const handlePointerLeave = () => setTilt({ x: 0, y: 0 });

    const handleOpenGift = (box: GiftBoxItem) => {
        setOpenedGift(box);
        setOpenedIds((prev) => new Set(prev).add(box.id));
    };

    const toggleDecor = (key: keyof TreeDecorations) => {
        setLocalDecor((prev) => ({ ...prev, [key]: !prev[key] }));
    };

    return (
        <section
            className={`relative flex w-full flex-col items-center justify-center overflow-hidden ${previewMode ? 'py-3 px-2' : 'min-h-[100dvh] px-4 py-20 sm:px-6'
                }`}
        >
            {!previewMode && (
                <div className="pointer-events-none absolute inset-0 z-0 opacity-75">
                    <SnowCanvas enabled={decor.snow} sparkles={decor.sparkles} density={0.75} />
                </div>
            )}

            {!previewMode && (
                <motion.div
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.75 }}
                    className="relative z-10 mb-5 max-w-2xl text-center"
                >
                    <div className="mb-2 inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.26em] text-champagne-300/90">
                        <Star className="h-3.5 w-3.5 fill-champagne-300 text-champagne-200" />
                        <span>Christmas Tree</span>
                    </div>
                    <h2 className="gold-shimmer font-serif text-3xl font-semibold tracking-[0.06em] sm:text-5xl">
                        {tree.title}
                    </h2>
                    <p className="mt-2 text-xs text-snow-200/70 sm:text-sm">
                        Di chuyển nhẹ hoặc phóng to để ngắm cây thông • Chạm vào từng hộp quà bên dưới để mở lời chúc bất ngờ.
                    </p>
                </motion.div>
            )}

            <div className="relative z-10 mx-auto w-full max-w-[540px]">
                <div
                    ref={stageRef}
                    onPointerMove={handlePointerMove}
                    onPointerLeave={handlePointerLeave}
                    style={{ perspective: '1100px' }}
                    className={`relative mx-auto flex w-full items-center justify-center overflow-hidden rounded-[2rem] border border-champagne-300/25 bg-pine-950/60 shadow-2xl ${previewMode ? 'h-[360px]' : 'h-[440px] sm:h-[520px]'
                        }`}
                >
                    {decor.glow && (
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0"
                            style={{
                                background: `radial-gradient(circle at 50% 48%, rgba(255, 200, 106, ${Math.min(
                                    0.55,
                                    tree.glowIntensity * 0.42
                                )}) 0%, rgba(143, 29, 50, 0.14) 50%, transparent 78%)`,
                            }}
                        />
                    )}

                    <div className="pointer-events-none absolute inset-0 z-0 opacity-60">
                        <SnowCanvas enabled={decor.snow} sparkles={false} density={0.55} />
                    </div>

                    {decor.ornaments &&
                        ornaments.map((o, idx) => (
                            <motion.div
                                key={idx}
                                aria-hidden="true"
                                animate={{ y: [0, -6, 0] }}
                                transition={{ duration: 3.4 + idx * 0.5, repeat: Infinity, ease: 'easeInOut' }}
                                style={{ left: o.left, top: o.top }}
                                className="pointer-events-none absolute z-10 hidden sm:flex flex-col items-center"
                            >
                                <div className="h-5 w-px bg-champagne-300/45" />
                                <div
                                    style={{
                                        width: o.size,
                                        height: o.size,
                                        background: `radial-gradient(circle at 32% 30%, #fff4cf, ${o.color} 55%, #1c0b0e 100%)`,
                                    }}
                                    className="rounded-full border border-champagne-200/40 shadow-gold"
                                />
                            </motion.div>
                        ))}

                    <motion.div
                        animate={{
                            rotateX: tilt.x,
                            rotateY: tilt.y,
                            scale: zoom,
                        }}
                        transition={{ type: 'spring', stiffness: 120, damping: 20 }}
                        style={{ transformStyle: 'preserve-3d' }}
                        className="relative z-10 flex h-full w-full items-center justify-center p-4"
                    >
                        {tree.imageUrl ? (
                            <div
                                className="relative flex h-full w-full items-center justify-center"
                                style={{
                                    transform: `translate(${tree.offsetX}%, ${tree.offsetY}%) scale(${tree.scale})`,
                                }}
                            >
                                <img
                                    src={tree.imageUrl}
                                    alt="Christmas Tree"
                                    draggable={false}
                                    className="max-h-full max-w-full rounded-2xl object-contain transition-all duration-300"
                                    style={{
                                        filter: decor.glow
                                            ? `drop-shadow(0 0 ${Math.round(
                                                26 * tree.glowIntensity
                                            )}px rgba(255, 202, 110, 0.42))`
                                            : undefined,
                                    }}
                                />

                                {decor.star && (
                                    <motion.div
                                        aria-hidden="true"
                                        animate={{ scale: [0.95, 1.15, 0.95], opacity: [0.65, 1, 0.65] }}
                                        transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
                                        className="pointer-events-none absolute left-1/2 top-[3%] -translate-x-1/2"
                                    >
                                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-champagne-200/25 shadow-[0_0_26px_8px_rgba(255,220,130,0.65)]">
                                            <Star className="h-4 w-4 fill-champagne-100 text-champagne-100" />
                                        </div>
                                    </motion.div>
                                )}

                                {decor.lights &&
                                    ledPoints.map((pt, idx) => (
                                        <span
                                            key={idx}
                                            aria-hidden="true"
                                            className="twinkle-dot pointer-events-none absolute h-2 w-2 rounded-full bg-champagne-100"
                                            style={
                                                {
                                                    left: pt.left,
                                                    top: pt.top,
                                                    boxShadow: '0 0 12px 4px rgba(255, 210, 115, 0.85)',
                                                    '--twinkle-dur': `${2.1 + (idx % 4) * 0.45}s`,
                                                    '--twinkle-delay': pt.d,
                                                } as React.CSSProperties
                                            }
                                        />
                                    ))}
                            </div>
                        ) : (
                            <div className="flex flex-col items-center gap-3 p-6 text-center text-snow-200/70">
                                <Sparkles className="h-9 w-9 text-champagne-300/70" />
                                <p className="text-sm">
                                    Chưa có ảnh cây thông. Vào <strong>Trang quản trị → Cây thông Noel</strong> để tải ảnh PNG/JPG.
                                </p>
                            </div>
                        )}
                    </motion.div>

                    <div className="pointer-events-none absolute inset-0 z-20 opacity-85">
                        <SnowCanvas enabled={decor.snow} sparkles={decor.sparkles} density={0.65} />
                    </div>

                    {!previewMode && tree.imageUrl && (
                        <div className="absolute bottom-3 left-1/2 z-30 flex -translate-x-1/2 items-center gap-1 rounded-full border border-champagne-300/25 bg-pine-950/75 px-2 py-1 backdrop-blur-md">
                            <button
                                type="button"
                                onClick={() => setZoom((z) => Math.max(0.8, Number((z - 0.15).toFixed(2))))}
                                aria-label="Thu nhỏ"
                                className="flex h-7 w-7 items-center justify-center rounded-full text-champagne-100 transition hover:bg-champagne-300/15"
                            >
                                <ZoomOut className="h-3.5 w-3.5" />
                            </button>
                            <span className="min-w-[42px] text-center text-[11px] tabular-nums text-champagne-200">
                                {Math.round(zoom * 100)}%
                            </span>
                            <button
                                type="button"
                                onClick={() => setZoom((z) => Math.min(1.8, Number((z + 0.15).toFixed(2))))}
                                aria-label="Phóng to"
                                className="flex h-7 w-7 items-center justify-center rounded-full text-champagne-100 transition hover:bg-champagne-300/15"
                            >
                                <ZoomIn className="h-3.5 w-3.5" />
                            </button>
                            <button
                                type="button"
                                onClick={() => {
                                    setZoom(1);
                                    setTilt({ x: 0, y: 0 });
                                }}
                                aria-label="Đặt lại"
                                className="flex h-7 w-7 items-center justify-center rounded-full text-champagne-100 transition hover:bg-champagne-300/15"
                            >
                                <RotateCcw className="h-3 w-3" />
                            </button>
                        </div>
                    )}

                    {!previewMode && (
                        <button
                            type="button"
                            onClick={() => setShowDecorPanel((v) => !v)}
                            aria-label="Bật tắt hiệu ứng trang trí"
                            className="absolute right-3 top-3 z-30 flex items-center gap-1.5 rounded-full border border-champagne-300/25 bg-pine-950/75 px-3 py-1.5 text-[11px] font-medium text-champagne-100 backdrop-blur-md transition hover:border-champagne-200/60"
                        >
                            <SlidersHorizontal className="h-3.5 w-3.5" />
                            <span className="hidden sm:inline">Hiệu ứng</span>
                        </button>
                    )}

                    <AnimatePresence>
                        {showDecorPanel && !previewMode && (
                            <motion.div
                                initial={{ opacity: 0, y: -8, scale: 0.96 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={{ opacity: 0, y: -6, scale: 0.96 }}
                                className="glass-pine absolute right-3 top-12 z-30 flex w-48 flex-col gap-1.5 rounded-2xl p-3 shadow-gold"
                            >
                                {DECOR_LABELS.map((item) => (
                                    <button
                                        key={item.key}
                                        type="button"
                                        onClick={() => toggleDecor(item.key)}
                                        className="flex items-center justify-between rounded-lg px-2 py-1.5 text-left text-xs transition hover:bg-champagne-300/10"
                                    >
                                        <span className="text-snow-100/90">{item.label}</span>
                                        <span
                                            className={`h-4 w-7 rounded-full p-0.5 transition ${decor[item.key] ? 'bg-champagne-300' : 'bg-pine-700'
                                                }`}
                                        >
                                            <span
                                                className={`block h-3 w-3 rounded-full bg-pine-950 transition-transform ${decor[item.key] ? 'translate-x-3' : 'translate-x-0'
                                                    }`}
                                            />
                                        </span>
                                    </button>
                                ))}
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                {decor.gifts && tree.giftBoxes.length > 0 && !previewMode && (
                    <div className="mt-6">
                        <p className="mb-3 text-center text-[11px] font-semibold uppercase tracking-[0.22em] text-champagne-200/80">
                            Chạm vào từng hộp quà để mở lời chúc bất ngờ ({openedIds.size}/{tree.giftBoxes.length})
                        </p>
                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                            {tree.giftBoxes.map((box, idx) => {
                                const isOpened = openedIds.has(box.id);
                                return (
                                    <motion.button
                                        key={box.id}
                                        type="button"
                                        onClick={() => handleOpenGift(box)}
                                        initial={{ opacity: 0, y: 14 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: 0.25 + idx * 0.08 }}
                                        whileHover={{ y: -5, scale: 1.04 }}
                                        whileTap={{ scale: 0.96 }}
                                        className={`glass-pine group flex flex-col items-center gap-2 rounded-2xl p-3.5 text-center transition hover:border-champagne-200/60 hover:shadow-gold ${isOpened ? 'border-champagne-300/50 bg-pine-800/75' : ''
                                            }`}
                                    >
                                        <div
                                            className="relative flex h-12 w-12 items-center justify-center rounded-xl shadow-lg"
                                            style={{ backgroundColor: box.color }}
                                        >
                                            <div
                                                className="absolute inset-y-0 left-1/2 w-2 -translate-x-1/2 opacity-95"
                                                style={{ backgroundColor: box.ribbonColor }}
                                            />
                                            <div
                                                className="absolute inset-x-0 top-1/2 h-2 -translate-y-1/2 opacity-95"
                                                style={{ backgroundColor: box.ribbonColor }}
                                            />
                                            <Gift className="relative z-10 h-5 w-5 text-snow-50 drop-shadow" />
                                        </div>
                                        <span className="line-clamp-1 text-xs font-medium text-champagne-100">
                                            {box.label}
                                        </span>
                                        <span className="text-[10px] tracking-wider text-champagne-300/75">
                                            {isOpened ? 'Đã mở ✨' : 'Nhấn để mở'}
                                        </span>
                                    </motion.button>
                                );
                            })}
                        </div>
                    </div>
                )}
            </div>

            {!previewMode && (
                <div className="relative z-10 mt-8 flex flex-wrap items-center justify-center gap-3">
                    {onPrev && (
                        <button type="button" onClick={onPrev} className="btn-ghost">
                            <ChevronLeft className="h-3.5 w-3.5" />
                            <span>Trái tim kỷ niệm</span>
                        </button>
                    )}
                    {onNext && (
                        <button type="button" onClick={onNext} className="btn-gold">
                            <Sparkles className="h-3.5 w-3.5" />
                            <span>Lời chúc sinh nhật</span>
                            <ChevronRight className="h-3.5 w-3.5" />
                        </button>
                    )}
                </div>
            )}

            <AnimatePresence>
                {openedGift && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setOpenedGift(null)}
                        className="fixed inset-0 z-50 flex items-center justify-center bg-pine-950/85 p-5 backdrop-blur-md"
                    >
                        <motion.div
                            initial={{ opacity: 0, scale: 0.78, y: 26 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.88, y: 12 }}
                            transition={{ type: 'spring', stiffness: 160, damping: 16 }}
                            onClick={(e) => e.stopPropagation()}
                            className="glass-pine relative w-full max-w-md overflow-hidden rounded-3xl p-7 text-center shadow-gold-lg"
                        >
                            <div
                                aria-hidden="true"
                                className="pointer-events-none absolute -top-20 left-1/2 h-52 w-52 -translate-x-1/2 rounded-full blur-3xl"
                                style={{ backgroundColor: 'rgba(255, 212, 128, 0.35)' }}
                            />
                            <button
                                type="button"
                                onClick={() => setOpenedGift(null)}
                                aria-label="Đóng lời chúc"
                                className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full border border-champagne-300/25 text-champagne-200 transition hover:bg-wine-800"
                            >
                                <X className="h-4 w-4" />
                            </button>

                            <motion.div
                                initial={{ rotate: -14, scale: 0.6 }}
                                animate={{ rotate: 0, scale: 1 }}
                                transition={{ delay: 0.1, type: 'spring' }}
                                className="relative mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-champagne-200/45 shadow-gold"
                                style={{ backgroundColor: openedGift.color }}
                            >
                                <Gift className="h-8 w-8 text-champagne-100" />
                            </motion.div>

                            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-champagne-300">
                                {openedGift.label}
                            </p>
                            <h3 className="mt-2 font-serif text-3xl font-semibold text-snow-50">
                                {openedGift.title}
                            </h3>
                            <div className="mx-auto my-4 h-px w-20 bg-gradient-to-r from-transparent via-champagne-300/70 to-transparent" />
                            <p className="whitespace-pre-line text-sm leading-relaxed text-snow-100/90 sm:text-base">
                                {openedGift.message}
                            </p>
                            <button
                                type="button"
                                onClick={() => setOpenedGift(null)}
                                className="btn-gold mt-6"
                            >
                                Tiếp tục khám phá
                            </button>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </section>
    );
};