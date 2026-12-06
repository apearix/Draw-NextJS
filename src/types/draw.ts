export type IllustrationStyle = "flat" | "outline" | "duotone" | "isometric";
export type IllustrationStatus = "pending" | "approved" | "rejected";
export type UserRole = "user" | "moderator" | "admin";

export interface DrawCategory {
  id: number;
  name: string;
  slug: string;
  icon_name: string;
  sort_order: number;
  is_active: boolean;
  illustrations_count?: number;
}

export interface DrawTag {
  id: number;
  name: string;
  slug: string;
  count?: number;
}

export interface DrawAuthor {
  id: string;
  name: string;
  username: string;
  avatar_url: string | null;
  github_url: string | null;
  portfolio_url?: string | null;
  bio?: string | null;
  created_at?: string;
}

export interface Illustration {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  sanitized_svg: string;
  dynamic_color_hex: string;
  view_box: string;
  style: IllustrationStyle;
  status: IllustrationStatus;
  rejection_reason: string | null;
  copies_count: number;
  downloads_count: number;
  likes_count: number;
  is_liked: boolean;
  created_at: string;
  category: {
    id: number;
    name: string;
    slug: string;
    icon_name: string;
  };
  author: DrawAuthor;
  tags: DrawTag[];
}

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface IllustrationsFeedResponse {
  items: Illustration[];
  meta: PaginationMeta;
}

export interface IllustrationDetailResponse {
  illustration: Illustration;
  similar: Illustration[];
}

export interface CreatorProfileResponse {
  user: DrawAuthor;
  stats: {
    approved_count: number;
    total_copies: number;
    total_downloads: number;
  };
  illustrations: Illustration[];
  meta: PaginationMeta;
}

export interface ModerationQueueResponse {
  items: Illustration[];
  counts: {
    pending: number;
    approved: number;
    rejected: number;
  };
  meta: PaginationMeta;
}

export interface ProcessedSvgPreview {
  sanitizedSvg: string;
  viewBox: string;
  dynamicColorHex: string;
  detectedColors: { hex: string; count: number }[];
  originalBytes: number;
  optimizedBytes: number;
}
