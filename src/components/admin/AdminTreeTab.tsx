import React, { useRef, useState } from 'react';
import { Box, Image as ImageIcon, Loader2, Trash2, Upload } from 'lucide-react';
import type { TreeConfig, TreeDecorations } from '../../types/gift';
import { api } from '../../services/api';
import { ChristmasTreeStage } from '../ChristmasTreeStage';

interface AdminTreeTabProps {
  tree: TreeConfig;
  onChangeTree: (tree: TreeConfig) => void;
  onNotify: (msg: string, type?: 'success' | 'error') => void;
}

const DECOR_ITEMS: Array<{ key: keyof TreeDecorations; label: string }> = [
  { key: 'snow', label: 'Tuyết rơi' },
  { key: 'lights', label: 'Đèn LED nhấp nháy' },
  { key: 'star', label: 'Ngôi sao trên đỉnh' },
  { key: 'ornaments', label: 'Quả châu' },
  { key: 'gifts', label: 'Hộp quà dưới gốc cây' },
  { key: 'glow', label: 'Ánh sáng vàng' },
  { key: 'sparkles', label: 'Hạt lấp lánh' },
];

export const AdminTreeTab: React.FC<AdminTreeTabProps> = ({
  tree,
  onChangeTree,
  onNotify,
}) => {
  const [uploading2D, setUploading2D] = useState(false);
  const [uploading3D, setUploading3D] = useState(false);
  const imgRef = useRef<HTMLInputElement | null>(null);
  const modelRef = useRef<HTMLInputElement | null>(null);

  const handleUpload2D = async (file: File | undefined) => {
    if (!file) return;
    setUploading2D(true);
    try {
      const res = await api.uploadTreeImage(file);
      onChangeTree(res.tree);
      onNotify('Đã tải ảnh cây thông 2D thành công!');
    } catch (err: any) {
      onNotify(err.message || 'Tải ảnh cây thông thất bại.', 'error');
    } finally {
      setUploading2D(false);
      if (imgRef.current) imgRef.current.value = '';
    }
  };

  const handleDelete2D = async () => {
    try {
      const res = await api.deleteTreeImage();
      onChangeTree(res.tree);
      onNotify('Đã xóa ảnh cây thông 2D.');
    } catch (err: any) {
      onNotify(err.message || 'Xóa ảnh thất bại.', 'error');
    }
  };

  const handleUpload3D = async (file: File | undefined) => {
    if (!file) return;
    setUploading3D(true);
    try {
      const res = await api.uploadTreeModel(file);
      onChangeTree(res.tree);
      onNotify('Đã tải mô hình cây thông 3D và chuyển sang chế độ 3D!');
    } catch (err: any) {
      onNotify(err.message || 'Tải mô hình 3D thất bại.', 'error');
    } finally {
      setUploading3D(false);
      if (modelRef.current) modelRef.current.value = '';
    }
  };

  const handleDelete3D = async () => {
    try {
      const res = await api.deleteTreeModel();
      onChangeTree(res.tree);
      onNotify('Đã xóa mô hình 3D.');
    } catch (err: any) {
      onNotify(err.message || 'Xóa mô hình thất bại.', 'error');
    }
  };

  const toggleDecor = (key: keyof TreeDecorations) => {
    onChangeTree({
      ...tree,
      decorations: { ...tree.decorations, [key]: !tree.decorations[key] },
    });
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Left: Controls */}
      <div className="space-y-6 lg:col-span-7">
        {/* Title & Mode */}
        <div className="glass-pine rounded-3xl p-5 sm:p-6">
          <h3 className="font-serif text-2xl font-semibold text-champagne-100">
            Chế độ hiển thị &amp; Tiêu đề
          </h3>
          <div className="mt-4 space-y-4">
            <div>
              <label className="admin-label">Tiêu đề phần cây thông</label>
              <input
                className="admin-input"
                value={tree.title}
                onChange={(e) => onChangeTree({ ...tree, title: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => onChangeTree({ ...tree, mode: '2d' })}
                className={`flex flex-col items-center gap-1.5 rounded-2xl border p-4 text-center transition ${
                  tree.mode === '2d'
                    ? 'border-champagne-200 bg-champagne-300/15 text-champagne-100 shadow-gold'
                    : 'border-champagne-300/20 bg-pine-950/50 text-snow-200/70 hover:border-champagne-300/45'
                }`}
              >
                <ImageIcon className="h-5 w-5" />
                <span className="text-xs font-semibold">Ảnh 2D nguyên bản</span>
                <span className="text-[10px] opacity-70">PNG / JPG / WEBP</span>
              </button>
              <button
                type="button"
                onClick={() => onChangeTree({ ...tree, mode: '3d' })}
                className={`flex flex-col items-center gap-1.5 rounded-2xl border p-4 text-center transition ${
                  tree.mode === '3d'
                    ? 'border-champagne-200 bg-champagne-300/15 text-champagne-100 shadow-gold'
                    : 'border-champagne-300/20 bg-pine-950/50 text-snow-200/70 hover:border-champagne-300/45'
                }`}
              >
                <Box className="h-5 w-5" />
                <span className="text-xs font-semibold">Mô hình 3D xoay 360°</span>
                <span className="text-[10px] opacity-70">GLB / GLTF</span>
              </button>
            </div>
          </div>
        </div>

        {/* Upload 2D Tree Image */}
        <div className="glass-pine rounded-3xl p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="font-serif text-xl font-semibold text-champagne-100">
                1. Ảnh cây thông 2D (hỗ trợ nền trong suốt PNG)
              </h3>
              <p className="mt-1 text-xs text-snow-200/65">
                Hệ thống giữ nguyên ảnh bạn đã tải lên, tuyệt đối không tự thay bằng ảnh khác.
              </p>
            </div>
            <input
              ref={imgRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="hidden"
              onChange={(e) => handleUpload2D(e.target.files?.[0])}
            />
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={uploading2D}
                onClick={() => imgRef.current?.click()}
                className="btn-gold py-2 text-[11px]"
              >
                {uploading2D ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Upload className="h-3.5 w-3.5" />
                )}
                <span>{tree.imageUrl ? 'Thay ảnh' : 'Tải ảnh'}</span>
              </button>
              {tree.imageUrl && (
                <button
                  type="button"
                  onClick={handleDelete2D}
                  className="rounded-full border border-wine-500/40 bg-wine-900/50 p-2 text-snow-100 hover:bg-wine-700"
                  aria-label="Xóa ảnh cây thông"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
          {tree.imageName && (
            <p className="mt-2 text-xs text-champagne-200/80">File hiện tại: {tree.imageName}</p>
          )}
        </div>

        {/* Upload 3D GLB/GLTF Model */}
        <div className="glass-pine rounded-3xl p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="font-serif text-xl font-semibold text-champagne-100">
                2. Mô hình cây thông 3D (tùy chọn)
              </h3>
              <p className="mt-1 text-xs text-snow-200/65">
                Tải file GLB hoặc GLTF (tối đa 50MB) để người nhận có thể xoay thật 360°.
              </p>
            </div>
            <input
              ref={modelRef}
              type="file"
              accept=".glb,.gltf"
              className="hidden"
              onChange={(e) => handleUpload3D(e.target.files?.[0])}
            />
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={uploading3D}
                onClick={() => modelRef.current?.click()}
                className="btn-ghost py-2 text-[11px]"
              >
                {uploading3D ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Box className="h-3.5 w-3.5" />
                )}
                <span>{tree.modelUrl ? 'Thay file 3D' : 'Tải GLB/GLTF'}</span>
              </button>
              {tree.modelUrl && (
                <button
                  type="button"
                  onClick={handleDelete3D}
                  className="rounded-full border border-wine-500/40 bg-wine-900/50 p-2 text-snow-100 hover:bg-wine-700"
                  aria-label="Xóa mô hình 3D"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
          {tree.modelName && (
            <p className="mt-2 text-xs text-champagne-200/80">Mô hình hiện tại: {tree.modelName}</p>
          )}
          <label className="mt-3 flex cursor-pointer items-center gap-2 text-xs text-snow-200/80">
            <input
              type="checkbox"
              checked={tree.autoRotate3d}
              onChange={(e) => onChangeTree({ ...tree, autoRotate3d: e.target.checked })}
              className="accent-champagne-300"
            />
            <span>Tự động xoay chậm khi ở chế độ 3D (dừng khi người dùng chạm vào)</span>
          </label>
        </div>

        {/* Position, Scale, Glow sliders */}
        <div className="glass-pine rounded-3xl p-5 sm:p-6">
          <h3 className="font-serif text-xl font-semibold text-champagne-100">
            Căn chỉnh kích thước &amp; ánh sáng
          </h3>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <div className="mb-1 flex justify-between text-xs text-champagne-200">
                <span>Kích thước cây thông</span>
                <span>{Math.round(tree.scale * 100)}%</span>
              </div>
              <input
                type="range"
                min={0.6}
                max={1.5}
                step={0.02}
                value={tree.scale}
                onChange={(e) => onChangeTree({ ...tree, scale: parseFloat(e.target.value) })}
                className="gold-slider w-full"
              />
            </div>
            <div>
              <div className="mb-1 flex justify-between text-xs text-champagne-200">
                <span>Độ phát sáng vàng ấm</span>
                <span>{Math.round(tree.glowIntensity * 100)}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={1.4}
                step={0.05}
                value={tree.glowIntensity}
                onChange={(e) =>
                  onChangeTree({ ...tree, glowIntensity: parseFloat(e.target.value) })
                }
                className="gold-slider w-full"
              />
            </div>
            <div>
              <div className="mb-1 flex justify-between text-xs text-champagne-200">
                <span>Dịch ngang (X)</span>
                <span>{tree.offsetX}%</span>
              </div>
              <input
                type="range"
                min={-30}
                max={30}
                step={1}
                value={tree.offsetX}
                onChange={(e) => onChangeTree({ ...tree, offsetX: Number(e.target.value) })}
                className="gold-slider w-full"
              />
            </div>
            <div>
              <div className="mb-1 flex justify-between text-xs text-champagne-200">
                <span>Dịch dọc (Y)</span>
                <span>{tree.offsetY}%</span>
              </div>
              <input
                type="range"
                min={-30}
                max={30}
                step={1}
                value={tree.offsetY}
                onChange={(e) => onChangeTree({ ...tree, offsetY: Number(e.target.value) })}
                className="gold-slider w-full"
              />
            </div>
          </div>
        </div>

        {/* Decorations toggles */}
        <div className="glass-pine rounded-3xl p-5 sm:p-6">
          <h3 className="font-serif text-xl font-semibold text-champagne-100">
            Hiệu ứng trang trí xung quanh
          </h3>
          <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
            {DECOR_ITEMS.map((item) => {
              const active = tree.decorations[item.key];
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => toggleDecor(item.key)}
                  className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-xs transition ${
                    active
                      ? 'border-champagne-300/45 bg-champagne-300/12 text-champagne-100'
                      : 'border-champagne-300/15 bg-pine-950/45 text-snow-200/60'
                  }`}
                >
                  <span>{item.label}</span>
                  <span
                    className={`h-4 w-7 rounded-full p-0.5 transition ${
                      active ? 'bg-champagne-300' : 'bg-pine-700'
                    }`}
                  >
                    <span
                      className={`block h-3 w-3 rounded-full bg-pine-950 transition-transform ${
                        active ? 'translate-x-3' : 'translate-x-0'
                      }`}
                    />
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Right: Live preview */}
      <div className="lg:col-span-5">
        <div className="glass-pine sticky top-20 rounded-3xl p-4 sm:p-5">
          <p className="mb-2 text-center text-[11px] font-semibold uppercase tracking-[0.22em] text-champagne-300">
            Xem trước cây thông ({tree.mode.toUpperCase()})
          </p>
          <ChristmasTreeStage tree={tree} previewMode />
          <p className="mt-3 text-center text-[11px] text-snow-200/60">
            Nhấn &ldquo;Lưu thay đổi&rdquo; ở trên để lưu cấu hình kích thước và hiệu ứng.
          </p>
        </div>
      </div>
    </div>
  );
};
