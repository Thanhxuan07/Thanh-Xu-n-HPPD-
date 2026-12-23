import React, { useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ImagePlus,
  Loader2,
  RefreshCw,
  Trash2,
  Upload,
  Heart,
} from 'lucide-react';
import type { PhotoItem } from '../../types/gift';
import { api } from '../../services/api';
import { PhotoHeartStage } from '../PhotoHeartStage';

interface AdminPhotosTabProps {
  title: string;
  subtitle: string;
  photos: PhotoItem[];
  onChangeTitleSubtitle: (title: string, subtitle: string) => void;
  onPhotosUpdated: (photos: PhotoItem[]) => void;
  onNotify: (msg: string, type?: 'success' | 'error') => void;
}

export const AdminPhotosTab: React.FC<AdminPhotosTabProps> = ({
  title,
  subtitle,
  photos,
  onChangeTitleSubtitle,
  onPhotosUpdated,
  onNotify,
}) => {
  const [uploading, setUploading] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const uploadRef = useRef<HTMLInputElement | null>(null);
  const replaceRef = useRef<HTMLInputElement | null>(null);
  const [replaceTargetId, setReplaceTargetId] = useState<string | null>(null);

  const handleUploadFiles = async (fileList: FileList | null) => {
    if (!fileList?.length) return;
    const files = Array.from(fileList);
    setUploading(true);
    try {
      const res = await api.uploadPhotos(files);
      onPhotosUpdated(res.photos);
      onNotify(`Đã tải lên ${files.length} ảnh và tự động ghép hình trái tim!`);
    } catch (err: any) {
      onNotify(err.message || 'Tải ảnh thất bại.', 'error');
    } finally {
      setUploading(false);
      if (uploadRef.current) uploadRef.current.value = '';
    }
  };

  const handleMove = async (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= photos.length) return;
    const reordered = [...photos];
    const [item] = reordered.splice(index, 1);
    reordered.splice(target, 0, item);
    onPhotosUpdated(reordered.map((p, i) => ({ ...p, order: i })));
    try {
      const res = await api.reorderPhotos(reordered.map((p) => p.id));
      onPhotosUpdated(res.photos);
    } catch (err: any) {
      onNotify(err.message || 'Không thể sắp xếp ảnh.', 'error');
    }
  };

  const handleSaveCaption = async (photo: PhotoItem) => {
    setBusyId(photo.id);
    try {
      const res = await api.updatePhoto(photo.id, {
        title: photo.title,
        caption: photo.caption,
      });
      onPhotosUpdated(res.photos);
      onNotify('Đã lưu lời nhắn cho bức ảnh.');
    } catch (err: any) {
      onNotify(err.message || 'Lưu chú thích thất bại.', 'error');
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id: string) => {
    setBusyId(id);
    try {
      const res = await api.deletePhoto(id);
      onPhotosUpdated(res.photos);
      onNotify('Đã xóa ảnh và cập nhật lại hình trái tim.');
    } catch (err: any) {
      onNotify(err.message || 'Xóa ảnh thất bại.', 'error');
    } finally {
      setBusyId(null);
    }
  };

  const handleReplacePicked = async (file: File | undefined) => {
    if (!file || !replaceTargetId) return;
    setBusyId(replaceTargetId);
    try {
      const res = await api.replacePhoto(replaceTargetId, file);
      onPhotosUpdated(res.photos);
      onNotify('Đã thay thế ảnh thành công.');
    } catch (err: any) {
      onNotify(err.message || 'Thay ảnh thất bại.', 'error');
    } finally {
      setBusyId(null);
      setReplaceTargetId(null);
      if (replaceRef.current) replaceRef.current.value = '';
    }
  };

  const patchLocalPhoto = (id: string, field: 'title' | 'caption', value: string) => {
    onPhotosUpdated(photos.map((p) => (p.id === id ? { ...p, [field]: value } : p)));
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Left: Upload + Photo Management */}
      <div className="space-y-6 lg:col-span-7">
        {/* Heading text settings */}
        <div className="glass-pine rounded-3xl p-5 sm:p-6">
          <h3 className="font-serif text-2xl font-semibold text-champagne-100">
            Tiêu đề phần Trái tim Kỷ niệm
          </h3>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="admin-label">Tiêu đề chính</label>
              <input
                className="admin-input"
                value={title}
                onChange={(e) => onChangeTitleSubtitle(e.target.value, subtitle)}
              />
            </div>
            <div>
              <label className="admin-label">Dòng phụ</label>
              <input
                className="admin-input"
                value={subtitle}
                onChange={(e) => onChangeTitleSubtitle(title, e.target.value)}
              />
            </div>
          </div>
          <p className="mt-2 text-[11px] text-snow-200/55">
            Nhấn &ldquo;Lưu thay đổi&rdquo; ở thanh trên để lưu tiêu đề.
          </p>
        </div>

        {/* Multi-file Dropzone */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragOver(false);
            handleUploadFiles(e.dataTransfer.files);
          }}
          onClick={() => uploadRef.current?.click()}
          className={`flex cursor-pointer flex-col items-center justify-center rounded-3xl border-2 border-dashed p-8 text-center transition ${
            dragOver
              ? 'border-champagne-200 bg-champagne-300/15'
              : 'border-champagne-300/35 bg-pine-950/45 hover:border-champagne-200/70 hover:bg-pine-900/55'
          }`}
        >
          <input
            ref={uploadRef}
            type="file"
            multiple
            accept="image/png,image/jpeg,image/webp"
            className="hidden"
            onChange={(e) => handleUploadFiles(e.target.files)}
          />
          <input
            ref={replaceRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            className="hidden"
            onChange={(e) => handleReplacePicked(e.target.files?.[0])}
          />
          {uploading ? (
            <Loader2 className="h-9 w-9 animate-spin text-champagne-300" />
          ) : (
            <Upload className="h-9 w-9 text-champagne-300" />
          )}
          <p className="mt-3 text-sm font-semibold text-champagne-100">
            {uploading
              ? 'Đang tải ảnh lên...'
              : 'Kéo thả hoặc nhấn để tải nhiều ảnh cùng lúc'}
          </p>
          <p className="mt-1 text-xs text-snow-200/60">
            Hỗ trợ PNG, JPG, JPEG, WEBP (tối đa 15MB/ảnh, lên đến 40 ảnh/lần)
          </p>
        </div>

        {/* Uploaded photo cards */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-champagne-100">
              <Heart className="h-4 w-4 text-wine-500" />
              <span>Danh sách ảnh ({photos.length})</span>
            </h3>
            <button
              type="button"
              onClick={() => uploadRef.current?.click()}
              className="btn-ghost py-1.5 text-[11px]"
            >
              <ImagePlus className="h-3.5 w-3.5" />
              <span>Thêm ảnh</span>
            </button>
          </div>

          {photos.length === 0 ? (
            <div className="glass-pine rounded-2xl p-8 text-center text-sm text-snow-200/65">
              Chưa có ảnh nào. Hãy tải lên 6–30 bức ảnh để tạo hình trái tim thật lung linh!
            </div>
          ) : (
            <div className="space-y-3">
              {photos.map((photo, idx) => (
                <div
                  key={photo.id}
                  className="glass-pine flex flex-col gap-3 rounded-2xl p-3.5 sm:flex-row"
                >
                  <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl border border-champagne-300/25 bg-pine-950">
                    <img
                      src={photo.url}
                      alt={photo.title}
                      className="h-full w-full object-cover object-top"
                    />
                    <span className="absolute left-1 top-1 rounded-md bg-pine-950/80 px-1.5 py-0.5 text-[10px] font-semibold text-champagne-200">
                      #{idx + 1}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col gap-2">
                    <input
                      className="admin-input py-1.5 text-xs"
                      placeholder="Tiêu đề bức ảnh..."
                      value={photo.title}
                      onChange={(e) => patchLocalPhoto(photo.id, 'title', e.target.value)}
                    />
                    <textarea
                      rows={2}
                      className="admin-input py-1.5 text-xs"
                      placeholder="Lời nhắn riêng khi người nhận bấm xem ảnh này..."
                      value={photo.caption}
                      onChange={(e) => patchLocalPhoto(photo.id, 'caption', e.target.value)}
                    />
                    <div className="flex flex-wrap items-center gap-2 pt-0.5">
                      <button
                        type="button"
                        disabled={busyId === photo.id}
                        onClick={() => handleSaveCaption(photo)}
                        className="rounded-full bg-champagne-300/90 px-3 py-1 text-[11px] font-semibold text-pine-950 transition hover:bg-champagne-200 disabled:opacity-50"
                      >
                        {busyId === photo.id ? 'Đang lưu...' : 'Lưu chú thích'}
                      </button>
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => handleMove(idx, -1)}
                        aria-label="Chuyển lên"
                        className="rounded-full border border-champagne-300/25 p-1 text-champagne-100 hover:bg-pine-800 disabled:opacity-30"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === photos.length - 1}
                        onClick={() => handleMove(idx, 1)}
                        aria-label="Chuyển xuống"
                        className="rounded-full border border-champagne-300/25 p-1 text-champagne-100 hover:bg-pine-800 disabled:opacity-30"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setReplaceTargetId(photo.id);
                          replaceRef.current?.click();
                        }}
                        className="flex items-center gap-1 rounded-full border border-champagne-300/25 px-2.5 py-1 text-[11px] text-champagne-100 hover:bg-pine-800"
                      >
                        <RefreshCw className="h-3 w-3" />
                        <span>Thay ảnh</span>
                      </button>
                      <button
                        type="button"
                        disabled={busyId === photo.id}
                        onClick={() => handleDelete(photo.id)}
                        className="ml-auto flex items-center gap-1 rounded-full border border-wine-500/40 bg-wine-900/50 px-2.5 py-1 text-[11px] text-snow-100 hover:bg-wine-700"
                      >
                        <Trash2 className="h-3 w-3" />
                        <span>Xóa</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Right: Live Heart Preview */}
      <div className="lg:col-span-5">
        <div className="glass-pine sticky top-20 rounded-3xl p-4 sm:p-5">
          <div className="mb-2 text-center">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-champagne-300">
              Xem trước trực tiếp
            </p>
            <p className="mt-0.5 text-xs text-snow-200/65">
              Tự động sắp xếp lại mỗi khi bạn thêm, xóa hoặc đổi thứ tự ảnh.
            </p>
          </div>
          <PhotoHeartStage
            title={title}
            subtitle={subtitle}
            photos={photos}
            previewMode
          />
        </div>
      </div>
    </div>
  );
};
