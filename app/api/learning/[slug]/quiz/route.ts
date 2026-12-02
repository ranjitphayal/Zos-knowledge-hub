import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

type RouteContext = { params: Promise<{ slug: string }> };

async function proxyQuiz(
  request: NextRequest,
  context: RouteContext,
  method: "GET" | "POST",
) {
  const token = request.cookies.get("zsyspro_session")?.value;
  const backendUrl = process.env.BACKEND_API_URL;
  if (!token) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  if (!backendUrl) return NextResponse.json({ error: "Backend API URL is not configured." }, { status: 503 });

  let body: string | undefined;
  if (method === "POST") {
    try {
      body = JSON.stringify(await request.json());
    } catch {
      return NextResponse.json({ error: "A valid quiz submission is required." }, { status: 400 });
    }
  }

  const { slug } = await context.params;
  try {
    const response = await fetch(
      `${backendUrl.replace(/\/$/, "")}/api/learning/${encodeURIComponent(slug)}/quiz`,
      {
        method,
        headers: {
          Authorization: `Bearer ${token}`,
          ...(body ? { "Content-Type": "application/json" } : {}),
        },
        body,
        cache: "no-store",
      },
    );
    const result = await response.json();
    return NextResponse.json(result, { status: response.status });
  } catch {
    return NextResponse.json({ error: "Unable to reach the learning service." }, { status: 502 });
  }
}

export async function GET(request: NextRequest, context: RouteContext) {
  return proxyQuiz(request, context, "GET");
}

export async function POST(request: NextRequest, context: RouteContext) {
  return proxyQuiz(request, context, "POST");
}
