import { NextResponse } from "next/server";
import {
  clearAuthCookies,
  getRefreshToken,
  refreshBackendSession,
  setSessionCookies,
} from "@/lib/auth/session";

export async function POST(request: Request) {
  try {
    const refreshToken = getRefreshToken(request);
    if (!refreshToken) {
      const res = NextResponse.json(
        { status: "error", message: "Missing refresh token." },
        { status: 401 },
      );
      clearAuthCookies(res);
      return res;
    }

    const { response, data, auth } = await refreshBackendSession(refreshToken);

    if (!response.ok || !auth) {
      const res = NextResponse.json(
        data || { status: "error", message: "Session refresh failed." },
        { status: response.status || 401 },
      );
      clearAuthCookies(res);
      return res;
    }

    const res = NextResponse.json({
      success: true,
      role: auth.role,
      user: auth.user,
    });
    setSessionCookies(res, data);
    return res;
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    const res = NextResponse.json(
      { status: "error", message: `Refresh error: ${msg}` },
      { status: 500 },
    );
    clearAuthCookies(res);
    return res;
  }
}
