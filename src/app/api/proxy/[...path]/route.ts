import { NextRequest, NextResponse } from "next/server";
import { backendBaseUrl } from "@/lib/auth/session";

async function handleRequest(
  req: NextRequest,
  context: { params: Promise<{ path: string[] }> },
) {
  const params = await context.params;
  const path = params.path.join("/");
  const url = `${backendBaseUrl()}/${path}${req.nextUrl.search}`;

  const headers = new Headers(req.headers);
  const token =
    req.cookies.get("access_token")?.value || req.cookies.get("token")?.value;
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  headers.delete("host");
  headers.delete("origin");
  headers.delete("referer");
  headers.delete("accept-encoding");
  headers.delete("content-length");

  let body: BodyInit | undefined = undefined;
  if (req.method !== "GET" && req.method !== "HEAD") {
    const blob = await req.blob();
    if (blob.size > 0) {
      body = blob;
    }
  }

  try {
    const init: RequestInit & { duplex?: "half" } = {
      method: req.method,
      headers,
      body,
      redirect: "manual",
      duplex: "half",
    };
    const response = await fetch(url, init);

    const contentType = response.headers.get("content-type") || "";

    if (contentType.includes("text/event-stream")) {
      return new NextResponse(response.body, {
        status: response.status,
        headers: {
          "Content-Type": "text/event-stream",
          "Cache-Control": "no-cache, no-transform",
          Connection: "keep-alive",
        },
      });
    }

    const responseHeaders = new Headers(response.headers);
    responseHeaders.delete("content-encoding");
    responseHeaders.delete("content-length");
    responseHeaders.delete("transfer-encoding");
    responseHeaders.delete("connection");
    responseHeaders.delete("keep-alive");

    const dataBuffer = await response.arrayBuffer();

    return new NextResponse(dataBuffer, {
      status: response.status,
      statusText: response.statusText,
      headers: responseHeaders,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    console.error("[Proxy Error]:", error);
    return NextResponse.json(
      { message: "Proxy Error", error: message },
      { status: 500 },
    );
  }
}

export const GET = handleRequest;
export const POST = handleRequest;
export const PUT = handleRequest;
export const PATCH = handleRequest;
export const DELETE = handleRequest;
export const OPTIONS = handleRequest;
