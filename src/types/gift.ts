export interface PhotoItem {
  id: string;
  url: string;
  filename: string;
  title: string;
  caption: string;
  order: number;
  uploadedAt: string;
}

export interface GiftBoxItem {
  id: string;
  label: string;
  title: string;
  message: string;
  color: string;
  ribbonColor: string;
}

export interface TreeDecorations {
  snow: boolean;
  lights: boolean;
  star: boolean;
  ornaments: boolean;
  gifts: boolean;
  glow: boolean;
  sparkles: boolean;
}

export interface TreeConfig {
  title: string;
  mode: '2d' | '3d';
  imageUrl: string | null;
  imageName: string | null;
  modelUrl: string | null;
  modelName: string | null;
  scale: number;
  offsetX: number;
  offsetY: number;
  glowIntensity: number;
  autoRotate3d: boolean;
  decorations: TreeDecorations;
  giftBoxes: GiftBoxItem[];
}

export interface MusicTrack {
  id: string;
  url: string;
  filename: string;
  name: string;
  originalName: string;
  size: number;
  uploadedAt: string;
}

export interface MusicConfig {
  activeTrackId: string | null;
  tracks: MusicTrack[];
  defaultVolume: number;
  startTime: number;
}

export interface GiftData {
  siteTitle: string;
  recipientName: string;
  senderName: string;
  hero: {
    titleLine1: string;
    titleLine2: string;
    subtitle: string;
    buttonText: string;
  };
  photoHeart: {
    title: string;
    subtitle: string;
    photos: PhotoItem[];
  };
  tree: TreeConfig;
  music: MusicConfig;
  birthday: {
    titleTemplate: string;
    message: string;
    textColor: string;
    accentColor: string;
    showCake: boolean;
  };
  ending: {
    title: string;
    line1: string;
    line2: string;
    replayText: string;
  };
  publicUrl: string;
  qrCardTitle: string;
  isPublished: boolean;
  updatedAt: string;
  publishedAt: string;
}
