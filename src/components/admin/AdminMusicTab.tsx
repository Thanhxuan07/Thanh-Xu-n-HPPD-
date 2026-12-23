import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  Loader2,
  Music2,
  Pause,
  Play,
  Trash2,
  Upload,
  Volume2,
} from 'lucide-react';
import type { MusicConfig } from '../../types/gift';
import { api, formatBytes, formatDuration } from '../../services/api';

interface AdminMusicTabProps {
  music: MusicConfig;
  onChangeMusic: (music: MusicConfig) => void;
  onNotify: (msg: string, type?: 'success' | 'error') => void;
}

export const AdminMusicTab: React.FC<AdminMusicTabProps> = ({
  music,
  onChangeMusic,
  onNotify,
}) => {
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const activeTrack =
    music.tracks.find((t) => t.id === music.activeTrackId) ?? music.tracks[0] ?? null;

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = music.defaultVolume;
    }
  }, [music.defaultVolume]);

  useEffect(() => {
    setPlaying(false);
    setCurrentTime(0);
    setDuration(0);
  }, [activeTrack?.id]);

  const handleUpload = async (file: File | undefined) => {
    if (!file) return;
    setUploading(true);
    try {
      const res = await api.uploadMusic(file);
      onChangeMusic(res.music);
      onNotify(`Đã tải bài nhạc "${file.name}" và đặt làm nhạc phát chính!`);
    } catch (err: any) {
      onNotify(err.message || 'Tải nhạc thất bại.', 'error');
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await api.deleteMusic(id);
      onChangeMusic(res.music);
      onNotify('Đã xóa bài nhạc.');
    } catch (err: any) {
      onNotify(err.message || 'Xóa nhạc thất bại.', 'error');
    }
  };

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio || !activeTrack) return;
    if (audio.paused) {
      audio
        .play()
        .then(() => setPlaying(true))
        .catch(() => onNotify('Không thể phát file nhạc này trên trình duyệt.', 'error'));
    } else {
      audio.pause();
      setPlaying(false);
    }
  };

  const handleSeek = (val: number) => {
    if (!audioRef.current) return;
    audioRef.current.currentTime = val;
    setCurrentTime(val);
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {/* Upload card */}
      <div className="glass-pine rounded-3xl p-6 text-center">
        <input
          ref={fileRef}
          type="file"
          accept=".mp3,.wav,.ogg,.m4a,audio/*"
          className="hidden"
          onChange={(e) => handleUpload(e.target.files?.[0])}
        />
        <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl border border-champagne-300/35 bg-wine-800/60 text-champagne-200 shadow-gold">
          {uploading ? (
            <Loader2 className="h-7 w-7 animate-spin" />
          ) : (
            <Music2 className="h-7 w-7" />
          )}
        </div>
        <h3 className="font-serif text-2xl font-semibold text-champagne-100">
          Tải nhạc cá nhân lên website
        </h3>
        <p className="mx-auto mt-1.5 max-w-lg text-xs text-snow-200/70">
          File nhạc được lưu trực tiếp trên máy chủ (hoặc kho lưu trữ online khi triển khai), để
          người nhận mở bằng điện thoại qua QR vẫn nghe đúng bài hát của bạn. Hỗ trợ MP3, WAV,
          OGG, M4A (tối đa 30MB).
        </p>
        <button
          type="button"
          disabled={uploading}
          onClick={() => fileRef.current?.click()}
          className="btn-gold mt-5"
        >
          <Upload className="h-4 w-4" />
          <span>{uploading ? 'Đang tải nhạc lên...' : 'Chọn file nhạc từ thiết bị'}</span>
        </button>
      </div>

      {/* Live Preview Player */}
      {activeTrack && (
        <div className="glass-pine rounded-3xl p-6">
          <audio
            ref={audioRef}
            src={activeTrack.url}
            onTimeUpdate={() => setCurrentTime(audioRef.current?.currentTime || 0)}
            onLoadedMetadata={() => setDuration(audioRef.current?.duration || 0)}
            onEnded={() => setPlaying(false)}
          />

          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={togglePlay}
              aria-label={playing ? 'Tạm dừng' : 'Nghe thử'}
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-champagne-200 to-champagne-400 text-pine-950 shadow-gold transition hover:scale-105"
            >
              {playing ? (
                <Pause className="h-5 w-5" />
              ) : (
                <Play className="h-5 w-5 translate-x-[1px]" />
              )}
            </button>
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-champagne-300">
                Nghe thử bài nhạc đang chọn
              </p>
              <p className="truncate font-serif text-xl font-semibold text-snow-50">
                {activeTrack.name}
              </p>
            </div>
          </div>

          {/* Seek bar */}
          <div className="mt-4 flex items-center gap-3 text-xs tabular-nums text-champagne-200/80">
            <span className="w-10 text-right">{formatDuration(currentTime)}</span>
            <input
              type="range"
              min={0}
              max={duration || 100}
              step={0.5}
              value={currentTime}
              onChange={(e) => handleSeek(parseFloat(e.target.value))}
              className="gold-slider flex-1"
            />
            <span className="w-10">{formatDuration(duration)}</span>
          </div>

          {/* Volume & Start Time */}
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <div className="mb-1 flex items-center justify-between text-xs text-champagne-200">
                <span className="inline-flex items-center gap-1.5">
                  <Volume2 className="h-3.5 w-3.5" />
                  Âm lượng mặc định
                </span>
                <span>{Math.round(music.defaultVolume * 100)}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.02}
                value={music.defaultVolume}
                onChange={(e) =>
                  onChangeMusic({ ...music, defaultVolume: parseFloat(e.target.value) })
                }
                className="gold-slider w-full"
              />
            </div>

            <div>
              <label className="admin-label">Thời điểm bắt đầu phát (giây)</label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min={0}
                  max={Math.floor(duration || 600)}
                  value={music.startTime}
                  onChange={(e) =>
                    onChangeMusic({
                      ...music,
                      startTime: Math.max(0, Number(e.target.value) || 0),
                    })
                  }
                  className="admin-input py-2"
                />
                <button
                  type="button"
                  onClick={() =>
                    onChangeMusic({ ...music, startTime: Math.floor(currentTime) })
                  }
                  className="btn-ghost shrink-0 py-2 text-[11px]"
                >
                  Lấy mốc hiện tại
                </button>
              </div>
            </div>
          </div>
          <p className="mt-2 text-[11px] text-snow-200/55">
            Nhấn &ldquo;Lưu thay đổi&rdquo; ở trên sau khi chỉnh âm lượng hoặc thời điểm bắt đầu.
          </p>
        </div>
      )}

      {/* Track List */}
      <div className="glass-pine rounded-3xl p-5 sm:p-6">
        <h3 className="mb-3 font-serif text-xl font-semibold text-champagne-100">
          Danh sách bài nhạc đã tải ({music.tracks.length})
        </h3>
        {music.tracks.length === 0 ? (
          <p className="py-4 text-center text-xs text-snow-200/60">
            Chưa có bài nhạc nào. Khi bạn tải nhạc lên, bài hát sẽ tự động bắt đầu phát lúc người
            nhận bấm &ldquo;OPEN YOUR SURPRISE&rdquo;.
          </p>
        ) : (
          <div className="space-y-2.5">
            {music.tracks.map((track) => {
              const selected = track.id === activeTrack?.id;
              return (
                <div
                  key={track.id}
                  className={`flex items-center gap-3 rounded-2xl border p-3.5 transition ${
                    selected
                      ? 'border-champagne-300/60 bg-champagne-300/10'
                      : 'border-champagne-300/15 bg-pine-950/45'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onChangeMusic({ ...music, activeTrackId: track.id })}
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border transition ${
                      selected
                        ? 'border-champagne-200 bg-champagne-300 text-pine-950'
                        : 'border-champagne-300/35 text-transparent hover:border-champagne-200'
                    }`}
                    aria-label="Chọn phát bài này"
                  >
                    <Check className="h-3.5 w-3.5" />
                  </button>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-snow-50">{track.name}</p>
                    <p className="truncate text-[11px] text-snow-200/55">
                      {track.originalName} • {formatBytes(track.size)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDelete(track.id)}
                    aria-label="Xóa bài nhạc"
                    className="rounded-full border border-wine-500/40 bg-wine-900/50 p-2 text-snow-100 hover:bg-wine-700"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
