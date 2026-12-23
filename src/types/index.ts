import type { Lang } from '../lib/i18n';

export type FieldType = 'text' | 'textarea' | 'date' | 'select' | 'image' | 'markdown' | 'gallery' | 'number';

export type FieldValue = string | number | string[];

// Text shown in Marksman: one string, or one per interface language, e.g. { "lt": "Pavadinimas", "en": "Title" }
export type LocalizedText = string | Partial<Record<Lang, string>>;

export interface FieldConfig {
  name: string;
  type: FieldType;
  options?: string[];
  label?: LocalizedText;
  // Shown under the label: what the field is for and where it appears on the site
  hint?: LocalizedText;
  // text and textarea: the most characters allowed, shown as a counter
  maxLength?: number;
  // Markdown only: 'simple' keeps just the formatting a writer needs
  toolbar?: 'simple' | 'full';
}

export interface SingleConfig {
  name: string;
  // Shown in the sidebar instead of name (name stays the id used in links and saved work)
  label?: LocalizedText;
  file: string;
  imageFolder?: string;
  imageUrlPrefix?: string;
  fields: FieldConfig[];
}

export interface CollectionConfig {
  name: string;
  // Shown in the sidebar instead of name (name stays the id used in links and saved work)
  label?: LocalizedText;
  folder: string;
  imageFolder: string;
  imageUrlPrefix?: string;
  fields: FieldConfig[];
}

export interface CmsConfig {
  deployWorkflow?: string;
  language?: Lang;
  collections: CollectionConfig[];
  singles?: SingleConfig[];
}

export interface Project {
  id: string;
  label: string;
  owner: string;
  repo: string;
  pat: string;
}

export interface PostFile {
  name: string;
  path: string;
  sha: string;
}

export interface ParsedPost {
  data: Record<string, FieldValue>;
  body: string;
  sha: string;
}

export type EntryState = 'draft' | 'submitted' | 'deleted';

export interface LocalEntry {
  key: string;
  projectId: string;
  kind: 'post' | 'single';
  scope: string;
  path: string;
  slug: string | null;
  state: EntryState;
  baseSha: string | null;
  livePhotos: string[];
  data: Record<string, FieldValue>;
  body: string;
  updatedAt: number;
}

export interface LocalPhoto {
  key: string;
  projectId: string;
  url: string;
  path: string;
  blob: Blob;
}

export interface RepoInfo {
  defaultBranch: string;
}
