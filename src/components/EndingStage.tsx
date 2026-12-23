import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Heart, RotateCcw, Sparkles } from 'lucide-react';
import type { GiftData } from '../types/gift';
import { SnowCanvas } from './SnowCanvas';

interface EndingStageProps {
  gift: GiftData;
  onReplay: () => void;
}

export const EndingStage: React.FC<EndingStageProps> = ({ gift, onReplay }) => {
  const floatingHearts = useMemo(
    () =>
      Array.from({ length: 14 }).map((_, i) => ({
        left: `${5 + ((i * 7.1) % 90)}%`,
        delay: i * 0.55,
        duration: 8 + (i % 4) * 1.6,
        size: 10 + (i % 4) * 4,
      })),
    []
  );

  return (
    <section className="relative flex min-h-[100dvh] w-full flex-col items-center justify-center overflow-hidden px-5 py-20 text-center">
      {/* Uploaded Christmas tree softly glowing in the background */}
      {gift.tree.imageUrl && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-30 blur-[1.5px] scale-105"
          style={{ backgroundImage: `url("${gift.tree.imageUrl}")` }}
        />
      )}

      {/* Atmospheric vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 45%, rgba(255, 200, 108, 0.22) 0%, rgba(9, 29, 23, 0.78) 52%, rgba(5, 15, 12, 0.96) 100%)',
        }}
      />

      {/* Snowfall + golden sparkles */}
      <div className="pointer-events-none absolute inset-0">
        <SnowCanvas enabled sparkles density={1} />
      </div>

      {/* Gently rising glowing hearts */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {floatingHearts.map((h, i) => (
          <motion.div
            key={i}
            initial={{ y: '105vh', opacity: 0 }}
            animate={{ y: '-12vh', opacity: [0, 0.6, 0.6, 0] }}
            transition={{
              duration: h.duration,
              delay: h.delay,
              repeat: Infinity,
              ease: 'linear',
            }}
            style={{ left: h.left }}
            className="absolute"
          >
            <Heart
              style={{ width: h.size, height: h.size }}
              className="fill-wine-500/45 text-champagne-200/55"
            />
          </motion.div>
        ))}
      </div>

      {/* Content */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 flex max-w-2xl flex-col items-center"
      >
        <motion.div
          animate={{ scale: [1, 1.12, 1] }}
          transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
          className="mb-6 flex h-16 w-16 items-center justify-center rounded-full border border-champagne-200/40 bg-wine-800/65 text-champagne-200 shadow-gold-lg backdrop-blur-md"
        >
          <Heart className="h-7 w-7 fill-champagne-200/80 text-champagne-100" />
        </motion.div>

        <h2 className="gold-shimmer font-serif text-4xl font-semibold tracking-[0.06em] sm:text-6xl">
          {gift.ending.title}
        </h2>

        <div className="my-6 h-px w-28 bg-gradient-to-r from-transparent via-champagne-300/75 to-transparent" />

        <p className="font-serif text-xl italic leading-relaxed text-snow-100/92 sm:text-2xl">
          &ldquo;{gift.ending.line1}&rdquo;
        </p>

        <p className="mt-4 text-base font-medium tracking-wide text-champagne-200 sm:text-lg">
          {gift.ending.line2}
        </p>

        {gift.senderName && (
          <p className="mt-6 font-script text-3xl text-champagne-100/90 sm:text-4xl">
            — {gift.senderName} —
          </p>
        )}

        <motion.button
          type="button"
          onClick={onReplay}
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          className="btn-gold mt-10 px-8 py-3.5"
        >
          <RotateCcw className="h-4 w-4" />
          <span>{gift.ending.replayText || 'REPLAY OUR LITTLE STORY'}</span>
        </motion.button>

        <div className="mt-6 inline-flex items-center gap-1.5 text-[11px] tracking-[0.2em] text-snow-200/50">
          <Sparkles className="h-3 w-3" />
          <span>MERRY CHRISTMAS &amp; HAPPY BIRTHDAY</span>
        </div>
      </motion.div>
    </section>
  );
};
