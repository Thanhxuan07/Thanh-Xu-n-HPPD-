import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  Heart,
  ImagePlus,
  RotateCcw,
  Sparkles,
  X,
} from 'lucide-react';
import type { PhotoItem } from '../types/gift';
import { computeHeartSlots, DEFAULT_DEMO_HEART_COUNT } from '../utils/heartLayout';

interface PhotoHeartStageProps {
  title: string;
  subtitle: string;
  photos: PhotoItem[];
  onNext?: () => void;
  onPrev?: () => void;
  /** Compact mode for live preview inside the Admin Panel */
  previewMode?: boolean;
}

export const PhotoHeartStage: React.FC<PhotoHeartStageProps> = ({
  title,
  subtitle,
  photos,
  onNext,
  onPrev,
  previewMode = false,
}) => {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [replayKey, setReplayKey] = useState(0);
  const touchStartX = useRef<number | null>(null);

  const hasRealPhotos = photos.length > 0;
  const count = hasRealPhotos ? photos.length : DEFAULT_DEMO_HEART_COUNT;
  const slots = useMemo(() => computeHeartSlots(count), [count]);

  const selectedPhoto =
    selectedIndex !== null && hasRealPhotos ? photos[selectedIndex] : null;

  // Keyboard navigation for Lightbox
  useEffect(() => {
    if (selectedIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedIndex(null);
      if (e.key === 'ArrowRight') {
        setSelectedIndex((prev) =>
          prev === null ? null : (prev + 1) % photos.length
        );
      }
      if (e.key === 'ArrowLeft') {
        setSelectedIndex((prev) =>
          prev === null ? null : (prev - 1 + photos.length) % photos.length
        );
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedIndex, photos.length]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };
  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || photos.length <= 1) return;
    const delta = (e.changedTouches[0]?.clientX ?? 0) - touchStartX.current;
    if (delta < -50) {
      setSelectedIndex((prev) => (prev === null ? null : (prev + 1) % photos.length));
    } else if (delta > 50) {
      setSelectedIndex((prev) =>
        prev === null ? null : (prev - 1 + photos.length) % photos.length
      );
    }
    touchStartX.current = null;
  };

  return (
    <section
      className={`relative flex w-full flex-col items-center justify-center overflow-hidden ${
        previewMode ? 'py-4 px-2' : 'min-h-[100dvh] px-4 py-20 sm:px-6'
      }`}
    >
      {/* Background romantic wine & gold glow */}
      {!previewMode && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 48%, rgba(178, 44, 68, 0.2) 0%, rgba(232, 200, 130, 0.09) 34%, transparent 66%)',
          }}
        />
      )}

      {/* Heading */}
      {!previewMode && (
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75 }}
          className="relative z-10 mb-6 max-w-2xl text-center sm:mb-8"
        >
          <div className="mb-2 inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.26em] text-champagne-300/90">
            <Heart className="h-3.5 w-3.5 fill-wine-500/80 text-champagne-200" />
            <span>Memory Heart</span>
          </div>
          <h2 className="gold-shimmer font-serif text-3xl font-semibold tracking-[0.06em] sm:text-5xl">
            {title}
          </h2>
          <p className="mt-2.5 font-serif text-lg italic text-snow-100/85 sm:text-xl">
            &ldquo;{subtitle}&rdquo;
          </p>
        </motion.div>
      )}

      {/* Heart Mosaic Canvas */}
      <div
        className={`relative z-10 mx-auto w-full ${
          previewMode ? 'max-w-[420px]' : 'max-w-[600px] sm:max-w-[640px]'
        }`}
      >
        <div className="relative aspect-[1.06/1] w-full">
          {/* Glowing Heart Contour Halo */}
          <svg
            viewBox="0 0 100 94"
            aria-hidden="true"
            className="pointer-events-none absolute -inset-3 h-[calc(100%+1.5rem)] w-[calc(100%+1.5rem)] overflow-visible opacity-65"
          >
            <defs>
              <radialGradient id="heartGlowFill" cx="50%" cy="48%" r="55%">
                <stop offset="0%" stopColor="rgba(255, 198, 102, 0.24)" />
                <stop offset="55%" stopColor="rgba(178, 44, 68, 0.14)" />
                <stop offset="100%" stopColor="rgba(178, 44, 68, 0)" />
              </radialGradient>
              <linearGradient id="heartStroke" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="rgba(244, 221, 160, 0.65)" />
                <stop offset="50%" stopColor="rgba(204, 63, 89, 0.5)" />
                <stop offset="100%" stopColor="rgba(244, 221, 160, 0.7)" />
              </linearGradient>
              <filter id="softHeartBlur" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="2.2" />
              </filter>
            </defs>
            <motion.path
              d="M50 86 C20 67, 6 48, 6 29 C6 15, 16 6, 29 6 C38 6, 46 11, 50 19 C54 11, 62 6, 71 6 C84 6, 94 15, 94 29 C94 48, 80 67, 50 86 Z"
              fill="url(#heartGlowFill)"
              stroke="url(#heartStroke)"
              strokeWidth="0.9"
              filter="url(#softHeartBlur)"
              animate={{ opacity: [0.5, 0.9, 0.5], scale: [0.99, 1.015, 0.99] }}
              transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
              style={{ transformOrigin: '50% 48%' }}
            />
          </svg>

          {/* Animated Photo Tiles */}
          <div key={replayKey} className="relative h-full w-full">
            {slots.map((slot, idx) => {
              const photo = hasRealPhotos ? photos[idx] : null;
              return (
                <motion.button
                  key={photo ? photo.id : `demo-${idx}`}
                  type="button"
                  onClick={() => {
                    if (photo) setSelectedIndex(idx);
                  }}
                  aria-label={photo ? `Xem ảnh: ${photo.title}` : `Khung kỷ niệm ${idx + 1}`}
                  initial={{
                    opacity: 0,
                    x: slot.startX * 0.45,
                    y: slot.startY * 0.45,
                    scale: 0.3,
                    rotate: slot.startRotate,
                  }}
                  animate={{
                    opacity: 1,
                    x: 0,
                    y: 0,
                    scale: 1,
                    rotate: 0,
                  }}
                  transition={{
                    duration: 0.78,
                    delay: Math.min(idx * 0.055, 1.4),
                    type: 'spring',
                    stiffness: 95,
                    damping: 14,
                  }}
                  whileHover={{
                    scale: 1.18,
                    zIndex: 30,
                    transition: { duration: 0.2 },
                  }}
                  whileTap={{ scale: 1.06 }}
                  style={{
                    left: `${slot.x}%`,
                    top: `${slot.y}%`,
                    width: `${slot.size}%`,
                    marginLeft: `-${slot.size / 2}%`,
                    marginTop: `-${slot.size / 2}%`,
                  }}
                  className={`group absolute aspect-square overflow-hidden rounded-[20%] border border-champagne-200/45 bg-pine-900/90 shadow-[0_6px_20px_rgba(0,0,0,0.45)] transition-shadow hover:border-champagne-100 hover:shadow-[0_0_24px_rgba(255,214,132,0.55)] focus:outline-none focus:ring-2 focus:ring-champagne-200 ${
                    photo ? 'cursor-pointer' : 'cursor-default'
                  }`}
                >
                  {photo ? (
                    <>
                      <img
                        src={photo.url}
                        alt={photo.title || `Memory ${idx + 1}`}
                        loading="lazy"
                        className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-110"
                      />
                      {/* Warm golden hover glow + heart badge */}
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-wine-900/40 via-transparent to-champagne-200/35 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                      <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-wine-800/85 text-champagne-100 shadow-gold">
                          <Heart className="h-3.5 w-3.5 fill-current" />
                        </span>
                      </div>
                    </>
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-wine-900/75 via-pine-800/85 to-pine-950/90 p-1 text-center">
                      <Heart className="h-[34%] w-[34%] text-champagne-300/45" />
                      <span className="mt-0.5 text-[7px] font-medium tracking-wider text-champagne-200/50 sm:text-[9px]">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                    </div>
                  )}
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* Helpful notice when no real photos uploaded yet */}
        {!hasRealPhotos && (
          <div className="mt-3 flex items-center justify-center gap-2 rounded-2xl border border-champagne-300/20 bg-pine-950/60 px-4 py-2.5 text-center text-xs text-champagne-100/80 backdrop-blur-md">
            <ImagePlus className="h-4 w-4 shrink-0 text-champagne-300" />
            <span>
              Đang hiển thị khung mẫu ({DEFAULT_DEMO_HEART_COUNT} ô). Vào{' '}
              <strong className="text-champagne-200">Trang quản trị</strong> để tải ảnh kỷ niệm — hệ
              thống sẽ tự động ghép thành hình trái tim thật.
            </span>
          </div>
        )}
      </div>

      {/* Bottom controls */}
      {!previewMode && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.5 }}
          className="relative z-10 mt-7 flex flex-wrap items-center justify-center gap-3"
        >
          {onPrev && (
            <button type="button" onClick={onPrev} className="btn-ghost">
              <ChevronLeft className="h-3.5 w-3.5" />
              <span>Quay lại</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setReplayKey((k) => k + 1)}
            className="btn-ghost"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Xem lại hiệu ứng</span>
          </button>
          {onNext && (
            <button type="button" onClick={onNext} className="btn-gold">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Đến cây thông Noel</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          )}
        </motion.div>
      )}

      {previewMode && (
        <div className="mt-2 flex justify-center">
          <button
            type="button"
            onClick={() => setReplayKey((k) => k + 1)}
            className="btn-ghost py-1.5 text-[11px]"
          >
            <RotateCcw className="h-3 w-3" />
            <span>Chạy lại hiệu ứng bay vào</span>
          </button>
        </div>
      )}

      {/* Fullscreen Lightbox */}
      <AnimatePresence>
        {selectedPhoto && selectedIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={() => setSelectedIndex(null)}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            className="fixed inset-0 z-50 flex items-center justify-center bg-pine-950/92 p-4 backdrop-blur-lg sm:p-6"
          >
            <button
              type="button"
              onClick={() => setSelectedIndex(null)}
              aria-label="Đóng ảnh"
              className="absolute right-4 top-4 z-50 flex h-10 w-10 items-center justify-center rounded-full border border-champagne-300/30 bg-pine-900/80 text-champagne-100 transition hover:bg-wine-800"
            >
              <X className="h-5 w-5" />
            </button>

            {photos.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedIndex((selectedIndex - 1 + photos.length) % photos.length);
                  }}
                  aria-label="Ảnh trước"
                  className="absolute left-3 top-1/2 z-50 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-champagne-300/30 bg-pine-900/80 text-champagne-100 transition hover:bg-wine-800 sm:left-6"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedIndex((selectedIndex + 1) % photos.length);
                  }}
                  aria-label="Ảnh sau"
                  className="absolute right-3 top-1/2 z-50 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-champagne-300/30 bg-pine-900/80 text-champagne-100 transition hover:bg-wine-800 sm:right-6"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </>
            )}

            <motion.div
              key={selectedPhoto.id}
              initial={{ opacity: 0, scale: 0.92, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 8 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="glass-pine flex max-h-[90dvh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl shadow-gold-lg"
            >
              <div className="relative flex flex-1 items-center justify-center bg-black/45 p-2 sm:p-4">
                <img
                  src={selectedPhoto.url}
                  alt={selectedPhoto.title || 'Memory photo'}
                  className="max-h-[62dvh] w-auto max-w-full rounded-2xl object-contain shadow-2xl"
                />
              </div>
              <div className="flex flex-col gap-1.5 px-6 py-4 text-center">
                <div className="flex items-center justify-center gap-2 text-[11px] uppercase tracking-[0.22em] text-champagne-300/85">
                  <Heart className="h-3 w-3 fill-wine-500 text-champagne-200" />
                  <span>
                    {selectedIndex + 1} / {photos.length}
                  </span>
                </div>
                {selectedPhoto.title && (
                  <h3 className="font-serif text-2xl font-semibold text-champagne-100">
                    {selectedPhoto.title}
                  </h3>
                )}
                {selectedPhoto.caption && (
                  <p className="mx-auto max-w-xl whitespace-pre-line text-sm leading-relaxed text-snow-200/85">
                    {selectedPhoto.caption}
                  </p>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
