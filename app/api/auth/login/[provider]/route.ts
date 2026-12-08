import { NextRequest, NextResponse } from "next/server";
import { safeReturnPath } from "@/lib/return-to";

const providers = new Set(["google", "microsoft"]);

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ provider: string }> },
) {
  const { provider } = await context.params;
  const backendUrl = process.env.BACKEND_API_URL;
  if (!providers.has(provider) || !backendUrl) {
    return NextResponse.redirect(new URL("/?authError=provider_not_configured", request.url));
  }
  const returnTo = request.nextUrl.searchParams.get("next");
  const safeReturnTo = safeReturnPath(returnTo, request.nextUrl.origin);
  const response = NextResponse.redirect(
    `${backendUrl.replace(/\/$/, "")}/auth/${provider}/login`,
    { status: 307 },
  );
  response.cookies.set("zsyspro_return_to", encodeURIComponent(safeReturnTo), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 600,
  });
  return response;
}
