import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Eye,
  Heart,
  Loader2,
  LogOut,
  Music2,
  Plus,
  Rocket,
  Save,
  Settings,
  Trash2,
  TreePine,
  User,
} from 'lucide-react';
import type { GiftBoxItem, GiftData } from '../types/gift';
import { api } from '../services/api';
import { AdminAuthView } from '../components/admin/AdminAuthView';
import { AdminPhotosTab } from '../components/admin/AdminPhotosTab';
import { AdminTreeTab } from '../components/admin/AdminTreeTab';
import { AdminMusicTab } from '../components/admin/AdminMusicTab';
import { AdminSettingsTab } from '../components/admin/AdminSettingsTab';

type TabId = 'info' | 'photos' | 'tree' | 'music' | 'settings';

interface AdminPageProps {
  onBackToSite: () => void;
  onPreviewDraft: (draft: GiftData) => void;
}

const TABS: Array<{ id: TabId; label: string; icon: React.ReactNode }> = [
  { id: 'info', label: 'A. Thông tin & Lời chúc', icon: <User className="h-4 w-4" /> },
  { id: 'photos', label: 'B. Ảnh Trái tim', icon: <Heart className="h-4 w-4" /> },
  { id: 'tree', label: 'C. Cây thông Noel', icon: <TreePine className="h-4 w-4" /> },
  { id: 'music', label: 'D. Âm nhạc', icon: <Music2 className="h-4 w-4" /> },
  { id: 'settings', label: 'E. Công khai & QR', icon: <Settings className="h-4 w-4" /> },
];

export const AdminPage: React.FC<AdminPageProps> = ({ onBackToSite, onPreviewDraft }) => {
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [needsSetup, setNeedsSetup] = useState(false);

  const [draft, setDraft] = useState<GiftData | null>(null);
  const [activeTab, setActiveTab] = useState<TabId>('info');
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);

  const notify = (msg: string, type: 'success' | 'error' = 'success') => {
    setToast({ msg, type });
    window.setTimeout(() => setToast(null), 3600);
  };

  const loadSession = async () => {
    setCheckingAuth(true);
    try {
      const session = await api.getAdminSession();
      setNeedsSetup(session.needsSetup);
      setAuthenticated(session.authenticated);
      if (session.authenticated) {
        const res = await api.getAdminGift();
        setDraft(res.draft);
        setDirty(false);
      }
    } catch (err: any) {
      notify(err.message || 'Không thể kết nối máy chủ.', 'error');
    } finally {
      setCheckingAuth(false);
    }
  };

  useEffect(() => {
    loadSession();
  }, []);

  const updateLocal = (updater: (prev: GiftData) => GiftData) => {
    setDraft((prev) => {
      if (!prev) return prev;
      setDirty(true);
      return updater(prev);
    });
  };

  const handleSave = async () => {
    if (!draft) return;
    setSaving(true);
    try {
      const res = await api.updateDraft(draft);
      setDraft(res.draft);
      setDirty(false);
      notify('Đã lưu toàn bộ thay đổi vào bản nháp!');
    } catch (err: any) {
      notify(err.message || 'Lưu thất bại.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handlePublish = async () => {
    if (!draft) return;
    setPublishing(true);
    try {
      await api.updateDraft(draft);
      const res = await api.publish();
      setDraft(res.draft);
      setDirty(false);
      notify('Đã công khai website! Người nhận giờ đã thấy phiên bản mới nhất ✨');
    } catch (err: any) {
      notify(err.message || 'Công khai thất bại.', 'error');
    } finally {
      setPublishing(false);
    }
  };

  const handleLogout = async () => {
    await api.logoutAdmin();
    setAuthenticated(false);
    setDraft(null);
  };

  const addGiftBox = () => {
    updateLocal((d) => {
      const next: GiftBoxItem = {
        id: `gift-${Date.now()}`,
        label: `Món quà nhỏ #${d.tree.giftBoxes.length + 1}`,
        title: 'Lời chúc bất ngờ',
        message: 'Viết lời chúc yêu thương của bạn tại đây...',
        color: '#8f1d32',
        ribbonColor: '#e8c882',
      };
      return { ...d, tree: { ...d.tree, giftBoxes: [...d.tree.giftBoxes, next] } };
    });
  };

  const updateGiftBox = (id: string, patch: Partial<GiftBoxItem>) => {
    updateLocal((d) => ({
      ...d,
      tree: {
        ...d.tree,
        giftBoxes: d.tree.giftBoxes.map((b) => (b.id === id ? { ...b, ...patch } : b)),
      },
    }));
  };

  const removeGiftBox = (id: string) => {
    updateLocal((d) => ({
      ...d,
      tree: { ...d.tree, giftBoxes: d.tree.giftBoxes.filter((b) => b.id !== id) },
    }));
  };

  if (checkingAuth) {
    return (
      <div className="flex min-h-[100dvh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-champagne-300" />
      </div>
    );
  }

  if (!authenticated) {
    return (
      <AdminAuthView
        needsSetup={needsSetup}
        onAuthenticated={loadSession}
        onBack={onBackToSite}
      />
    );
  }

  if (!draft) return null;

  return (
    <div className="min-h-[100dvh] pb-16">
      {/* Sticky Top Admin Header */}
      <header className="sticky top-0 z-40 border-b border-champagne-300/20 bg-pine-950/90 backdrop-blur-lg">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBackToSite}
              className="btn-ghost px-3 py-1.5 text-[11px]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Trang quà</span>
            </button>
            <div>
              <h1 className="font-serif text-xl font-semibold text-champagne-100 sm:text-2xl">
                Bảng Quản Trị Quà Tặng
              </h1>
              <p className="text-[10px] tracking-wider text-champagne-200/70">
                {dirty ? 'Có thay đổi chưa lưu' : 'Đã đồng bộ dữ liệu'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onPreviewDraft(draft)}
              className="btn-ghost py-1.5 text-[11px]"
            >
              <Eye className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Xem trước</span>
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={handleSave}
              className="btn-ghost border-champagne-300/45 py-1.5 text-[11px]"
            >
              <Save className="h-3.5 w-3.5" />
              <span>{saving ? 'Đang lưu...' : 'Lưu thay đổi'}</span>
            </button>
            <button
              type="button"
              disabled={publishing}
              onClick={handlePublish}
              className="btn-gold px-4 py-1.5 text-[11px]"
            >
              <Rocket className="h-3.5 w-3.5" />
              <span>{publishing ? 'Đang xuất...' : 'Công khai'}</span>
            </button>
            <button
              type="button"
              onClick={handleLogout}
              title="Đăng xuất"
              aria-label="Đăng xuất"
              className="rounded-full border border-champagne-300/20 p-2 text-champagne-200/75 hover:bg-wine-900/60 hover:text-snow-50"
            >
              <LogOut className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="mx-auto flex max-w-7xl gap-1.5 overflow-x-auto px-4 pb-2.5 sm:px-6">
          {TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-xs font-medium transition ${
                  active
                    ? 'bg-gradient-to-r from-champagne-300 to-champagne-200 text-pine-950 shadow-gold'
                    : 'border border-champagne-300/15 bg-pine-900/55 text-champagne-100/80 hover:border-champagne-300/40'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </header>

      {/* Main Content Area */}
      <main className="mx-auto max-w-7xl px-4 pt-6 sm:px-6">
        {activeTab === 'info' && (
          <div className="mx-auto max-w-4xl space-y-6">
            {/* Core Personal Info */}
            <div className="glass-pine rounded-3xl p-6">
              <h3 className="font-serif text-2xl font-semibold text-champagne-100">
                Thông tin cơ bản
              </h3>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="admin-label">Tên người nhận</label>
                  <input
                    className="admin-input"
                    value={draft.recipientName}
                    onChange={(e) =>
                      updateLocal((d) => ({ ...d, recipientName: e.target.value }))
                    }
                  />
                </div>
                <div>
                  <label className="admin-label">Chữ ký người gửi</label>
                  <input
                    className="admin-input"
                    value={draft.senderName}
                    onChange={(e) =>
                      updateLocal((d) => ({ ...d, senderName: e.target.value }))
                    }
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="admin-label">Tiêu đề tab trình duyệt (Site Title)</label>
                  <input
                    className="admin-input"
                    value={draft.siteTitle}
                    onChange={(e) =>
                      updateLocal((d) => ({ ...d, siteTitle: e.target.value }))
                    }
                  />
                </div>
              </div>
            </div>

            {/* Hero Intro Screen */}
            <div className="glass-pine rounded-3xl p-6">
              <h3 className="font-serif text-2xl font-semibold text-champagne-100">
                Màn hình mở đầu (Open Your Surprise)
              </h3>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="admin-label">Tiêu đề dòng 1</label>
                  <input
                    className="admin-input"
                    value={draft.hero.titleLine1}
                    onChange={(e) =>
                      updateLocal((d) => ({
                        ...d,
                        hero: { ...d.hero, titleLine1: e.target.value },
                      }))
                    }
                  />
                </div>
                <div>
                  <label className="admin-label">Tiêu đề dòng 2</label>
                  <input
                    className="admin-input"
                    value={draft.hero.titleLine2}
                    onChange={(e) =>
                      updateLocal((d) => ({
                        ...d,
                        hero: { ...d.hero, titleLine2: e.target.value },
                      }))
                    }
                  />
                </div>
                <div>
                  <label className="admin-label">Dòng phụ</label>
                  <input
                    className="admin-input"
                    value={draft.hero.subtitle}
                    onChange={(e) =>
                      updateLocal((d) => ({
                        ...d,
                        hero: { ...d.hero, subtitle: e.target.value },
                      }))
                    }
                  />
                </div>
                <div>
                  <label className="admin-label">Chữ trên nút mở quà</label>
                  <input
                    className="admin-input"
                    value={draft.hero.buttonText}
                    onChange={(e) =>
                      updateLocal((d) => ({
                        ...d,
                        hero: { ...d.hero, buttonText: e.target.value },
                      }))
                    }
                  />
                </div>
              </div>
            </div>

            {/* Birthday Wishes */}
            <div className="glass-pine rounded-3xl p-6">
              <h3 className="font-serif text-2xl font-semibold text-champagne-100">
                Lời chúc sinh nhật (Happy Birthday)
              </h3>
              <div className="mt-4 space-y-4">
                <div>
                  <label className="admin-label">
                    Tiêu đề (dùng [TÊN NGƯỜI NHẬN] để tự chèn tên)
                  </label>
                  <input
                    className="admin-input"
                    value={draft.birthday.titleTemplate}
                    onChange={(e) =>
                      updateLocal((d) => ({
                        ...d,
                        birthday: { ...d.birthday, titleTemplate: e.target.value },
                      }))
                    }
                  />
                </div>
                <div>
                  <label className="admin-label">Nội dung lời chúc (giữ nguyên xuống dòng)</label>
                  <textarea
                    rows={8}
                    className="admin-input leading-relaxed"
                    value={draft.birthday.message}
                    onChange={(e) =>
                      updateLocal((d) => ({
                        ...d,
                        birthday: { ...d.birthday, message: e.target.value },
                      }))
                    }
                  />
                </div>
                <div className="flex flex-wrap items-center gap-6">
                  <label className="flex items-center gap-2 text-xs text-champagne-200">
                    <span>Màu chữ lời chúc:</span>
                    <input
                      type="color"
                      value={draft.birthday.textColor}
                      onChange={(e) =>
                        updateLocal((d) => ({
                          ...d,
                          birthday: { ...d.birthday, textColor: e.target.value },
                        }))
                      }
                      className="h-8 w-10 cursor-pointer rounded border border-champagne-300/30 bg-transparent"
                    />
                  </label>
                  <label className="flex items-center gap-2 text-xs text-champagne-200">
                    <span>Màu tiêu đề:</span>
                    <input
                      type="color"
                      value={draft.birthday.accentColor}
                      onChange={(e) =>
                        updateLocal((d) => ({
                          ...d,
                          birthday: { ...d.birthday, accentColor: e.target.value },
                        }))
                      }
                      className="h-8 w-10 cursor-pointer rounded border border-champagne-300/30 bg-transparent"
                    />
                  </label>
                  <label className="flex cursor-pointer items-center gap-2 text-xs text-champagne-200">
                    <input
                      type="checkbox"
                      checked={draft.birthday.showCake}
                      onChange={(e) =>
                        updateLocal((d) => ({
                          ...d,
                          birthday: { ...d.birthday, showCake: e.target.checked },
                        }))
                      }
                      className="accent-champagne-300"
                    />
                    <span>Hiển thị bánh sinh nhật &amp; nến</span>
                  </label>
                </div>
              </div>
            </div>

            {/* Gift Box Surprise Wishes Under the Tree */}
            <div className="glass-pine rounded-3xl p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-serif text-2xl font-semibold text-champagne-100">
                    Hộp quà bất ngờ dưới cây thông
                  </h3>
                  <p className="text-xs text-snow-200/65">
                    Mỗi hộp quà khi người nhận bấm sẽ mở ra một lời chúc riêng.
                  </p>
                </div>
                <button type="button" onClick={addGiftBox} className="btn-ghost py-1.5 text-xs">
                  <Plus className="h-4 w-4" />
                  <span>Thêm hộp quà</span>
                </button>
              </div>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {draft.tree.giftBoxes.map((box) => (
                  <div
                    key={box.id}
                    className="space-y-2.5 rounded-2xl border border-champagne-300/20 bg-pine-950/55 p-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <input
                        className="admin-input py-1.5 text-xs font-semibold"
                        value={box.label}
                        onChange={(e) => updateGiftBox(box.id, { label: e.target.value })}
                        placeholder="Tên hộp quà"
                      />
                      <button
                        type="button"
                        onClick={() => removeGiftBox(box.id)}
                        className="rounded-lg border border-wine-500/40 p-1.5 text-snow-100 hover:bg-wine-700"
                        aria-label="Xóa hộp quà"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <input
                      className="admin-input py-1.5 text-xs"
                      value={box.title}
                      onChange={(e) => updateGiftBox(box.id, { title: e.target.value })}
                      placeholder="Tiêu đề lời chúc"
                    />
                    <textarea
                      rows={3}
                      className="admin-input py-1.5 text-xs"
                      value={box.message}
                      onChange={(e) => updateGiftBox(box.id, { message: e.target.value })}
                      placeholder="Nội dung lời chúc bên trong hộp quà..."
                    />
                    <div className="flex items-center gap-4 text-[11px] text-champagne-200/80">
                      <label className="flex items-center gap-1.5">
                        Màu hộp
                        <input
                          type="color"
                          value={box.color}
                          onChange={(e) => updateGiftBox(box.id, { color: e.target.value })}
                          className="h-6 w-7 cursor-pointer rounded bg-transparent"
                        />
                      </label>
                      <label className="flex items-center gap-1.5">
                        Dây ruy băng
                        <input
                          type="color"
                          value={box.ribbonColor}
                          onChange={(e) =>
                            updateGiftBox(box.id, { ribbonColor: e.target.value })
                          }
                          className="h-6 w-7 cursor-pointer rounded bg-transparent"
                        />
                      </label>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Ending Screen */}
            <div className="glass-pine rounded-3xl p-6">
              <h3 className="font-serif text-2xl font-semibold text-champagne-100">
                Màn hình kết thúc (With Love)
              </h3>
              <div className="mt-4 space-y-4">
                <div>
                  <label className="admin-label">Tiêu đề kết thúc</label>
                  <input
                    className="admin-input"
                    value={draft.ending.title}
                    onChange={(e) =>
                      updateLocal((d) => ({
                        ...d,
                        ending: { ...d.ending, title: e.target.value },
                      }))
                    }
                  />
                </div>
                <div>
                  <label className="admin-label">Thông điệp 1</label>
                  <textarea
                    rows={2}
                    className="admin-input"
                    value={draft.ending.line1}
                    onChange={(e) =>
                      updateLocal((d) => ({
                        ...d,
                        ending: { ...d.ending, line1: e.target.value },
                      }))
                    }
                  />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="admin-label">Thông điệp 2</label>
                    <input
                      className="admin-input"
                      value={draft.ending.line2}
                      onChange={(e) =>
                        updateLocal((d) => ({
                          ...d,
                          ending: { ...d.ending, line2: e.target.value },
                        }))
                      }
                    />
                  </div>
                  <div>
                    <label className="admin-label">Chữ nút xem lại</label>
                    <input
                      className="admin-input"
                      value={draft.ending.replayText}
                      onChange={(e) =>
                        updateLocal((d) => ({
                          ...d,
                          ending: { ...d.ending, replayText: e.target.value },
                        }))
                      }
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'photos' && (
          <AdminPhotosTab
            title={draft.photoHeart.title}
            subtitle={draft.photoHeart.subtitle}
            photos={draft.photoHeart.photos}
            onChangeTitleSubtitle={(title, subtitle) =>
              updateLocal((d) => ({
                ...d,
                photoHeart: { ...d.photoHeart, title, subtitle },
              }))
            }
            onPhotosUpdated={(photos) =>
              setDraft((prev) =>
                prev ? { ...prev, photoHeart: { ...prev.photoHeart, photos } } : prev
              )
            }
            onNotify={notify}
          />
        )}

        {activeTab === 'tree' && (
          <AdminTreeTab
            tree={draft.tree}
            onChangeTree={(tree) => updateLocal((d) => ({ ...d, tree }))}
            onNotify={notify}
          />
        )}

        {activeTab === 'music' && (
          <AdminMusicTab
            music={draft.music}
            onChangeMusic={(music) => updateLocal((d) => ({ ...d, music }))}
            onNotify={notify}
          />
        )}

        {activeTab === 'settings' && (
          <AdminSettingsTab
            gift={draft}
            onChangeGift={(patch) => updateLocal((d) => ({ ...d, ...patch }))}
            onPreview={() => onPreviewDraft(draft)}
            onPublish={handlePublish}
            publishing={publishing}
            onNotify={notify}
          />
        )}
      </main>

      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-full border px-5 py-2.5 text-xs font-medium shadow-2xl backdrop-blur-md ${
            toast.type === 'error'
              ? 'border-wine-500/60 bg-wine-900/95 text-snow-50'
              : 'border-champagne-300/55 bg-pine-900/95 text-champagne-100'
          }`}
        >
          {toast.msg}
        </div>
      )}
    </div>
  );
};
