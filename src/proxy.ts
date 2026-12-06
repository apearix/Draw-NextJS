import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import {
  ADMIN_LOGIN_PATH,
  getDashboardPathForRole,
  getLoginPathForPath,
} from "@/lib/auth/routes";
import {
  clearAuthCookies,
  fetchBackendWithFallback,
  parseJsonResponse,
  setSessionCookies,
} from "@/lib/auth/session";

const REFRESH_COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 7;

function isExpiredAccessToken(token?: string): boolean {
  if (!token) return true;

  try {
    const payload = token.split(".")[1];
    if (!payload) return true;

    const decoded = JSON.parse(
      atob(payload.replace(/-/g, "+").replace(/_/g, "/")),
    ) as { exp?: number };

    return (
      typeof decoded.exp === "number" &&
      decoded.exp <= Math.floor(Date.now() / 1000)
    );
  } catch {
    return true;
  }
}

async function refreshSession(
  req: NextRequest,
  res: NextResponse,
): Promise<boolean> {
  const refreshToken = req.cookies.get("refresh_token")?.value;
  if (!refreshToken) return false;

  try {
    const refreshResponse = await fetchBackendWithFallback(
      ["/api/auth/refresh", "/api/v1/admin/auth/refresh", "/admin/auth/refresh"],
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refresh_token: refreshToken }),
        cache: "no-store",
      },
    );
    const data = await parseJsonResponse(refreshResponse);

    if (!refreshResponse.ok || data?.status === "error") return false;

    setSessionCookies(res, data);
    return true;
  } catch (error) {
    console.error("[proxy] Session refresh failed:", error);
    return false;
  }
}

export default async function proxy(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  const url = req.nextUrl.clone();

  // Ignore Next.js internals & static assets
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/static") ||
    pathname.startsWith("/images") ||
    pathname.match(/\.(ico|png|jpg|jpeg|svg|css|js|webp|webmanifest)$/)
  ) {
    return NextResponse.next();
  }

  const res = NextResponse.next();

  const token =
    req.cookies.get("access_token")?.value || req.cookies.get("token")?.value;
  const refreshToken = req.cookies.get("refresh_token")?.value;
  const role = (req.cookies.get("user_role")?.value || "").toLowerCase().trim();
  let hasSession = Boolean(
    (token && token !== "undefined" && token !== "null") ||
      (refreshToken && refreshToken !== "undefined" && refreshToken !== "null"),
  );

  // Auth pages redirect already signed-in users
  const authPages = [ADMIN_LOGIN_PATH, "/login"];

  if (authPages.includes(pathname)) {
    if (hasSession && role) {
      url.pathname = getDashboardPathForRole(role);
      url.search = "";
      return NextResponse.redirect(url);
    }

    clearAuthCookies(res);
    return res;
  }

  // Protected routes ordered from most-specific to general
  const protectedRoutes = [
    { prefix: "/admin/categories", roles: ["admin"] },
    { prefix: "/admin", roles: ["admin", "moderator"] },
    { prefix: "/submit", roles: ["user", "moderator", "admin"] },
    { prefix: "/saved", roles: ["user", "moderator", "admin"] },
  ];

  const matchedRoute = protectedRoutes.find((r) =>
    pathname.startsWith(r.prefix),
  );

  // Refresh expired access token before rendering protected routes
  if (matchedRoute && isExpiredAccessToken(token)) {
    hasSession = refreshToken ? await refreshSession(req, res) : false;
  }

  // Not logged in -> redirect to login with return path
  if (matchedRoute && (!hasSession || !role)) {
    const loginTarget = getLoginPathForPath(`${pathname}${search}`);
    const targetUrl = new URL(loginTarget, req.url);
    const redirectResponse = NextResponse.redirect(targetUrl);
    clearAuthCookies(redirectResponse);
    return redirectResponse;
  }

  // Logged in but unauthorized role -> redirect to appropriate home/dashboard
  if (matchedRoute && role && !matchedRoute.roles.includes(role)) {
    url.pathname = getDashboardPathForRole(role);
    url.search = "";
    return NextResponse.redirect(url);
  }

  // Refresh auxiliary cookies if present
  const cookiesToRefresh = ["user_role", "user_data", "user_language"];

  cookiesToRefresh.forEach((name) => {
    const value = req.cookies.get(name)?.value;
    if (value) {
      res.cookies.set({
        name,
        value,
        path: "/",
        maxAge: REFRESH_COOKIE_MAX_AGE_SECONDS,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
      });
    }
  });

  return res;
}

export { proxy };

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
