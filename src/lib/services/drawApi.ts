import { clientApi } from "@/lib/clientApi";
import { backendBaseUrl } from "@/lib/auth/session";
import type {
  CreatorProfileResponse,
  DrawCategory,
  DrawTag,
  Illustration,
  IllustrationDetailResponse,
  IllustrationsFeedResponse,
  ModerationQueueResponse,
  ProcessedSvgPreview,
} from "@/types/draw";

export interface FeedQueryParams {
  q?: string;
  category?: string;
  style?: string;
  tag?: string;
  sort?: string;
  page?: number;
  limit?: number;
}

function buildFeedQuery(params: FeedQueryParams): string {
  const qs = new URLSearchParams();
  if (params.q) qs.set("q", params.q);
  if (params.category && params.category !== "all") qs.set("category", params.category);
  if (params.style && params.style !== "all") qs.set("style", params.style);
  if (params.tag) qs.set("tag", params.tag);
  if (params.sort) qs.set("sort", params.sort);
  if (params.page && params.page > 1) qs.set("page", String(params.page));
  if (params.limit) qs.set("limit", String(params.limit));
  const str = qs.toString();
  return str ? `?${str}` : "";
}

// ---------- Server-side (SSR / ISR) fetchers ----------

export async function fetchPublicFeedServer(
  params: FeedQueryParams = {},
): Promise<IllustrationsFeedResponse> {
  const url = `${backendBaseUrl()}/api/illustrations${buildFeedQuery(params)}`;
  try {
    const res = await fetch(url, {
      next: { revalidate: 60, tags: ["illustrations"] },
    });
    if (!res.ok) {
      return { items: [], meta: { total: 0, page: 1, limit: 24, totalPages: 1 } };
    }
    return (await res.json()) as IllustrationsFeedResponse;
  } catch {
    return { items: [], meta: { total: 0, page: 1, limit: 24, totalPages: 1 } };
  }
}

export async function fetchCategoriesServer(): Promise<DrawCategory[]> {
  try {
    const res = await fetch(`${backendBaseUrl()}/api/categories`, {
      next: { revalidate: 120, tags: ["categories", "illustrations"] },
    });
    if (!res.ok) return [];
    return (await res.json()) as DrawCategory[];
  } catch {
    return [];
  }
}

export async function fetchTagsServer(): Promise<DrawTag[]> {
  try {
    const res = await fetch(`${backendBaseUrl()}/api/tags?limit=20`, {
      next: { revalidate: 120, tags: ["illustrations"] },
    });
    if (!res.ok) return [];
    return (await res.json()) as DrawTag[];
  } catch {
    return [];
  }
}

export async function fetchIllustrationBySlugServer(
  slug: string,
): Promise<IllustrationDetailResponse | null> {
  try {
    const res = await fetch(
      `${backendBaseUrl()}/api/illustrations/${encodeURIComponent(slug)}`,
      {
        next: { revalidate: 60, tags: ["illustrations", `illustration:${slug}`] },
      },
    );
    if (!res.ok) return null;
    return (await res.json()) as IllustrationDetailResponse;
  } catch {
    return null;
  }
}

export async function fetchCreatorProfileServer(
  username: string,
): Promise<CreatorProfileResponse | null> {
  try {
    const res = await fetch(
      `${backendBaseUrl()}/api/users/${encodeURIComponent(username)}`,
      {
        next: { revalidate: 60, tags: ["illustrations"] },
      },
    );
    if (!res.ok) return null;
    return (await res.json()) as CreatorProfileResponse;
  } catch {
    return null;
  }
}

// ---------- Client-side interactive API calls ----------

export function fetchPublicFeedClient(
  params: FeedQueryParams,
): Promise<IllustrationsFeedResponse> {
  return clientApi<IllustrationsFeedResponse>(
    `/api/illustrations${buildFeedQuery(params)}`,
    { method: "GET" },
    false,
  );
}

export function recordIllustrationMetric(
  id: string,
  type: "copy" | "download",
): Promise<{ counted: boolean }> {
  return clientApi<{ counted: boolean }>(
    `/api/illustrations/${id}/metric`,
    {
      method: "PATCH",
      body: JSON.stringify({ type }),
    },
    false,
  );
}

export function toggleIllustrationLike(
  id: string,
): Promise<{ liked: boolean; likes_count: number }> {
  return clientApi<{ liked: boolean; likes_count: number }>(
    `/api/illustrations/${id}/like`,
    { method: "POST" },
    true,
  );
}

export function previewSvgServer(
  svg: string,
  dynamicColorHex?: string,
): Promise<ProcessedSvgPreview> {
  return clientApi<ProcessedSvgPreview>(
    "/api/illustrations/preview",
    {
      method: "POST",
      body: JSON.stringify({ svg, dynamic_color_hex: dynamicColorHex }),
    },
    true,
  );
}

export function submitIllustration(payload: {
  title: string;
  description?: string;
  svg: string;
  dynamic_color_hex: string;
  category_id: number;
  style: string;
  tags: string[];
}): Promise<Illustration> {
  return clientApi<Illustration>(
    "/api/illustrations",
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
    true,
  );
}

export function fetchMySubmissions(): Promise<Illustration[]> {
  return clientApi<Illustration[]>("/api/users/me/submissions", { method: "GET" }, true);
}

export function fetchMyLikes(): Promise<IllustrationsFeedResponse> {
  return clientApi<IllustrationsFeedResponse>("/api/users/me/likes", { method: "GET" }, true);
}

export function fetchModerationQueue(params: {
  status?: string;
  q?: string;
  page?: number;
}): Promise<ModerationQueueResponse> {
  const qs = new URLSearchParams();
  if (params.status) qs.set("status", params.status);
  if (params.q) qs.set("q", params.q);
  if (params.page) qs.set("page", String(params.page));
  return clientApi<ModerationQueueResponse>(
    `/api/admin/illustrations?${qs.toString()}`,
    { method: "GET" },
    true,
  );
}

export function updateModerationStatus(
  id: string,
  status: "approved" | "rejected",
  rejectionReason?: string,
): Promise<Illustration> {
  return clientApi<Illustration>(
    `/api/admin/illustrations/${id}/status`,
    {
      method: "PATCH",
      body: JSON.stringify({
        status,
        ...(rejectionReason ? { rejection_reason: rejectionReason } : {}),
      }),
    },
    true,
  );
}
