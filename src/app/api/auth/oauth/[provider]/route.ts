import { NextRequest, NextResponse } from "next/server";
import { backendBaseUrl } from "@/lib/auth/session";

const ALLOWED_PROVIDERS = new Set(["github", "google"]);

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ provider: string }> },
) {
  const { provider } = await context.params;
  if (!ALLOWED_PROVIDERS.has(provider)) {
    return NextResponse.json(
      { status: "error", message: "Unsupported OAuth provider." },
      { status: 400 },
    );
  }

  const rawNext = request.nextUrl.searchParams.get("next") || "/";
  const safeNext =
    rawNext.startsWith("/") && !rawNext.startsWith("//") ? rawNext : "/";

  const target = `${backendBaseUrl()}/api/auth/${provider}?next=${encodeURIComponent(safeNext)}`;
  return NextResponse.redirect(target);
}
