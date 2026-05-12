import { createServerClient } from "@supabase/ssr";
import { type NextRequest, NextResponse } from "next/server";
import { getSupabaseEnv } from "./env";

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  });
  const whopCompanyId =
    request.nextUrl.searchParams.get("companyId") ||
    request.nextUrl.searchParams.get("company_id") ||
    request.nextUrl.searchParams.get("whopCompanyId");

  if (whopCompanyId) {
    supabaseResponse.cookies.set("whopCompanyId", whopCompanyId, {
      httpOnly: false,
      path: "/",
      sameSite: "lax",
    });
  }

  const { url, anonKey } = getSupabaseEnv();

  const supabase = createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => {
          request.cookies.set(name, value);
        });
        supabaseResponse = NextResponse.next({
          request,
        });
        cookiesToSet.forEach(({ name, value, options }) => {
          supabaseResponse.cookies.set(name, value, options);
        });
      },
    },
  });

  // IMPORTANT: Avoid writing any logic between createServerClient and
  // supabase.auth.getUser(). A simple mistake could make it very hard to debug
  // issues with cross-browser cookies.
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const hasWhopUserToken = Boolean(request.headers.get("x-whop-user-token"));
  const hasWhopContext =
    hasWhopUserToken ||
    Boolean(whopCompanyId || request.cookies.get("whopCompanyId")?.value);

  if (
    !user &&
    !hasWhopContext &&
    request.nextUrl.pathname !== "/" &&
    !request.nextUrl.pathname.startsWith("/features") &&
    !request.nextUrl.pathname.startsWith("/login") &&
    !request.nextUrl.pathname.startsWith("/signup") &&
    !request.nextUrl.pathname.startsWith("/auth") &&
    !request.nextUrl.pathname.startsWith("/api/")
  ) {
    // no user, potentially respond by redirecting the user to the login page
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }

  // Redirect logged-in users away from the login page
  if (
    request.method === "GET" &&
    (user || hasWhopUserToken) &&
    (request.nextUrl.pathname === "/login" ||
      request.nextUrl.pathname === "/signup")
  ) {
    const url = request.nextUrl.clone();
    url.pathname = "/dashboard";
    return NextResponse.redirect(url);
  }

  return supabaseResponse;
}
