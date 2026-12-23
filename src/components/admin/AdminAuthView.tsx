import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Loader2, Lock, ShieldCheck } from 'lucide-react';
import { api } from '../../services/api';

interface AdminAuthViewProps {
  needsSetup: boolean;
  onAuthenticated: () => void;
  onBack: () => void;
}

export const AdminAuthView: React.FC<AdminAuthViewProps> = ({
  needsSetup,
  onAuthenticated,
  onBack,
}) => {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (needsSetup) {
      if (password.trim().length < 6) {
        setError('Mật khẩu cần ít nhất 6 ký tự.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Mật khẩu xác nhận không khớp.');
        return;
      }
    }

    setLoading(true);
    try {
      if (needsSetup) {
        await api.setupAdminPassword(password.trim());
      } else {
        await api.loginAdmin(password);
      }
      onAuthenticated();
    } catch (err: any) {
      setError(err.message || 'Đăng nhập thất bại.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[100dvh] flex-col items-center justify-center px-5 py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-pine w-full max-w-md rounded-3xl p-8 shadow-gold-lg"
      >
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-champagne-300/35 bg-wine-800/70 text-champagne-200 shadow-gold">
          {needsSetup ? <ShieldCheck className="h-7 w-7" /> : <Lock className="h-7 w-7" />}
        </div>

        <h1 className="gold-shimmer text-center font-serif text-3xl font-semibold">
          {needsSetup ? 'Thiết lập Quản trị' : 'Đăng nhập Quản trị'}
        </h1>
        <p className="mt-2 text-center text-xs leading-relaxed text-snow-200/70">
          {needsSetup
            ? 'Tạo mật khẩu bảo mật lần đầu để chỉ mình bạn có thể tải ảnh, nhạc và chỉnh sửa món quà.'
            : 'Nhập mật khẩu quản trị để chỉnh sửa nội dung, ảnh kỷ niệm, cây thông và mã QR.'}
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="admin-password" className="admin-label">
              {needsSetup ? 'Mật khẩu quản trị mới' : 'Mật khẩu'}
            </label>
            <input
              id="admin-password"
              type="password"
              required
              autoFocus
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={needsSetup ? 'Ít nhất 6 ký tự...' : 'Nhập mật khẩu...'}
              className="admin-input"
            />
          </div>

          {needsSetup && (
            <div>
              <label htmlFor="admin-password-confirm" className="admin-label">
                Xác nhận mật khẩu
              </label>
              <input
                id="admin-password-confirm"
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Nhập lại mật khẩu..."
                className="admin-input"
              />
            </div>
          )}

          {error && (
            <div className="rounded-xl border border-wine-500/50 bg-wine-900/60 px-3.5 py-2.5 text-xs text-snow-100">
              {error}
            </div>
          )}

          <button type="submit" disabled={loading} className="btn-gold w-full py-3">
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            <span>{needsSetup ? 'Tạo mật khẩu & Bắt đầu' : 'Đăng nhập'}</span>
          </button>
        </form>

        <button
          type="button"
          onClick={onBack}
          className="mt-5 flex w-full items-center justify-center gap-1.5 text-xs text-champagne-200/70 transition hover:text-champagne-100"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Quay lại trang món quà</span>
        </button>
      </motion.div>
    </div>
  );
};
