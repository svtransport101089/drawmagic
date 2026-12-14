export type PlanTier = 'free' | 'pro' | 'creator' | 'school';
export type UserRole = 'member' | 'teacher' | 'admin';

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  bio?: string;
  role: UserRole;
  planTier: PlanTier;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface UserSettings {
  uid: string;
  theme: 'light' | 'dark' | 'system';
  gridDefault: boolean;
  defaultCanvasWidth: number;
  defaultCanvasHeight: number;
  autosaveEnabled: boolean;
  updatedAt?: unknown;
}

export interface UserFavorite {
  id: string;
  userId: string;
  itemId: string;
  itemType: 'template' | 'gallery';
  title: string;
  createdAt?: unknown;
}

export interface AppSettings {
  siteName: string;
  tagline: string;
  allowRegistrations: boolean;
  announcement?: string;
  updatedAt?: unknown;
}

export interface TemplateMetadataDoc {
  id: string;
  title: string;
  category: string;
  kind: 'drawing' | 'colouring' | 'gallery';
  description?: string;
  isActive: boolean;
  sortOrder: number;
}

export interface CategoryDoc {
  id: string;
  name: string;
  slug: string;
  scope: 'template' | 'colouring' | 'gallery';
  isActive: boolean;
  sortOrder: number;
}

export interface LayerSnapshot {
  id: string;
  name: string;
  visible: boolean;
  dataUrl: string;
}

export type CanvasBackgroundMode = 'white' | 'transparent' | 'color';

export interface SavedDrawingProject {
  id: string;
  title: string;
  kind: 'drawing' | 'colouring';
  width: number;
  height: number;
  backgroundMode: CanvasBackgroundMode;
  backgroundColor: string;
  layers: LayerSnapshot[];
  overlaySvg?: string;
  thumbnailDataUrl: string;
  templateId?: string;
  createdAt: number;
  updatedAt: number;
}

export interface CatalogTemplate {
  id: string;
  title: string;
  category: string;
  kind: 'drawing' | 'colouring';
  description: string;
  width: number;
  height: number;
  imageUrl?: string;
  svgMarkup?: string;
  accentColor: string;
}

export interface GalleryArtwork {
  id: string;
  title: string;
  artist: string;
  category: string;
  description: string;
  imageUrl?: string;
  svgMarkup?: string;
  dimensions: string;
}
