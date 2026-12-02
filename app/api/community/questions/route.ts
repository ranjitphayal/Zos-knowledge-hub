import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

async function proxyQuestions(request: NextRequest, method: "GET" | "POST") {
  const token = request.cookies.get("zsyspro_session")?.value;
  const backendUrl = process.env.BACKEND_API_URL;
  if (method === "POST" && !token) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }
  if (!backendUrl) return NextResponse.json({ error: "Backend API URL is not configured." }, { status: 503 });

  let body: string | undefined;
  if (method === "POST") {
    try {
      body = JSON.stringify(await request.json());
    } catch {
      return NextResponse.json({ error: "A valid question is required." }, { status: 400 });
    }
  }

  try {
    const response = await fetch(`${backendUrl.replace(/\/$/, "")}/api/community/questions`, {
      method,
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(body ? { "Content-Type": "application/json" } : {}),
      },
      body,
      cache: "no-store",
    });
    return NextResponse.json(await response.json(), { status: response.status });
  } catch {
    return NextResponse.json({ error: "Unable to reach the community service." }, { status: 502 });
  }
}

export async function GET(request: NextRequest) {
  return proxyQuestions(request, "GET");
}

export async function POST(request: NextRequest) {
  return proxyQuestions(request, "POST");
}
