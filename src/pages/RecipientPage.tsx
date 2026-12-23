import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Heart, Lock, Loader2, Sparkles, TreePine, Cake, Gift } from 'lucide-react';
import type { GiftData } from '../types/gift';
import { api } from '../services/api';
import { FairyGarland } from '../components/FairyGarland';
import { MusicPlayer } from '../components/MusicPlayer';
import { OpenSurpriseStage } from '../components/OpenSurpriseStage';
import { PhotoHeartStage } from '../components/PhotoHeartStage';
import { ChristmasTreeStage } from '../components/ChristmasTreeStage';
import { BirthdayStage } from '../components/BirthdayStage';
import { EndingStage } from '../components/EndingStage';

interface RecipientPageProps {
  /** Optional preloaded draft when opening Preview from Admin Panel */
  previewGift?: GiftData;
  onExitPreview?: () => void;
  onOpenAdmin: () => void;
}

type StageId = 'intro' | 'heart' | 'tree' | 'birthday' | 'ending';

const STAGES: Array<{ id: StageId; label: string; icon: React.ReactNode }> = [
  { id: 'intro', label: 'Mở quà', icon: <Gift className="h-3.5 w-3.5" /> },
  { id: 'heart', label: 'Kỷ niệm', icon: <Heart className="h-3.5 w-3.5" /> },
  { id: 'tree', label: 'Cây thông', icon: <TreePine className="h-3.5 w-3.5" /> },
  { id: 'birthday', label: 'Sinh nhật', icon: <Cake className="h-3.5 w-3.5" /> },
  { id: 'ending', label: 'Lời kết', icon: <Sparkles className="h-3.5 w-3.5" /> },
];

export const RecipientPage: React.FC<RecipientPageProps> = ({
  previewGift,
  onExitPreview,
  onOpenAdmin,
}) => {
  const [gift, setGift] = useState<GiftData | null>(previewGift ?? null);
  const [loading, setLoading] = useState(!previewGift);
  const [error, setError] = useState<string | null>(null);
  const [stage, setStage] = useState<StageId>('intro');

  // Persistent Audio state across all stages
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(0.65);

  useEffect(() => {
    if (previewGift) {
      setGift(previewGift);
      setVolume(previewGift.music.defaultVolume ?? 0.65);
      document.title = previewGift.siteTitle || 'Merry Christmas & Happy Birthday';
      setLoading(false);
      return;
    }

    let cancelled = false;
    api
      .getPublishedGift()
      .then((data) => {
        if (cancelled) return;
        setGift(data);
        setVolume(data.music.defaultVolume ?? 0.65);
        document.title = data.siteTitle || 'Merry Christmas & Happy Birthday';
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err.message || 'Không thể tải dữ liệu món quà.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [previewGift]);

  const activeTrack = useMemo(() => {
    if (!gift?.music?.tracks?.length) return null;
    if (gift.music.activeTrackId) {
      return (
        gift.music.tracks.find((t) => t.id === gift.music.activeTrackId) ??
        gift.music.tracks[0]
      );
    }
    return gift.music.tracks[0];
  }, [gift]);

  // Keep audio element volume synced
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
      audioRef.current.muted = isMuted;
    }
  }, [volume, isMuted]);

  const startMusicFromGesture = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || !activeTrack) return;
    try {
      const startTime = gift?.music?.startTime ?? 0;
      if (audio.paused && audio.currentTime < 0.5 && startTime > 0) {
        audio.currentTime = startTime;
      }
      audio.volume = isMuted ? 0 : volume;
      const playPromise = audio.play();
      if (playPromise) {
        playPromise
          .then(() => setIsPlaying(true))
          .catch(() => {
            // Browser blocked playback; user can press Play manually
            setIsPlaying(false);
          });
      }
    } catch {
      setIsPlaying(false);
    }
  }, [activeTrack, gift?.music?.startTime, isMuted, volume]);

  const handleOpenSurprise = () => {
    // Start music directly inside the user click gesture (never auto-play before interaction!)
    startMusicFromGesture();
    window.setTimeout(() => {
      setStage('heart');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 900);
  };

  const handleTogglePlay = () => {
    const audio = audioRef.current;
    if (!audio || !activeTrack) return;
    if (audio.paused) {
      audio
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    } else {
      audio.pause();
      setIsPlaying(false);
    }
  };

  const handleVolumeChange = (val: number) => {
    setVolume(val);
    if (val > 0 && isMuted) setIsMuted(false);
  };

  const goStage = (next: StageId) => {
    setStage(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleReplay = () => {
    setStage('intro');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (loading) {
    return (
      <div className="flex min-h-[100dvh] flex-col items-center justify-center gap-3 px-6 text-center">
        <Loader2 className="h-8 w-8 animate-spin text-champagne-300" />
        <p className="font-serif text-xl italic text-champagne-100">
          Preparing your little Christmas surprise...
        </p>
      </div>
    );
  }

  if (error || !gift) {
    return (
      <div className="flex min-h-[100dvh] flex-col items-center justify-center gap-4 px-6 text-center">
        <p className="font-serif text-2xl text-champagne-200">Không thể mở món quà lúc này</p>
        <p className="max-w-md text-sm text-snow-200/75">{error}</p>
        <button type="button" onClick={() => window.location.reload()} className="btn-gold">
          Thử lại
        </button>
      </div>
    );
  }

  return (
    <div className="relative min-h-[100dvh] w-full overflow-x-hidden">
      {/* Persistent hidden audio element so music never resets between scenes */}
      {activeTrack && (
        <audio
          ref={audioRef}
          src={activeTrack.url}
          preload="metadata"
          loop
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          onEnded={() => setIsPlaying(false)}
        />
      )}

      {/* Preview Mode Banner when launched from Admin */}
      {previewGift && onExitPreview && (
        <div className="fixed left-1/2 top-3 z-50 flex -translate-x-1/2 items-center gap-3 rounded-full border border-champagne-300/45 bg-wine-900/90 px-4 py-1.5 text-xs text-snow-50 shadow-gold backdrop-blur-md">
          <span>Chế độ xem trước</span>
          <button
            type="button"
            onClick={onExitPreview}
            className="rounded-full bg-champagne-300 px-2.5 py-0.5 text-[11px] font-semibold text-pine-950 transition hover:bg-champagne-200"
          >
            Quay lại quản trị
          </button>
        </div>
      )}

      {/* Ambient twinkling fairy lights along top */}
      <FairyGarland />

      {/* Minimal Floating Stage Step Navigation (visible after intro) */}
      {stage !== 'intro' && (
        <nav
          aria-label="Hành trình món quà"
          className={`fixed left-1/2 z-30 flex -translate-x-1/2 items-center gap-1 rounded-full border border-champagne-300/25 bg-pine-950/70 p-1 shadow-gold backdrop-blur-md ${
            previewGift ? 'top-14' : 'top-4'
          }`}
        >
          {STAGES.map((item) => {
            const active = stage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => goStage(item.id)}
                className={`flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[11px] font-medium transition sm:px-3 ${
                  active
                    ? 'bg-gradient-to-r from-champagne-300 to-champagne-200 text-pine-950 shadow-sm'
                    : 'text-champagne-100/75 hover:bg-champagne-300/10 hover:text-champagne-100'
                }`}
              >
                {item.icon}
                <span className="hidden sm:inline">{item.label}</span>
              </button>
            );
          })}
        </nav>
      )}

      {/* Main Stage Transitions */}
      <AnimatePresence mode="wait">
        <motion.main
          key={stage}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        >
          {stage === 'intro' && (
            <OpenSurpriseStage gift={gift} onOpen={handleOpenSurprise} />
          )}
          {stage === 'heart' && (
            <PhotoHeartStage
              title={gift.photoHeart.title}
              subtitle={gift.photoHeart.subtitle}
              photos={gift.photoHeart.photos}
              onPrev={() => goStage('intro')}
              onNext={() => goStage('tree')}
            />
          )}
          {stage === 'tree' && (
            <ChristmasTreeStage
              tree={gift.tree}
              onPrev={() => goStage('heart')}
              onNext={() => goStage('birthday')}
            />
          )}
          {stage === 'birthday' && (
            <BirthdayStage
              gift={gift}
              onPrev={() => goStage('tree')}
              onNext={() => goStage('ending')}
            />
          )}
          {stage === 'ending' && <EndingStage gift={gift} onReplay={handleReplay} />}
        </motion.main>
      </AnimatePresence>

      {/* Persistent non-intrusive Music Player */}
      <MusicPlayer
        trackName={activeTrack?.name ?? null}
        isPlaying={isPlaying}
        isMuted={isMuted}
        volume={volume}
        hasTrack={Boolean(activeTrack)}
        onTogglePlay={handleTogglePlay}
        onToggleMute={() => setIsMuted((m) => !m)}
        onVolumeChange={handleVolumeChange}
      />

      {/* Discreet Admin link in bottom-left corner */}
      {!previewGift && (
        <button
          type="button"
          onClick={onOpenAdmin}
          title="Trang quản trị"
          aria-label="Mở trang quản trị"
          className="fixed bottom-4 left-4 z-30 flex h-8 w-8 items-center justify-center rounded-full border border-champagne-300/15 bg-pine-950/45 text-champagne-200/45 backdrop-blur-sm transition hover:border-champagne-300/45 hover:text-champagne-200"
        >
          <Lock className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
};
