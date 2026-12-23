import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { createInitialGiftData } from './defaults.js';
import { hashPassword } from './auth.js';

export function createStore({ dataDir, uploadsDir, seedDir }) {
  const storePath = path.join(dataDir, 'store.json');
  fs.mkdirSync(dataDir, { recursive: true });
  fs.mkdirSync(uploadsDir, { recursive: true });

  // Ensure the user's exact uploaded Christmas tree image exists in uploadsDir
  const defaultTreeSeed = path.join(seedDir, 'christmas-tree.jpg');
  const defaultTreeTarget = path.join(uploadsDir, 'christmas-tree-default.jpg');
  if (fs.existsSync(defaultTreeSeed) && !fs.existsSync(defaultTreeTarget)) {
    fs.copyFileSync(defaultTreeSeed, defaultTreeTarget);
  }

  function loadInitialState() {
    if (fs.existsSync(storePath)) {
      try {
        const raw = fs.readFileSync(storePath, 'utf8');
        const parsed = JSON.parse(raw);
        if (parsed && parsed.draft && parsed.auth) {
          // Ensure env ADMIN_PASSWORD initializes if no password set yet
          if (!parsed.auth.passwordHash && process.env.ADMIN_PASSWORD?.trim()) {
            parsed.auth.passwordHash = hashPassword(process.env.ADMIN_PASSWORD.trim());
            parsed.auth.passwordVersion = crypto.randomBytes(6).toString('hex');
            writeAtomic(parsed);
          }
          return parsed;
        }
      } catch (err) {
        console.error('Failed to read store.json, creating backup & re-initializing:', err);
        try {
          fs.copyFileSync(storePath, `${storePath}.bak-${Date.now()}`);
        } catch {
          // ignore backup errors
        }
      }
    }

    const initialGift = createInitialGiftData();
    if (process.env.PUBLIC_URL?.trim()) {
      initialGift.publicUrl = process.env.PUBLIC_URL.trim().replace(/\/+$/, '');
    }
    const envPassword = process.env.ADMIN_PASSWORD?.trim();
    const state = {
      auth: {
        passwordHash: envPassword ? hashPassword(envPassword) : null,
        passwordVersion: crypto.randomBytes(6).toString('hex'),
        updatedAt: new Date().toISOString(),
      },
      draft: structuredClone(initialGift),
      published: structuredClone(initialGift),
    };
    writeAtomic(state);
    return state;
  }

  function writeAtomic(state) {
    const tmpPath = `${storePath}.${process.pid}.${Date.now()}.tmp`;
    fs.writeFileSync(tmpPath, JSON.stringify(state, null, 2), 'utf8');
    fs.renameSync(tmpPath, storePath);
  }

  let state = loadInitialState();

  return {
    getState() {
      return state;
    },
    getAuth() {
      return state.auth;
    },
    getDraft() {
      return state.draft;
    },
    getPublished() {
      return state.published;
    },
    setPassword(newPassword) {
      state.auth = {
        passwordHash: hashPassword(newPassword),
        passwordVersion: crypto.randomBytes(6).toString('hex'),
        updatedAt: new Date().toISOString(),
      };
      writeAtomic(state);
      return state.auth;
    },
    updateDraft(updater) {
      const next = typeof updater === 'function' ? updater(structuredClone(state.draft)) : updater;
      next.updatedAt = new Date().toISOString();
      state.draft = next;
      writeAtomic(state);
      return state.draft;
    },
    publishDraft() {
      const now = new Date().toISOString();
      state.draft.isPublished = true;
      state.draft.publishedAt = now;
      state.draft.updatedAt = now;
      state.published = structuredClone(state.draft);
      writeAtomic(state);
      return state.published;
    },
    syncDraftToPublishedIfLive() {
      // Used when uploading/deleting media files so media URLs never 404 on live view
      state.published = structuredClone(state.draft);
      state.published.publishedAt = new Date().toISOString();
      writeAtomic(state);
    },
  };
}
