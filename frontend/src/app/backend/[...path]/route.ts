import { NextRequest, NextResponse } from "next/server";

const API_BASE = process.env.SERVER_API_URL || process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

async function proxyRequest(request: NextRequest) {
  const url = new URL(request.url);
  // Strip /backend prefix to get the real API path
  let apiPath = url.pathname.replace(/^\/backend/, "");

  // FastAPI requires trailing slash on most endpoints — add if missing
  if (!apiPath.endsWith("/") && !apiPath.includes(".")) {
    apiPath += "/";
  }

  const targetUrl = `${API_BASE}${apiPath}${url.search}`;

  const headers = new Headers(request.headers);
  headers.delete("host");
  // Remove next.js specific headers that can cause issues
  headers.delete("connection");

  const init: RequestInit = {
    method: request.method,
    headers,
    redirect: "manual",
  };

  if (request.method !== "GET" && request.method !== "HEAD") {
    init.body = await request.arrayBuffer();
  }

  try {
    let res = await fetch(targetUrl, init);

    // Handle redirects manually to preserve method and body
    if (res.status === 307 || res.status === 308) {
      const location = res.headers.get("location");
      if (location) {
        const redirectUrl = location.startsWith("http") ? location : `${API_BASE}${location}`;
        res = await fetch(redirectUrl, init);
      }
    }

    const responseHeaders = new Headers(res.headers);
    responseHeaders.delete("transfer-encoding");

    return new NextResponse(res.body, {
      status: res.status,
      statusText: res.statusText,
      headers: responseHeaders,
    });
  } catch {
    return NextResponse.json({ detail: "API unreachable" }, { status: 502 });
  }
}

export const GET = proxyRequest;
export const POST = proxyRequest;
export const PUT = proxyRequest;
export const PATCH = proxyRequest;
export const DELETE = proxyRequest;
