import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Heart, Sparkles, Flame } from 'lucide-react';
import type { GiftData } from '../types/gift';
import { FireworksCanvas } from './FireworksCanvas';

interface BirthdayStageProps {
  gift: GiftData;
  onNext: () => void;
  onPrev: () => void;
}

export const BirthdayStage: React.FC<BirthdayStageProps> = ({ gift, onNext, onPrev }) => {
  const [candlesLit, setCandlesLit] = useState(true);
  const [wished, setWished] = useState(false);

  const heading = useMemo(() => {
    const raw = gift.birthday.titleTemplate || 'HAPPY BIRTHDAY, [TÊN NGƯỜI NHẬN]!';
    return raw.replace(/\[TÊN NGƯỜI NHẬN\]/gi, gift.recipientName || 'YOU');
  }, [gift.birthday.titleTemplate, gift.recipientName]);

  const lines = useMemo(
    () => (gift.birthday.message || '').split('\n'),
    [gift.birthday.message]
  );

  const floatingHearts = useMemo(
    () =>
      Array.from({ length: 12 }).map((_, i) => ({
        left: `${6 + (i * 8.2) % 88}%`,
        delay: i * 0.45,
        duration: 7 + (i % 4) * 1.4,
        size: 12 + (i % 3) * 5,
      })),
    []
  );

  const handleCakeClick = () => {
    if (candlesLit) {
      setCandlesLit(false);
      setWished(true);
    } else {
      setCandlesLit(true);
      setWished(false);
    }
  };

  return (
    <section className="relative flex min-h-[100dvh] w-full flex-col items-center justify-center overflow-hidden px-4 py-20 sm:px-6">
      {/* Subtle Fireworks Canvas */}
      <div className="pointer-events-none absolute inset-0 z-0 opacity-80">
        <FireworksCanvas />
      </div>

      {/* Soft Rising Stars & Hearts */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        {floatingHearts.map((h, i) => (
          <motion.div
            key={i}
            initial={{ y: '108vh', opacity: 0 }}
            animate={{ y: '-12vh', opacity: [0, 0.55, 0.55, 0] }}
            transition={{
              duration: h.duration,
              delay: h.delay,
              repeat: Infinity,
              ease: 'linear',
            }}
            style={{ left: h.left }}
            className="absolute"
          >
            {i % 2 === 0 ? (
              <Heart
                style={{ width: h.size, height: h.size }}
                className="fill-wine-500/40 text-champagne-200/45"
              />
            ) : (
              <Sparkles
                style={{ width: h.size, height: h.size }}
                className="text-champagne-200/50"
              />
            )}
          </motion.div>
        ))}
      </div>

      {/* Luxury Greeting Card */}
      <motion.div
        initial={{ opacity: 0, y: 26, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
        className="glass-pine relative z-10 w-full max-w-2xl overflow-hidden rounded-[2rem] border border-champagne-300/35 px-6 py-10 text-center shadow-gold-lg sm:px-12 sm:py-12"
      >
        {/* Inner champagne corner frame */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-3 rounded-[1.5rem] border border-champagne-300/20"
        />

        {/* Warm top spotlight */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 h-56 w-80 -translate-x-1/2 rounded-full blur-3xl"
          style={{ backgroundColor: 'rgba(255, 206, 118, 0.2)' }}
        />

        <div className="relative z-10">
          <p className="font-script text-3xl text-champagne-200 sm:text-4xl">
            Make a magical wish
          </p>

          <h2
            className="mt-1 font-serif text-3xl font-semibold tracking-[0.05em] sm:text-5xl"
            style={{ color: gift.birthday.accentColor || '#e8c882' }}
          >
            {heading}
          </h2>

          {/* Interactive Birthday Cake with flickering candles */}
          {gift.birthday.showCake && (
            <div className="my-7 flex flex-col items-center">
              <button
                type="button"
                onClick={handleCakeClick}
                aria-label={candlesLit ? 'Chạm để thổi nến' : 'Thắp lại nến'}
                className="group relative flex flex-col items-center focus:outline-none"
              >
                {/* Candles row */}
                <div className="relative z-20 flex items-end gap-4 pb-0.5">
                  {[0, 1, 2].map((idx) => (
                    <div key={idx} className="relative flex flex-col items-center">
                      <AnimatePresence>
                        {candlesLit && (
                          <motion.div
                            initial={{ opacity: 0, scale: 0.4 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0, y: -10 }}
                            className="candle-flame absolute -top-6 left-1/2 h-6 w-3.5 rounded-full"
                            style={{
                              background:
                                'radial-gradient(circle at 50% 70%, #ffffff 0%, #ffe694 42%, #ff9d3b 82%, transparent 100%)',
                              boxShadow: '0 0 18px 5px rgba(255, 198, 92, 0.7)',
                            }}
                          />
                        )}
                      </AnimatePresence>
                      {!candlesLit && (
                        <motion.div
                          initial={{ opacity: 0.65, y: 0 }}
                          animate={{ opacity: 0, y: -22 }}
                          transition={{ duration: 1.6 }}
                          className="absolute -top-4 h-4 w-1 rounded-full bg-snow-200/50 blur-[2px]"
                        />
                      )}
                      <div className="h-1 w-[2px] bg-pine-950" />
                      <div
                        className={`w-2.5 rounded-t-sm border border-champagne-100/40 bg-gradient-to-b from-champagne-100 via-champagne-300 to-wine-700 ${
                          idx === 1 ? 'h-9' : 'h-7'
                        }`}
                      />
                    </div>
                  ))}
                </div>

                {/* Top tier frosting */}
                <div className="relative z-10 h-10 w-28 overflow-hidden rounded-t-xl border border-champagne-200/45 bg-gradient-to-b from-snow-50 via-snow-200 to-champagne-200 shadow-lg">
                  <div className="absolute inset-x-0 bottom-0 h-3 rounded-t-full bg-wine-700/85" />
                </div>
                {/* Main cake tier */}
                <div className="relative h-14 w-44 overflow-hidden rounded-t-lg rounded-b-md border border-champagne-200/45 bg-gradient-to-b from-wine-600 via-wine-800 to-wine-900 shadow-wine">
                  <div className="absolute inset-x-0 top-0 h-3 bg-gradient-to-b from-snow-100 to-champagne-200 opacity-90" />
                  <div className="absolute inset-x-0 top-1/2 flex justify-around px-3">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <span
                        key={i}
                        className="h-2 w-2 rounded-full bg-champagne-200 shadow-gold"
                      />
                    ))}
                  </div>
                </div>
                {/* Porcelain plate */}
                <div className="h-3 w-52 rounded-full border border-champagne-300/40 bg-gradient-to-r from-champagne-400 via-snow-100 to-champagne-400 shadow-gold" />
              </button>

              <p className="mt-2.5 flex items-center gap-1.5 text-[11px] tracking-wider text-champagne-200/80">
                <Flame className="h-3.5 w-3.5 text-champagne-300" />
                <span>
                  {wished
                    ? 'Ước nguyện của bạn đã được gửi đi! May all your wishes come true ✨'
                    : 'Chạm vào chiếc bánh để thổi nến và gửi điều ước nhé'}
                </span>
              </p>
            </div>
          )}

          {/* Poetic Line-by-Line Message */}
          <div className="mx-auto my-4 h-px w-24 bg-gradient-to-r from-transparent via-champagne-300/70 to-transparent" />

          <div
            className="mx-auto max-w-xl space-y-2.5 text-left text-[15px] leading-[1.8] sm:text-center sm:text-base"
            style={{ color: gift.birthday.textColor || '#fbf7ef' }}
          >
            {lines.map((line, idx) =>
              line.trim() === '' ? (
                <div key={idx} className="h-2" />
              ) : (
                <motion.p
                  key={idx}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.65, delay: 0.35 + idx * 0.14 }}
                >
                  {line}
                </motion.p>
              )
            )}
          </div>
        </div>
      </motion.div>

      {/* Navigation */}
      <div className="relative z-10 mt-8 flex flex-wrap items-center justify-center gap-3">
        <button type="button" onClick={onPrev} className="btn-ghost">
          <ChevronLeft className="h-3.5 w-3.5" />
          <span>Cây thông Noel</span>
        </button>
        <button type="button" onClick={onNext} className="btn-gold">
          <Heart className="h-3.5 w-3.5" />
          <span>Lời kết</span>
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </section>
  );
};
