import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Copy,
  Download,
  ExternalLink,
  Eye,
  KeyRound,
  QrCode,
  Rocket,
  Sparkles,
} from 'lucide-react';
import type { GiftData } from '../../types/gift';
import { api } from '../../services/api';
import {
  generateQrGiftCardPng,
  generateQrPng,
  triggerDownload,
} from '../../utils/qrCard';

interface AdminSettingsTabProps {
  gift: GiftData;
  onChangeGift: (patch: Partial<GiftData>) => void;
  onPreview: () => void;
  onPublish: () => Promise<void>;
  publishing: boolean;
  onNotify: (msg: string, type?: 'success' | 'error') => void;
}

export const AdminSettingsTab: React.FC<AdminSettingsTabProps> = ({
  gift,
  onChangeGift,
  onPreview,
  onPublish,
  publishing,
  onNotify,
}) => {
  const [qrPreview, setQrPreview] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [changingPw, setChangingPw] = useState(false);

  const detectedOrigin =
    typeof window !== 'undefined' ? window.location.origin : '';
  const targetUrl = (gift.publicUrl || detectedOrigin || '').trim();
  const isLocalhost = /^https?:\/\/(localhost|127\.0\.0\.1|0\.0\.0\.0)/i.test(targetUrl);
  const isValidHttpsOrHttp = /^https?:\/\/.+/i.test(targetUrl);

  useEffect(() => {
    let cancelled = false;
    if (!isValidHttpsOrHttp) {
      setQrPreview(null);
      return;
    }
    generateQrPng(targetUrl)
      .then((url) => {
        if (!cancelled) setQrPreview(url);
      })
      .catch(() => {
        if (!cancelled) setQrPreview(null);
      });
    return () => {
      cancelled = true;
    };
  }, [targetUrl, isValidHttpsOrHttp]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(targetUrl);
      setCopied(true);
      onNotify('Đã sao chép đường link website!');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      onNotify('Không thể tự sao chép — vui lòng chọn và copy thủ công.', 'error');
    }
  };

  const handleDownloadQrPng = async () => {
    if (!isValidHttpsOrHttp) return;
    try {
      const png = await generateQrPng(targetUrl);
      triggerDownload(png, 'christmas-birthday-qr.png');
      onNotify('Đã tải xuống mã QR PNG!');
    } catch (err: any) {
      onNotify(err.message || 'Không thể tạo QR PNG.', 'error');
    }
  };

  const handleDownloadQrCard = async () => {
    if (!isValidHttpsOrHttp) return;
    try {
      const card = await generateQrGiftCardPng({
        url: targetUrl,
        title: gift.qrCardTitle || 'SCAN ME FOR A LITTLE SURPRISE.',
        recipientName: gift.recipientName,
        senderName: gift.senderName,
      });
      triggerDownload(card, 'christmas-birthday-qr-card.png');
      onNotify('Đã tải xuống tấm thiệp QR PNG!');
    } catch (err: any) {
      onNotify(err.message || 'Không thể tạo tấm thiệp QR.', 'error');
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.trim().length < 6) {
      onNotify('Mật khẩu mới cần ít nhất 6 ký tự.', 'error');
      return;
    }
    setChangingPw(true);
    try {
      await api.changePassword(currentPassword, newPassword.trim());
      setCurrentPassword('');
      setNewPassword('');
      onNotify('Đã đổi mật khẩu quản trị thành công!');
    } catch (err: any) {
      onNotify(err.message || 'Đổi mật khẩu thất bại.', 'error');
    } finally {
      setChangingPw(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Left: Publishing & URL & Password */}
      <div className="space-y-6 lg:col-span-7">
        {/* Publish & Preview Card */}
        <div className="glass-pine rounded-3xl p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h3 className="font-serif text-2xl font-semibold text-champagne-100">
                Công khai &amp; Xem trước website
              </h3>
              <p className="mt-1 text-xs text-snow-200/70">
                Lần công khai gần nhất:{' '}
                <span className="text-champagne-200">
                  {gift.publishedAt
                    ? new Date(gift.publishedAt).toLocaleString('vi-VN')
                    : 'Chưa công khai'}
                </span>
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={onPreview} className="btn-ghost">
                <Eye className="h-4 w-4" />
                <span>Xem trước toàn bộ</span>
              </button>
              <button
                type="button"
                disabled={publishing}
                onClick={onPublish}
                className="btn-gold"
              >
                <Rocket className="h-4 w-4" />
                <span>{publishing ? 'Đang công khai...' : 'Công khai ngay'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Share URL Configuration */}
        <div className="glass-pine rounded-3xl p-6">
          <h3 className="flex items-center gap-2 font-serif text-2xl font-semibold text-champagne-100">
            <QrCode className="h-5 w-5 text-champagne-300" />
            <span>Đường link công khai &amp; Mã QR</span>
          </h3>

          <div className="mt-4 space-y-4">
            <div>
              <label className="admin-label">URL HTTPS công khai của website</label>
              <div className="flex flex-col gap-2 sm:flex-row">
                <input
                  className="admin-input flex-1"
                  placeholder="https://mon-qua-giang-sinh.onrender.com"
                  value={gift.publicUrl}
                  onChange={(e) => onChangeGift({ publicUrl: e.target.value })}
                />
                <button
                  type="button"
                  disabled={!isValidHttpsOrHttp}
                  onClick={handleCopy}
                  className="btn-ghost shrink-0"
                >
                  {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  <span>{copied ? 'Đã copy' : 'Sao chép'}</span>
                </button>
              </div>
              <p className="mt-1.5 text-[11px] text-snow-200/55">
                Đang để trống sẽ tự dùng địa chỉ hiện tại: <code>{detectedOrigin}</code>
              </p>
            </div>

            {isLocalhost && (
              <div className="flex items-start gap-2.5 rounded-2xl border border-champagne-300/35 bg-wine-900/45 p-3.5 text-xs leading-relaxed text-snow-100">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-champagne-300" />
                <div>
                  <strong className="text-champagne-200">Lưu ý quan trọng:</strong> URL hiện tại
                  đang là <code>localhost</code> — chỉ mở được trên máy tính này. Để người nhận
                  quét QR bằng điện thoại ở bất kỳ đâu, hãy triển khai website lên Internet (ví dụ
                  Render, Railway, Fly.io hoặc VPS có HTTPS) rồi dán link <code>https://...</code>{' '}
                  chính thức vào ô trên để xuất QR chính thức!
                </div>
              </div>
            )}

            <div>
              <label className="admin-label">Dòng chữ trên tấm thiệp QR</label>
              <input
                className="admin-input"
                value={gift.qrCardTitle}
                onChange={(e) => onChangeGift({ qrCardTitle: e.target.value })}
              />
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                disabled={!isValidHttpsOrHttp}
                onClick={handleDownloadQrPng}
                className="btn-ghost"
              >
                <Download className="h-4 w-4" />
                <span>Tải QR PNG</span>
              </button>
              <button
                type="button"
                disabled={!isValidHttpsOrHttp}
                onClick={handleDownloadQrCard}
                className="btn-gold"
              >
                <Sparkles className="h-4 w-4" />
                <span>Tải Thiệp QR PNG</span>
              </button>
              {isValidHttpsOrHttp && (
                <a
                  href={targetUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-ghost"
                >
                  <ExternalLink className="h-4 w-4" />
                  <span>Mở link</span>
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Change Admin Password */}
        <form onSubmit={handleChangePassword} className="glass-pine rounded-3xl p-6">
          <h3 className="flex items-center gap-2 font-serif text-xl font-semibold text-champagne-100">
            <KeyRound className="h-5 w-5 text-champagne-300" />
            <span>Đổi mật khẩu quản trị</span>
          </h3>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div>
              <label className="admin-label">Mật khẩu hiện tại</label>
              <input
                type="password"
                required
                className="admin-input"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
              />
            </div>
            <div>
              <label className="admin-label">Mật khẩu mới</label>
              <input
                type="password"
                required
                className="admin-input"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={changingPw}
            className="btn-wine mt-4 py-2 text-[11px]"
          >
            {changingPw ? 'Đang cập nhật...' : 'Cập nhật mật khẩu'}
          </button>
        </form>
      </div>

      {/* Right: QR Card Live Preview */}
      <div className="lg:col-span-5">
        <div className="glass-pine sticky top-20 flex flex-col items-center rounded-3xl p-6 text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-champagne-300">
            Xem trước thiệp QR
          </p>

          <div className="mt-4 w-full max-w-[300px] rounded-[2rem] border-2 border-champagne-300/55 bg-gradient-to-b from-pine-900 via-pine-800 to-pine-950 p-6 shadow-gold-lg">
            <p className="text-[9px] font-semibold uppercase tracking-[0.22em] text-champagne-300">
              Merry Christmas &amp; Happy Birthday
            </p>
            <p className="mt-1 font-serif text-2xl italic text-snow-50">
              {gift.recipientName || 'Special Someone'}
            </p>
            <div className="mx-auto my-3 h-px w-16 bg-champagne-300/50" />

            <div className="mx-auto w-fit rounded-2xl border-2 border-champagne-300/80 bg-wine-800 p-2.5 shadow-wine">
              <div className="rounded-xl bg-snow-100 p-2">
                {qrPreview ? (
                  <img
                    src={qrPreview}
                    alt="QR Code"
                    className="h-40 w-40 object-contain"
                  />
                ) : (
                  <div className="flex h-40 w-40 items-center justify-center text-xs text-pine-900">
                    Nhập URL hợp lệ
                  </div>
                )}
              </div>
            </div>

            <p className="mt-4 font-serif text-sm font-bold tracking-[0.06em] text-champagne-200">
              {(gift.qrCardTitle || 'SCAN ME FOR A LITTLE SURPRISE.').toUpperCase()}
            </p>
            <p className="mt-1 truncate text-[10px] text-snow-200/60">{targetUrl}</p>
          </div>
          {isLocalhost && (
            <p className="mt-3 text-[11px] text-champagne-200/80">
              QR đang xem trước cho <code>localhost</code> — chưa phải link online công khai.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
