import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Gift } from 'lucide-react';
import type { GiftData } from '../types/gift';
import { SnowCanvas } from './SnowCanvas';

interface OpenSurpriseStageProps {
  gift: GiftData;
  onOpen: () => void;
}

export const OpenSurpriseStage: React.FC<OpenSurpriseStageProps> = ({ gift, onOpen }) => {
  const [opening, setOpening] = useState(false);

  const handleOpen = () => {
    if (opening) return;
    setOpening(true);
    // Start music immediately within the user gesture handler via parent
    onOpen();
  };

  const treeBg = gift.tree.imageUrl;

  return (
    <section className="relative flex min-h-[100dvh] w-full flex-col items-center justify-center overflow-hidden px-5 py-16 text-center">
      {/* Ambient backdrop featuring the creator's exact uploaded Christmas tree */}
      {treeBg && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-35 blur-[2px] scale-105"
          style={{ backgroundImage: `url("${treeBg}")` }}
        />
      )}

      {/* Rich pine-night & warm candlelight vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 42%, rgba(255, 198, 102, 0.22) 0%, rgba(12, 34, 27, 0.72) 48%, rgba(5, 15, 12, 0.94) 100%)',
        }}
      />

      {/* Falling Snow + Warm Golden Sparkles */}
      <div className="pointer-events-none absolute inset-0">
        <SnowCanvas enabled sparkles density={1.1} />
      </div>

      {/* Expanding golden burst when gift box opens */}
      {opening && (
        <motion.div
          initial={{ scale: 0.1, opacity: 0.95 }}
          animate={{ scale: 4.8, opacity: 0 }}
          transition={{ duration: 1.25, ease: [0.16, 1, 0.3, 1] }}
          className="pointer-events-none fixed left-1/2 top-1/2 z-30 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(255,244,207,0.95) 0%, rgba(232,200,130,0.55) 45%, rgba(232,200,130,0) 75%)',
          }}
        />
      )}

      <div className="relative z-10 flex max-w-2xl flex-col items-center">
        {/* Eyebrow */}
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="mb-4 inline-flex items-center gap-2 rounded-full border border-champagne-300/30 bg-pine-950/55 px-4 py-1.5 text-[11px] font-medium uppercase tracking-[0.26em] text-champagne-200 backdrop-blur-md"
        >
          <Sparkles className="h-3.5 w-3.5 text-champagne-300" />
          <span>For {gift.recipientName || 'Someone Special'}</span>
        </motion.div>

        {/* Main Display Title */}
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.12 }}
          className="gold-shimmer font-serif text-4xl font-semibold leading-[1.08] tracking-[0.06em] sm:text-6xl md:text-[4.25rem]"
        >
          <span className="block">{gift.hero.titleLine1}</span>
          <span className="mt-1 block">{gift.hero.titleLine2}</span>
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.3 }}
          className="mt-4 font-serif text-xl italic text-snow-100/90 sm:text-2xl"
        >
          &ldquo;{gift.hero.subtitle}&rdquo;
        </motion.p>

        {/* Interactive Luxury Gift Box */}
        <motion.button
          type="button"
          onClick={handleOpen}
          aria-label={gift.hero.buttonText}
          initial={{ opacity: 0, scale: 0.85, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.95, delay: 0.45, type: 'spring', stiffness: 120 }}
          whileHover={!opening ? { scale: 1.05, y: -4 } : undefined}
          whileTap={!opening ? { scale: 0.97 } : undefined}
          className="group relative mt-10 mb-9 flex h-44 w-44 cursor-pointer flex-col items-center justify-end focus:outline-none sm:h-52 sm:w-52"
        >
          {/* Halo glow under gift */}
          <motion.div
            animate={
              opening
                ? { scale: 2.2, opacity: 0.95 }
                : { scale: [1, 1.12, 1], opacity: [0.5, 0.85, 0.5] }
            }
            transition={
              opening
                ? { duration: 0.9 }
                : { duration: 3.2, repeat: Infinity, ease: 'easeInOut' }
            }
            className="pointer-events-none absolute -inset-6 rounded-full"
            style={{
              background:
                'radial-gradient(circle, rgba(255, 206, 112, 0.48) 0%, rgba(143, 29, 50, 0.16) 52%, transparent 74%)',
            }}
          />

          {/* Golden light beam emerging when opening */}
          {opening && (
            <motion.div
              initial={{ opacity: 0, scaleY: 0 }}
              animate={{ opacity: [0, 1, 0.8], scaleY: 1 }}
              transition={{ duration: 0.8 }}
              className="pointer-events-none absolute bottom-16 left-1/2 h-48 w-32 -translate-x-1/2 origin-bottom"
              style={{
                background:
                  'linear-gradient(180deg, rgba(255,244,207,0) 0%, rgba(255,230,156,0.85) 100%)',
                clipPath: 'polygon(10% 0%, 90% 0%, 72% 100%, 28% 100%)',
              }}
            />
          )}

          {/* Gift Box Lid + Silk Bow */}
          <motion.div
            animate={
              opening
                ? { y: -76, x: 26, rotate: 28, opacity: 0.25 }
                : { y: [0, -3, 0] }
            }
            transition={
              opening
                ? { duration: 0.78, ease: [0.22, 1, 0.36, 1] }
                : { duration: 3.4, repeat: Infinity, ease: 'easeInOut' }
            }
            className="relative z-20 flex flex-col items-center"
          >
            {/* Bow Loops */}
            <div className="relative -mb-1.5 flex items-end justify-center">
              <div className="h-7 w-9 -rotate-[22deg] rounded-tl-full rounded-tr-full rounded-bl-full border-[3.5px] border-champagne-200 bg-champagne-300/20 shadow-gold" />
              <div className="h-7 w-9 rotate-[22deg] -ml-1 rounded-tl-full rounded-tr-full rounded-br-full border-[3.5px] border-champagne-200 bg-champagne-300/20 shadow-gold" />
              <div className="absolute bottom-0 h-4 w-4 rounded-full bg-gradient-to-br from-champagne-100 to-champagne-400 shadow-gold" />
            </div>
            {/* Lid rectangle */}
            <div className="relative h-9 w-36 overflow-hidden rounded-lg border border-champagne-200/50 bg-gradient-to-b from-wine-600 via-wine-700 to-wine-900 shadow-wine sm:h-10 sm:w-44">
              <div className="absolute inset-y-0 left-1/2 w-5 -translate-x-1/2 bg-gradient-to-r from-champagne-400 via-champagne-200 to-champagne-400 shadow-md" />
              <div className="absolute inset-x-0 top-0 h-1 bg-white/15" />
            </div>
          </motion.div>

          {/* Gift Box Body */}
          <div className="relative z-10 -mt-1 h-24 w-32 overflow-hidden rounded-b-xl border border-t-0 border-champagne-200/40 bg-gradient-to-br from-wine-700 via-wine-800 to-wine-900 shadow-2xl sm:h-28 sm:w-40">
            {/* Vertical gold ribbon */}
            <div className="absolute inset-y-0 left-1/2 w-5 -translate-x-1/2 bg-gradient-to-r from-champagne-400 via-champagne-200 to-champagne-400" />
            {/* Horizontal gold ribbon */}
            <div className="absolute inset-x-0 top-1/2 h-4 -translate-y-1/2 bg-gradient-to-b from-champagne-200 via-champagne-300 to-champagne-400 opacity-90" />
            {/* Subtle velvet sheen */}
            <div className="absolute inset-0 bg-gradient-to-tr from-black/30 via-transparent to-white/10" />
            {/* Small center seal */}
            <div className="absolute left-1/2 top-1/2 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-champagne-100/70 bg-pine-950/90 text-champagne-200 shadow-gold">
              <Gift className="h-4 w-4" />
            </div>
          </div>

          {/* Ground shadow */}
          <div className="mt-2 h-3 w-36 rounded-full bg-black/55 blur-md sm:w-44" />
        </motion.button>

        {/* CTA Button */}
        <motion.button
          type="button"
          onClick={handleOpen}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.6 }}
          className="btn-gold group px-8 py-3.5 text-xs sm:text-[13px]"
        >
          <Sparkles className="h-4 w-4 transition-transform group-hover:rotate-12" />
          <span>{gift.hero.buttonText}</span>
        </motion.button>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.95 }}
          className="mt-4 text-[11px] tracking-[0.14em] text-snow-200/55"
        >
          {gift.music.activeTrackId
            ? 'Nhấn để mở quà và bắt đầu phát giai điệu dành riêng cho bạn ♪'
            : 'Chạm vào hộp quà hoặc nút phía trên để bắt đầu hành trình'}
        </motion.p>
      </div>
    </section>
  );
};
