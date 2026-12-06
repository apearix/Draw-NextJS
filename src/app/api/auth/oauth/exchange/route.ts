import { NextResponse } from "next/server";
import {
  backendBaseUrl,
  extractAuthPayload,
  parseJsonResponse,
  setSessionCookies,
} from "@/lib/auth/session";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { code?: string };
    if (!body?.code) {
      return NextResponse.json(
        { status: "error", message: "Missing OAuth exchange code." },
        { status: 400 },
      );
    }

    const backendResponse = await fetch(`${backendBaseUrl()}/api/auth/exchange`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: body.code }),
      cache: "no-store",
    });

    const data = await parseJsonResponse(backendResponse);

    if (!backendResponse.ok || data?.status === "error") {
      return NextResponse.json(
        data || { status: "error", message: "OAuth exchange failed." },
        { status: backendResponse.status || 401 },
      );
    }

    const auth = extractAuthPayload(data);
    const nextResponse = NextResponse.json({
      success: true,
      role: auth.role,
      user: auth.user,
    });
    setSessionCookies(nextResponse, data);

    return nextResponse;
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    return NextResponse.json(
      { status: "error", message: `OAuth exchange error: ${msg}` },
      { status: 500 },
    );
  }
}
