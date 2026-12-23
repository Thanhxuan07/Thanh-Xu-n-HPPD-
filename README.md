# Merry Christmas & Happy Birthday — Digital Gift Web App

Website món quà kỹ thuật số tương tác dành cho Giáng sinh kết hợp Sinh nhật, xây dựng full-stack với **React + TypeScript + Vite + Tailwind CSS + Framer Motion + Three.js** ở Frontend và **Node.js + Express + Multer + Persistent JSON Store + Cookie Auth** ở Backend.

Ảnh cây thông Noel bạn đã tải lên đã được giữ nguyên và tích hợp sẵn làm ảnh mặc định tại `server/seed/christmas-tree.jpg` → `server/uploads/christmas-tree-default.jpg`.

---

## 1. Cấu trúc dự án

- `server/`
  - `index.js`: Express API server, phục vụ upload file (`PNG/JPG/WEBP`, `GLB/GLTF`, `MP3/WAV/OGG/M4A` hỗ trợ HTTP Range tua nhạc mượt trên điện thoại) và serve bản build frontend `dist/`.
  - `auth.js`: Mã hóa mật khẩu `scrypt` + salt ngẫu nhiên, signed HttpOnly cookie (`HMAC-SHA256`), chống brute-force đăng nhập.
  - `store.js` & `defaults.js`: Cơ sở dữ liệu lưu trữ bền vững (`server/data/store.json`), tự ghi atomic tránh hỏng dữ liệu, tách riêng bản nháp (`draft`) và bản công khai (`published`).
  - `seed/christmas-tree.jpg`: Ảnh cây thông Noel gốc bạn đã tải lên.
- `src/`
  - `pages/RecipientPage.tsx`: Trải nghiệm 5 chặng cho người nhận (`Open Your Surprise` → `Photo Heart` → `Christmas Tree 2D/3D` → `Happy Birthday` → `With Love`).
  - `pages/AdminPage.tsx`: Trang quản trị `/admin` với 5 tab A–E (Thông tin & Lời chúc, Ảnh Trái tim, Cây thông Noel, Âm nhạc, Công khai & QR).
  - `components/PhotoHeartStage.tsx` & `utils/heartLayout.ts`: Tự động ghép **mọi số lượng ảnh** thành hình trái tim đối xứng, hiệu ứng bay vào vị trí, hover glow và Lightbox vuốt/bấm mũi tên.
  - `components/ChristmasTreeStage.tsx` & `components/ChristmasTree3D.tsx`: Hỗ trợ 2 chế độ riêng biệt: **Ảnh 2D nguyên bản** (tilt/parallax nhẹ, zoom, tuyết rơi trước/sau, 7 lớp hiệu ứng trang trí) và **Mô hình 3D GLB/GLTF** (xoay thật 360° bằng Three.js).
  - `components/MusicPlayer.tsx`: Trình phát nhạc nổi tinh tế, không tự động phát trước khi tương tác, xuyên suốt mọi màn hình không reset.
  - `utils/qrCard.ts`: Tạo mã QR PNG độ phân giải cao và **Thiệp QR PNG** (*"SCAN ME FOR A LITTLE SURPRISE."*).
- `supabase-schema.sql`: Schema SQL & RLS tùy chọn nếu bạn muốn tách frontend lên Vercel/Netlify và dùng Supabase Database + Storage.
- `Dockerfile` & `render.yaml`: Cấu hình triển khai HTTPS công khai 1-click lên Render / Docker / VPS.

---

## 2. Hướng dẫn chạy trên máy tính

### Cách chuẩn (khuyên dùng)
Cài đặt [Node.js LTS](https://nodejs.org/) (phiên bản 20+ hoặc 22+), sau đó mở terminal trong thư mục dự án:

```bash
npm install
npm run build
npm start
```

Truy cập:
- Trang người nhận: `http://localhost:3001`
- Trang quản trị: `http://localhost:3001/admin`

### Chế độ phát triển (Hot Reload)
```bash
npm run dev:all
```
- Frontend Vite: `http://localhost:5173`
- Backend API: `http://localhost:3001`

### Lưu ý nhanh trên máy Windows hiện tại
Máy hiện đã có sẵn **Node.js v24** đi kèm Visual Studio tại:
```
C:\Program Files\Microsoft Visual Studio\18\Community\MSBuild\Microsoft\VisualStudio\NodeJs
```
Bạn có thể chạy nhanh bằng PowerShell:
```powershell
$env:PATH = "C:\Program Files\Microsoft Visual Studio\18\Community\MSBuild\Microsoft\VisualStudio\NodeJs;" + $env:PATH
npm start
```

---

## 3. Hướng dẫn sử dụng Trang quản trị (`/admin`)

1. **Thiết lập mật khẩu lần đầu:** Truy cập `/admin`, bạn sẽ được tạo mật khẩu bảo mật (tối thiểu 6 ký tự). Không có mật khẩu nào bị lưu cứng trong mã nguồn frontend. (Hoặc cấu hình `ADMIN_PASSWORD` trong file `.env`).
2. **Tab A – Thông tin & Lời chúc:** Chỉnh sửa tên người nhận, chữ ký người gửi, tiêu đề mở đầu, lời chúc sinh nhật (dùng `[TÊN NGƯỜI NHẬN]` để tự chèn tên), màu chữ/màu nhấn, bật tắt bánh sinh nhật, lời kết và **các hộp quà bất ngờ dưới gốc cây**.
3. **Tab B – Ảnh Trái tim:** Kéo thả/tải lên nhiều ảnh cùng lúc (`PNG/JPG/JPEG/WEBP`, tối đa 15MB/ảnh), đổi thứ tự lên/xuống, thay ảnh, xóa ảnh, thêm tiêu đề & lời nhắn riêng cho từng ảnh và xem trước trực tiếp hình trái tim bên phải.
4. **Tab C – Cây thông Noel:**
   - Chọn chế độ **Ảnh 2D nguyên bản** hoặc **Mô hình 3D xoay 360°**.
   - Tải/thay ảnh cây thông 2D (hỗ trợ PNG nền trong suốt) hoặc file 3D `.glb`/`.gltf` (tối đa 50MB).
   - Kéo thanh trượt chỉnh kích thước, vị trí X/Y, độ sáng vàng ấm và bật/tắt 7 hiệu ứng trang trí.
5. **Tab D – Âm nhạc:** Tải file nhạc cá nhân (`MP3/WAV/OGG/M4A`, tối đa 30MB), nghe thử, tua, chọn bài phát chính, chỉnh âm lượng mặc định và **thời điểm bắt đầu phát (giây)**.
6. **Tab E – Công khai & QR:**
   - Nhấn **Xem trước toàn bộ** để trải nghiệm bản nháp.
   - Nhấn **Công khai ngay** để cập nhật ra trang chính cho người nhận.
   - Nhập **URL HTTPS công khai** sau khi triển khai website, nhấn **Sao chép**, **Tải QR PNG** hoặc **Tải Thiệp QR PNG**.

---

## 4. Hướng dẫn triển khai HTTPS công khai & tạo QR thật

> **Quan trọng:** Không dùng QR trỏ tới `localhost` để gửi cho người nhận. Hãy triển khai website lên Internet trước để có đường link `https://...` thật, sau đó mới xuất QR từ tab **E. Công khai & QR**.

### Cách 1 (Khuyên dùng – Full-stack trọn gói trên Render.com)
1. Đưa thư mục dự án lên một repository GitHub cá nhân (private hoặc public — file `.gitignore` đã loại trừ `node_modules`, `.env`, dữ liệu riêng tư).
2. Đăng nhập [Render](https://render.com) → **New** → **Blueprint** → chọn repository của bạn (Render sẽ tự đọc `render.yaml`!).
3. Sau khi deploy, Render cấp cho bạn một URL HTTPS công khai (ví dụ `https://merry-christmas-happy-birthday-gift.onrender.com`).
4. Ổ đĩa bền vững (**Persistent Disk**) được mount tại `/var/data` giúp toàn bộ ảnh, nhạc, mô hình 3D và cấu hình **không bao giờ bị mất** khi restart hoặc redeploy.
5. Truy cập `https://<domain-của-bạn>/admin`, tạo mật khẩu quản trị, tải ảnh/nhạc, dán chính URL `https://<domain-của-bạn>` vào **Tab E → URL HTTPS công khai** rồi nhấn **Tải Thiệp QR PNG**.

### Cách 2 – Docker / VPS riêng (Railway, Fly.io, DigitalOcean, VPS)
```bash
docker build -t xmas-birthday-gift .
docker run -d -p 3001:3001 \
  -e SESSION_SECRET="chuoi-bi-mat-rat-dai-cua-ban" \
  -e DATA_DIR=/data/db \
  -e UPLOADS_DIR=/data/uploads \
  -v $(pwd)/persistent-data:/data \
  xmas-birthday-gift
```
Cấu hình reverse proxy Nginx/Caddy/Cloudflare để có HTTPS cho tên miền của bạn.

### Cách 3 – Tách Frontend (Vercel/Netlify) + Supabase
Nếu bạn muốn lưu toàn bộ ảnh/nhạc trên **Supabase Storage** và dữ liệu trên **Supabase Postgres**, file `supabase-schema.sql` đã chuẩn bị sẵn cấu trúc bảng, Row Level Security (chỉ admin đăng nhập mới được chỉnh sửa) và bucket `gift-media` để bạn áp dụng trực tiếp.
