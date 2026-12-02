import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

type RouteContext = { params: Promise<{ questionId: string }> };

export async function POST(request: NextRequest, context: RouteContext) {
  const token = request.cookies.get("zsyspro_session")?.value;
  const backendUrl = process.env.BACKEND_API_URL;
  if (!token) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  if (!backendUrl) return NextResponse.json({ error: "Backend API URL is not configured." }, { status: 503 });

  let body: string;
  try {
    body = JSON.stringify(await request.json());
  } catch {
    return NextResponse.json({ error: "A valid comment is required." }, { status: 400 });
  }

  const { questionId } = await context.params;
  if (!/^[1-9]\d*$/.test(questionId)) {
    return NextResponse.json({ error: "Question not found." }, { status: 404 });
  }

  try {
    const response = await fetch(
      `${backendUrl.replace(/\/$/, "")}/api/community/questions/${questionId}/comments`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body,
        cache: "no-store",
      },
    );
    return NextResponse.json(await response.json(), { status: response.status });
  } catch {
    return NextResponse.json({ error: "Unable to reach the community service." }, { status: 502 });
  }
}
