import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import multer from 'multer';
import { fileURLToPath } from 'node:url';
import {
  checkLoginRateLimit,
  clearSessionCookie,
  createSessionToken,
  getOrCreateSessionSecret,
  getSessionCookieName,
  parseCookies,
  recordLoginFailure,
  resetLoginFailures,
  setSessionCookie,
  verifyPassword,
  verifySessionToken,
} from './auth.js';
import { createStore } from './store.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

const PORT = Number(process.env.PORT) || 3001;
const DATA_DIR = process.env.DATA_DIR
  ? path.resolve(process.env.DATA_DIR)
  : path.join(__dirname, 'data');
const UPLOADS_DIR = process.env.UPLOADS_DIR
  ? path.resolve(process.env.UPLOADS_DIR)
  : path.join(__dirname, 'uploads');
const SEED_DIR = path.join(__dirname, 'seed');
const DIST_DIR = path.join(ROOT_DIR, 'dist');

const SESSION_SECRET = getOrCreateSessionSecret(DATA_DIR);
const store = createStore({ dataDir: DATA_DIR, uploadsDir: UPLOADS_DIR, seedDir: SEED_DIR });

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);

// Basic security headers
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  next();
});

// Optional CORS for split frontend/backend hosting
if (process.env.CORS_ORIGIN) {
  const allowed = process.env.CORS_ORIGIN.split(',').map((s) => s.trim()).filter(Boolean);
  app.use((req, res, next) => {
    const origin = req.headers.origin;
    if (origin && allowed.includes(origin)) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Access-Control-Allow-Credentials', 'true');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    }
    if (req.method === 'OPTIONS') return res.sendStatus(204);
    next();
  });
}

app.use(express.json({ limit: '2mb' }));

// Helper to safely delete an uploaded file without path traversal
function safeDeleteUpload(urlPath) {
  if (!urlPath || typeof urlPath !== 'string') return;
  if (!urlPath.startsWith('/uploads/')) return;
  const filename = path.basename(urlPath);
  if (filename === 'christmas-tree-default.jpg') return; // preserve default seed image safely
  const fullPath = path.resolve(UPLOADS_DIR, filename);
  if (!fullPath.startsWith(UPLOADS_DIR + path.sep)) return;
  if (fs.existsSync(fullPath)) {
    try {
      fs.unlinkSync(fullPath);
    } catch (err) {
      console.warn('Could not delete file:', fullPath, err.message);
    }
  }
}

// MIME type helper for static uploads (including GLB/GLTF/M4A)
const EXTRA_MIME = {
  '.glb': 'model/gltf-binary',
  '.gltf': 'model/gltf+json',
  '.m4a': 'audio/mp4',
  '.ogg': 'audio/ogg',
  '.wav': 'audio/wav',
  '.mp3': 'audio/mpeg',
  '.webp': 'image/webp',
};

app.use(
  '/uploads',
  express.static(UPLOADS_DIR, {
    acceptRanges: true,
    maxAge: '7d',
    setHeaders: (res, filePath) => {
      const ext = path.extname(filePath).toLowerCase();
      if (EXTRA_MIME[ext]) {
        res.setHeader('Content-Type', EXTRA_MIME[ext]);
      }
      res.setHeader('X-Content-Type-Options', 'nosniff');
    },
  })
);

// Multer storage helper
function makeStorage(prefix) {
  return multer.diskStorage({
    destination: (_req, _file, cb) => {
      fs.mkdirSync(UPLOADS_DIR, { recursive: true });
      cb(null, UPLOADS_DIR);
    },
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname || '').toLowerCase().replace(/[^a-z0-9.]/g, '');
      const id = crypto.randomBytes(6).toString('hex');
      cb(null, `${prefix}-${Date.now()}-${id}${ext}`);
    },
  });
}

const IMAGE_EXTS = new Set(['.png', '.jpg', '.jpeg', '.webp']);
const IMAGE_MIMES = new Set(['image/png', 'image/jpeg', 'image/jpg', 'image/webp']);
const MODEL_EXTS = new Set(['.glb', '.gltf']);
const AUDIO_EXTS = new Set(['.mp3', '.wav', '.ogg', '.m4a']);
const AUDIO_MIMES = new Set([
  'audio/mpeg',
  'audio/mp3',
  'audio/wav',
  'audio/x-wav',
  'audio/wave',
  'audio/ogg',
  'audio/mp4',
  'audio/x-m4a',
  'audio/m4a',
  'audio/aac',
  'application/octet-stream', // some mobile browsers report this for .m4a
]);

const uploadPhotos = multer({
  storage: makeStorage('photo'),
  limits: { fileSize: 15 * 1024 * 1024, files: 40 },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (IMAGE_EXTS.has(ext) && IMAGE_MIMES.has(file.mimetype.toLowerCase())) {
      cb(null, true);
    } else {
      cb(new Error('Chỉ hỗ trợ ảnh định dạng PNG, JPG, JPEG hoặc WEBP (tối đa 15MB/ảnh).'));
    }
  },
});

const uploadTreeImage = multer({
  storage: makeStorage('tree-2d'),
  limits: { fileSize: 20 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (IMAGE_EXTS.has(ext) && IMAGE_MIMES.has(file.mimetype.toLowerCase())) {
      cb(null, true);
    } else {
      cb(new Error('Chỉ hỗ trợ ảnh cây thông PNG, JPG, JPEG hoặc WEBP (tối đa 20MB).'));
    }
  },
});

const uploadTreeModel = multer({
  storage: makeStorage('tree-3d'),
  limits: { fileSize: 50 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (MODEL_EXTS.has(ext)) {
      cb(null, true);
    } else {
      cb(new Error('Chỉ hỗ trợ mô hình 3D định dạng GLB hoặc GLTF (tối đa 50MB).'));
    }
  },
});

const uploadMusic = multer({
  storage: makeStorage('music'),
  limits: { fileSize: 30 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (AUDIO_EXTS.has(ext) && AUDIO_MIMES.has(file.mimetype.toLowerCase())) {
      cb(null, true);
    } else {
      cb(new Error('Chỉ hỗ trợ file nhạc MP3, WAV, OGG hoặc M4A (tối đa 30MB).'));
    }
  },
});

function fixOriginalFilename(name) {
  try {
    return Buffer.from(name, 'latin1').toString('utf8');
  } catch {
    return name;
  }
}

// Auth middleware
function requireAdmin(req, res, next) {
  const cookies = parseCookies(req.headers.cookie);
  const token = cookies[getSessionCookieName()];
  const auth = store.getAuth();
  if (!auth.passwordHash) {
    return res.status(401).json({ error: 'Chưa thiết lập mật khẩu quản trị.' });
  }
  const session = verifySessionToken(token, SESSION_SECRET, auth.passwordVersion);
  if (!session) {
    return res.status(401).json({ error: 'Phiên đăng nhập hết hạn hoặc chưa đăng nhập.' });
  }
  next();
}

// Sanitize text field
function sanitizeStr(value, maxLen = 5000) {
  if (typeof value !== 'string') return '';
  return value.replace(/\r\n/g, '\n').slice(0, maxLen);
}

// -------------------- PUBLIC ROUTES --------------------

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, timestamp: new Date().toISOString() });
});

app.get('/api/gift', (_req, res) => {
  res.json(store.getPublished());
});

// -------------------- AUTH ROUTES --------------------

app.get('/api/admin/session', (req, res) => {
  const auth = store.getAuth();
  const needsSetup = !auth.passwordHash;
  if (needsSetup) {
    return res.json({ authenticated: false, needsSetup: true });
  }
  const cookies = parseCookies(req.headers.cookie);
  const token = cookies[getSessionCookieName()];
  const session = verifySessionToken(token, SESSION_SECRET, auth.passwordVersion);
  return res.json({ authenticated: Boolean(session), needsSetup: false });
});

app.post('/api/admin/setup', (req, res) => {
  const auth = store.getAuth();
  if (auth.passwordHash) {
    return res.status(403).json({ error: 'Mật khẩu quản trị đã được thiết lập.' });
  }
  const password = String(req.body?.password || '').trim();
  if (password.length < 6) {
    return res.status(400).json({ error: 'Mật khẩu cần ít nhất 6 ký tự.' });
  }
  const nextAuth = store.setPassword(password);
  const token = createSessionToken(SESSION_SECRET, nextAuth.passwordVersion);
  setSessionCookie(res, token, req);
  res.json({ ok: true, authenticated: true });
});

app.post('/api/admin/login', (req, res) => {
  const ip = req.ip || req.socket?.remoteAddress || 'unknown';
  const rate = checkLoginRateLimit(ip);
  if (!rate.allowed) {
    return res.status(429).json({
      error: `Bạn đã thử sai quá nhiều lần. Vui lòng thử lại sau ${rate.waitSeconds} giây.`,
    });
  }

  const auth = store.getAuth();
  if (!auth.passwordHash) {
    return res.status(400).json({ error: 'Chưa thiết lập mật khẩu quản trị.' });
  }
  const password = String(req.body?.password || '');
  if (!verifyPassword(password, auth.passwordHash)) {
    recordLoginFailure(ip);
    return res.status(401).json({ error: 'Mật khẩu không chính xác.' });
  }
  resetLoginFailures(ip);
  const token = createSessionToken(SESSION_SECRET, auth.passwordVersion);
  setSessionCookie(res, token, req);
  res.json({ ok: true, authenticated: true });
});

app.post('/api/admin/logout', (_req, res) => {
  clearSessionCookie(res);
  res.json({ ok: true });
});

app.post('/api/admin/password', requireAdmin, (req, res) => {
  const currentPassword = String(req.body?.currentPassword || '');
  const newPassword = String(req.body?.newPassword || '').trim();
  const auth = store.getAuth();
  if (!verifyPassword(currentPassword, auth.passwordHash)) {
    return res.status(400).json({ error: 'Mật khẩu hiện tại không đúng.' });
  }
  if (newPassword.length < 6) {
    return res.status(400).json({ error: 'Mật khẩu mới cần ít nhất 6 ký tự.' });
  }
  const nextAuth = store.setPassword(newPassword);
  const token = createSessionToken(SESSION_SECRET, nextAuth.passwordVersion);
  setSessionCookie(res, token, req);
  res.json({ ok: true });
});

// -------------------- ADMIN DATA ROUTES --------------------

app.get('/api/admin/gift', requireAdmin, (_req, res) => {
  res.json({
    draft: store.getDraft(),
    published: store.getPublished(),
  });
});

app.put('/api/admin/gift', requireAdmin, (req, res) => {
  const body = req.body || {};
  const next = store.updateDraft((draft) => {
    if (body.siteTitle !== undefined) draft.siteTitle = sanitizeStr(body.siteTitle, 180);
    if (body.recipientName !== undefined) draft.recipientName = sanitizeStr(body.recipientName, 120);
    if (body.senderName !== undefined) draft.senderName = sanitizeStr(body.senderName, 120);
    if (body.publicUrl !== undefined) {
      draft.publicUrl = sanitizeStr(body.publicUrl, 300).trim().replace(/\/+$/, '');
    }
    if (body.qrCardTitle !== undefined) draft.qrCardTitle = sanitizeStr(body.qrCardTitle, 140);

    if (body.hero && typeof body.hero === 'object') {
      draft.hero = {
        ...draft.hero,
        titleLine1: sanitizeStr(body.hero.titleLine1 ?? draft.hero.titleLine1, 100),
        titleLine2: sanitizeStr(body.hero.titleLine2 ?? draft.hero.titleLine2, 100),
        subtitle: sanitizeStr(body.hero.subtitle ?? draft.hero.subtitle, 240),
        buttonText: sanitizeStr(body.hero.buttonText ?? draft.hero.buttonText, 80),
      };
    }

    if (body.photoHeart && typeof body.photoHeart === 'object') {
      draft.photoHeart.title = sanitizeStr(
        body.photoHeart.title ?? draft.photoHeart.title,
        140
      );
      draft.photoHeart.subtitle = sanitizeStr(
        body.photoHeart.subtitle ?? draft.photoHeart.subtitle,
        240
      );
    }

    if (body.tree && typeof body.tree === 'object') {
      const t = body.tree;
      if (t.title !== undefined) draft.tree.title = sanitizeStr(t.title, 160);
      if (t.mode === '2d' || t.mode === '3d') draft.tree.mode = t.mode;
      if (typeof t.scale === 'number') draft.tree.scale = Math.min(2.2, Math.max(0.4, t.scale));
      if (typeof t.offsetX === 'number') draft.tree.offsetX = Math.min(50, Math.max(-50, t.offsetX));
      if (typeof t.offsetY === 'number') draft.tree.offsetY = Math.min(50, Math.max(-50, t.offsetY));
      if (typeof t.glowIntensity === 'number') {
        draft.tree.glowIntensity = Math.min(1.5, Math.max(0, t.glowIntensity));
      }
      if (typeof t.autoRotate3d === 'boolean') draft.tree.autoRotate3d = t.autoRotate3d;
      if (t.decorations && typeof t.decorations === 'object') {
        draft.tree.decorations = {
          snow: Boolean(t.decorations.snow),
          lights: Boolean(t.decorations.lights),
          star: Boolean(t.decorations.star),
          ornaments: Boolean(t.decorations.ornaments),
          gifts: Boolean(t.decorations.gifts),
          glow: Boolean(t.decorations.glow),
          sparkles: Boolean(t.decorations.sparkles),
        };
      }
      if (Array.isArray(t.giftBoxes)) {
        draft.tree.giftBoxes = t.giftBoxes.slice(0, 12).map((box, idx) => ({
          id: sanitizeStr(box.id || `gift-${Date.now()}-${idx}`, 64),
          label: sanitizeStr(box.label || `Món quà #${idx + 1}`, 80),
          title: sanitizeStr(box.title || 'Lời chúc bất ngờ', 120),
          message: sanitizeStr(box.message || '', 1200),
          color: /^#[0-9a-fA-F]{6}$/.test(box.color || '') ? box.color : '#8f1d32',
          ribbonColor: /^#[0-9a-fA-F]{6}$/.test(box.ribbonColor || '')
            ? box.ribbonColor
            : '#e8c882',
        }));
      }
    }

    if (body.music && typeof body.music === 'object') {
      const m = body.music;
      if (m.activeTrackId === null || typeof m.activeTrackId === 'string') {
        const exists =
          m.activeTrackId === null ||
          draft.music.tracks.some((tr) => tr.id === m.activeTrackId);
        if (exists) draft.music.activeTrackId = m.activeTrackId;
      }
      if (typeof m.defaultVolume === 'number') {
        draft.music.defaultVolume = Math.min(1, Math.max(0, m.defaultVolume));
      }
      if (typeof m.startTime === 'number') {
        draft.music.startTime = Math.max(0, Math.floor(m.startTime));
      }
    }

    if (body.birthday && typeof body.birthday === 'object') {
      draft.birthday = {
        ...draft.birthday,
        titleTemplate: sanitizeStr(
          body.birthday.titleTemplate ?? draft.birthday.titleTemplate,
          160
        ),
        message: sanitizeStr(body.birthday.message ?? draft.birthday.message, 6000),
        textColor: /^#[0-9a-fA-F]{6}$/.test(body.birthday.textColor || '')
          ? body.birthday.textColor
          : draft.birthday.textColor,
        accentColor: /^#[0-9a-fA-F]{6}$/.test(body.birthday.accentColor || '')
          ? body.birthday.accentColor
          : draft.birthday.accentColor,
        showCake:
          typeof body.birthday.showCake === 'boolean'
            ? body.birthday.showCake
            : draft.birthday.showCake,
      };
    }

    if (body.ending && typeof body.ending === 'object') {
      draft.ending = {
        ...draft.ending,
        title: sanitizeStr(body.ending.title ?? draft.ending.title, 160),
        line1: sanitizeStr(body.ending.line1 ?? draft.ending.line1, 500),
        line2: sanitizeStr(body.ending.line2 ?? draft.ending.line2, 500),
        replayText: sanitizeStr(body.ending.replayText ?? draft.ending.replayText, 80),
      };
    }

    return draft;
  });

  res.json({ ok: true, draft: next });
});

app.post('/api/admin/publish', requireAdmin, (_req, res) => {
  const published = store.publishDraft();
  res.json({ ok: true, published, draft: store.getDraft() });
});

// -------------------- PHOTO ROUTES --------------------

app.post('/api/admin/photos', requireAdmin, uploadPhotos.array('photos', 40), (req, res) => {
  const files = req.files || [];
  if (!files.length) {
    return res.status(400).json({ error: 'Vui lòng chọn ít nhất một bức ảnh.' });
  }
  const draft = store.updateDraft((d) => {
    const startOrder = d.photoHeart.photos.length;
    const added = files.map((file, idx) => {
      const cleanName = fixOriginalFilename(file.originalname).replace(/\.[^/.]+$/, '');
      return {
        id: `photo-${Date.now()}-${crypto.randomBytes(4).toString('hex')}`,
        url: `/uploads/${file.filename}`,
        filename: file.filename,
        title: cleanName || `Kỷ niệm ${startOrder + idx + 1}`,
        caption: '',
        order: startOrder + idx,
        uploadedAt: new Date().toISOString(),
      };
    });
    d.photoHeart.photos.push(...added);
    return d;
  });
  store.syncDraftToPublishedIfLive();
  res.json({ ok: true, photos: draft.photoHeart.photos });
});

app.put('/api/admin/photos/reorder', requireAdmin, (req, res) => {
  const ids = req.body?.ids;
  if (!Array.isArray(ids)) {
    return res.status(400).json({ error: 'Danh sách thứ tự ảnh không hợp lệ.' });
  }
  const draft = store.updateDraft((d) => {
    const map = new Map(d.photoHeart.photos.map((p) => [p.id, p]));
    const ordered = [];
    ids.forEach((id, idx) => {
      const item = map.get(id);
      if (item) {
        ordered.push({ ...item, order: idx });
        map.delete(id);
      }
    });
    // Append any remaining items safely
    for (const item of map.values()) {
      ordered.push({ ...item, order: ordered.length });
    }
    d.photoHeart.photos = ordered;
    return d;
  });
  res.json({ ok: true, photos: draft.photoHeart.photos });
});

app.put('/api/admin/photos/:id', requireAdmin, (req, res) => {
  const { id } = req.params;
  let found = false;
  const draft = store.updateDraft((d) => {
    d.photoHeart.photos = d.photoHeart.photos.map((p) => {
      if (p.id !== id) return p;
      found = true;
      return {
        ...p,
        title: sanitizeStr(req.body?.title ?? p.title, 120),
        caption: sanitizeStr(req.body?.caption ?? p.caption, 600),
      };
    });
    return d;
  });
  if (!found) return res.status(404).json({ error: 'Không tìm thấy ảnh.' });
  res.json({ ok: true, photos: draft.photoHeart.photos });
});

app.post(
  '/api/admin/photos/:id/replace',
  requireAdmin,
  uploadPhotos.single('photo'),
  (req, res) => {
    const { id } = req.params;
    const file = req.file;
    if (!file) return res.status(400).json({ error: 'Vui lòng chọn ảnh thay thế.' });
    let oldUrl = null;
    const draft = store.updateDraft((d) => {
      d.photoHeart.photos = d.photoHeart.photos.map((p) => {
        if (p.id !== id) return p;
        oldUrl = p.url;
        return {
          ...p,
          url: `/uploads/${file.filename}`,
          filename: file.filename,
          uploadedAt: new Date().toISOString(),
        };
      });
      return d;
    });
    if (!oldUrl) {
      safeDeleteUpload(`/uploads/${file.filename}`);
      return res.status(404).json({ error: 'Không tìm thấy ảnh để thay thế.' });
    }
    safeDeleteUpload(oldUrl);
    store.syncDraftToPublishedIfLive();
    res.json({ ok: true, photos: draft.photoHeart.photos });
  }
);

app.delete('/api/admin/photos/:id', requireAdmin, (req, res) => {
  const { id } = req.params;
  let removedUrl = null;
  const draft = store.updateDraft((d) => {
    const target = d.photoHeart.photos.find((p) => p.id === id);
    if (target) {
      removedUrl = target.url;
      d.photoHeart.photos = d.photoHeart.photos
        .filter((p) => p.id !== id)
        .map((p, idx) => ({ ...p, order: idx }));
    }
    return d;
  });
  if (!removedUrl) return res.status(404).json({ error: 'Không tìm thấy ảnh.' });
  safeDeleteUpload(removedUrl);
  store.syncDraftToPublishedIfLive();
  res.json({ ok: true, photos: draft.photoHeart.photos });
});

// -------------------- CHRISTMAS TREE ROUTES --------------------

app.post(
  '/api/admin/tree/image',
  requireAdmin,
  uploadTreeImage.single('image'),
  (req, res) => {
    const file = req.file;
    if (!file) return res.status(400).json({ error: 'Vui lòng chọn ảnh cây thông.' });
    const oldUrl = store.getDraft().tree.imageUrl;
    const draft = store.updateDraft((d) => {
      d.tree.imageUrl = `/uploads/${file.filename}`;
      d.tree.imageName = fixOriginalFilename(file.originalname);
      d.tree.mode = '2d';
      return d;
    });
    if (oldUrl && oldUrl !== draft.tree.imageUrl) {
      safeDeleteUpload(oldUrl);
    }
    store.syncDraftToPublishedIfLive();
    res.json({ ok: true, tree: draft.tree });
  }
);

app.delete('/api/admin/tree/image', requireAdmin, (_req, res) => {
  const oldUrl = store.getDraft().tree.imageUrl;
  const draft = store.updateDraft((d) => {
    d.tree.imageUrl = null;
    d.tree.imageName = null;
    return d;
  });
  safeDeleteUpload(oldUrl);
  store.syncDraftToPublishedIfLive();
  res.json({ ok: true, tree: draft.tree });
});

app.post(
  '/api/admin/tree/model',
  requireAdmin,
  uploadTreeModel.single('model'),
  (req, res) => {
    const file = req.file;
    if (!file) return res.status(400).json({ error: 'Vui lòng chọn file GLB hoặc GLTF.' });
    const oldUrl = store.getDraft().tree.modelUrl;
    const draft = store.updateDraft((d) => {
      d.tree.modelUrl = `/uploads/${file.filename}`;
      d.tree.modelName = fixOriginalFilename(file.originalname);
      d.tree.mode = '3d';
      return d;
    });
    if (oldUrl && oldUrl !== draft.tree.modelUrl) {
      safeDeleteUpload(oldUrl);
    }
    store.syncDraftToPublishedIfLive();
    res.json({ ok: true, tree: draft.tree });
  }
);

app.delete('/api/admin/tree/model', requireAdmin, (_req, res) => {
  const oldUrl = store.getDraft().tree.modelUrl;
  const draft = store.updateDraft((d) => {
    d.tree.modelUrl = null;
    d.tree.modelName = null;
    if (d.tree.mode === '3d') d.tree.mode = '2d';
    return d;
  });
  safeDeleteUpload(oldUrl);
  store.syncDraftToPublishedIfLive();
  res.json({ ok: true, tree: draft.tree });
});

// -------------------- MUSIC ROUTES --------------------

app.post('/api/admin/music', requireAdmin, uploadMusic.single('audio'), (req, res) => {
  const file = req.file;
  if (!file) return res.status(400).json({ error: 'Vui lòng chọn file nhạc.' });
  const originalName = fixOriginalFilename(file.originalname);
  const trackTitle = originalName.replace(/\.[^/.]+$/, '');
  const draft = store.updateDraft((d) => {
    const track = {
      id: `track-${Date.now()}-${crypto.randomBytes(4).toString('hex')}`,
      url: `/uploads/${file.filename}`,
      filename: file.filename,
      name: sanitizeStr(trackTitle, 140) || 'Personal Song',
      originalName,
      size: file.size,
      uploadedAt: new Date().toISOString(),
    };
    d.music.tracks.push(track);
    d.music.activeTrackId = track.id;
    return d;
  });
  store.syncDraftToPublishedIfLive();
  res.json({ ok: true, music: draft.music });
});

app.delete('/api/admin/music/:id', requireAdmin, (req, res) => {
  const { id } = req.params;
  let removedUrl = null;
  const draft = store.updateDraft((d) => {
    const target = d.music.tracks.find((t) => t.id === id);
    if (!target) return d;
    removedUrl = target.url;
    d.music.tracks = d.music.tracks.filter((t) => t.id !== id);
    if (d.music.activeTrackId === id) {
      d.music.activeTrackId = d.music.tracks[0]?.id ?? null;
    }
    return d;
  });
  if (!removedUrl) return res.status(404).json({ error: 'Không tìm thấy bài nhạc.' });
  safeDeleteUpload(removedUrl);
  store.syncDraftToPublishedIfLive();
  res.json({ ok: true, music: draft.music });
});

// Error handler for Multer & unexpected errors
app.use((err, _req, res, _next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ error: 'Dung lượng file vượt quá giới hạn cho phép.' });
    }
    return res.status(400).json({ error: `Lỗi tải file: ${err.message}` });
  }
  if (err) {
    return res.status(400).json({ error: err.message || 'Đã có lỗi xảy ra.' });
  }
  res.status(500).json({ error: 'Lỗi máy chủ.' });
});

// Serve built SPA in production
if (fs.existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR));
  app.get('*', (req, res) => {
    if (req.path.startsWith('/api/') || req.path.startsWith('/uploads/')) {
      return res.status(404).json({ error: 'Not found' });
    }
    res.sendFile(path.join(DIST_DIR, 'index.html'));
  });
}

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Merry Christmas & Happy Birthday server running on http://localhost:${PORT}`);
  if (!store.getAuth().passwordHash) {
    console.log('First-time setup: open /admin in your browser to create your admin password.');
  }
});
