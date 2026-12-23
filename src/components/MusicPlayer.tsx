import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Music2, Pause, Play, Volume2, VolumeX, ChevronDown, ChevronUp } from 'lucide-react';

interface MusicPlayerProps {
  trackName: string | null;
  isPlaying: boolean;
  isMuted: boolean;
  volume: number;
  hasTrack: boolean;
  onTogglePlay: () => void;
  onToggleMute: () => void;
  onVolumeChange: (vol: number) => void;
}

export const MusicPlayer: React.FC<MusicPlayerProps> = ({
  trackName,
  isPlaying,
  isMuted,
  volume,
  hasTrack,
  onTogglePlay,
  onToggleMute,
  onVolumeChange,
}) => {
  const [expanded, setExpanded] = useState(false);

  if (!hasTrack) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="fixed bottom-4 right-4 z-40 flex flex-col items-end gap-2 sm:bottom-5 sm:right-5"
    >
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.94 }}
            transition={{ duration: 0.22 }}
            className="glass-pine flex w-56 flex-col gap-3 rounded-2xl p-3.5 shadow-gold"
          >
            <div className="flex items-center gap-2 text-xs text-champagne-200">
              <Music2 className="h-3.5 w-3.5 shrink-0 text-champagne-300" />
              <span className="truncate font-medium">{trackName || 'Personal Song'}</span>
            </div>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onToggleMute}
                aria-label={isMuted ? 'Bật âm thanh' : 'Tắt âm thanh'}
                className="text-champagne-200 transition hover:text-champagne-100"
              >
                {isMuted || volume === 0 ? (
                  <VolumeX className="h-4 w-4" />
                ) : (
                  <Volume2 className="h-4 w-4" />
                )}
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.02}
                value={isMuted ? 0 : volume}
                onChange={(e) => onVolumeChange(parseFloat(e.target.value))}
                aria-label="Âm lượng nhạc"
                className="gold-slider w-full"
              />
              <span className="w-8 text-right text-[11px] tabular-nums text-snow-200/75">
                {Math.round((isMuted ? 0 : volume) * 100)}%
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="glass-pine flex items-center gap-2 rounded-full py-1.5 pl-2 pr-2.5 shadow-gold">
        <button
          type="button"
          onClick={onTogglePlay}
          aria-label={isPlaying ? 'Tạm dừng nhạc' : 'Phát nhạc'}
          className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-champagne-200 to-champagne-400 text-pine-950 transition hover:scale-105 active:scale-95"
        >
          {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5 translate-x-[1px]" />}
        </button>

        <div className="flex max-w-[125px] items-center gap-2 sm:max-w-[155px]">
          <div className="flex h-3.5 items-end gap-[2px]" aria-hidden="true">
            <span
              className={`w-[2px] rounded-full bg-champagne-300 ${isPlaying ? 'eq-bar-1 h-full' : 'h-1.5 opacity-50'}`}
            />
            <span
              className={`w-[2px] rounded-full bg-champagne-200 ${isPlaying ? 'eq-bar-2 h-full' : 'h-2.5 opacity-50'}`}
            />
            <span
              className={`w-[2px] rounded-full bg-champagne-400 ${isPlaying ? 'eq-bar-3 h-full' : 'h-1.5 opacity-50'}`}
            />
          </div>
          <span className="truncate text-[11px] font-medium tracking-wide text-snow-100/90">
            {trackName || 'Our Song'}
          </span>
        </div>

        <button
          type="button"
          onClick={onToggleMute}
          aria-label={isMuted ? 'Bật tiếng' : 'Tắt tiếng'}
          className="hidden h-7 w-7 items-center justify-center rounded-full text-champagne-200/85 transition hover:bg-champagne-300/15 hover:text-champagne-100 sm:flex"
        >
          {isMuted || volume === 0 ? (
            <VolumeX className="h-3.5 w-3.5" />
          ) : (
            <Volume2 className="h-3.5 w-3.5" />
          )}
        </button>

        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          aria-label="Điều chỉnh âm lượng"
          className="flex h-7 w-7 items-center justify-center rounded-full text-champagne-200/85 transition hover:bg-champagne-300/15 hover:text-champagne-100"
        >
          {expanded ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronUp className="h-3.5 w-3.5" />}
        </button>
      </div>
    </motion.div>
  );
};
