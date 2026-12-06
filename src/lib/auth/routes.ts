export const LOGIN_PATH = "/login";
export const ADMIN_LOGIN_PATH = LOGIN_PATH;

export function getDashboardPathForRole(role?: string | null): string {
  const normalizedRole = String(role || "").toLowerCase().trim();

  if (normalizedRole === "admin" || normalizedRole === "moderator") {
    return "/admin/moderation";
  }

  if (normalizedRole === "user") {
    return "/";
  }

  return LOGIN_PATH;
}

export function getLoginPathForRole(): string {
  return LOGIN_PATH;
}

export function getLoginPathForPath(pathname?: string | null): string {
  if (!pathname || pathname === LOGIN_PATH) {
    return LOGIN_PATH;
  }
  return `${LOGIN_PATH}?next=${encodeURIComponent(pathname)}`;
}
