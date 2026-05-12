import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const url = new URL("/dashboard", request.url);
  const response = NextResponse.redirect(url);

  response.cookies.set("workspaceOnboardingSkipped", "1", {
    httpOnly: false,
    path: "/",
    sameSite: "lax",
  });

  return response;
}
