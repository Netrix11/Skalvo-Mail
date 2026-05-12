import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { getDb } from "@/db";
import { profiles } from "@/db/schema";
import { createClient as createSupabaseServerClient } from "@/lib/supabase/server";
import { createWhopServerClient } from "@/lib/whop/server";

export type AppSession = {
  mode: "standalone" | "whop";
  profileId: string;
  displayName: string;
  email: string | null;
  avatarUrl: string | null;
  avatarFallback: string;
  whopCompanyId: string | null;
  whopCompanyName: string | null;
  whopCompanyRoute: string | null;
  whopCompanyOwnerUserId: string | null;
  whopIsCompanyOwner: boolean;
  whopAccessLevel: string | null;
  canCreateWorkspace: boolean;
};

function getAvatarFallback(
  name: string | null | undefined,
  email?: string | null,
) {
  const source = name?.trim() || email?.trim() || "S";
  return source.charAt(0).toUpperCase();
}

function getWhopCompanyId(
  requestHeaders: Headers,
  cookieStore: Awaited<ReturnType<typeof cookies>>,
) {
  return (
    requestHeaders.get("x-whop-company-id") ||
    requestHeaders.get("x-whop-company") ||
    cookieStore.get("whopCompanyId")?.value ||
    null
  );
}

async function resolveWhopSession(): Promise<AppSession | null> {
  try {
    const requestHeaders = await headers();
    const userToken = requestHeaders.get("x-whop-user-token");

    if (!userToken) {
      return null;
    }

    const cookieStore = await cookies();
    const whopCompanyId = getWhopCompanyId(requestHeaders, cookieStore);

    if (!whopCompanyId) {
      redirect("/unauthorized");
    }

    const whop = createWhopServerClient();
    const tokenPayload = await whop.verifyUserToken(requestHeaders, {
      dontThrow: true,
    });

    if (!tokenPayload?.userId) {
      return null;
    }

    let whopAccessLevel: string | null = null;

    const access = await whop.users.checkAccess(whopCompanyId, {
      id: tokenPayload.userId,
    });

    whopAccessLevel = access?.access_level?.toLowerCase() ?? null;

    if (whopAccessLevel !== "admin" || !access?.has_access) {
      redirect("/unauthorized");
    }

    const whopCompany = await whop.companies.retrieve(whopCompanyId);
    const whopUser = await whop.users.retrieve(tokenPayload.userId, {
      company_id: whopCompanyId,
    });

    const displayName =
      whopUser?.name?.trim() || whopUser?.username?.trim() || "Whop user";
    const avatarUrl = whopUser?.profile_picture?.url || null;
    const db = getDb();
    const [profile] = await db
      .insert(profiles)
      .values({
        authProvider: "whop",
        whopUserId: tokenPayload.userId,
        email: null,
        fullName: displayName,
        avatarUrl,
      })
      .onConflictDoUpdate({
        target: profiles.whopUserId,
        set: {
          authProvider: "whop",
          email: null,
          fullName: displayName,
          avatarUrl,
          updatedAt: new Date(),
        },
      })
      .returning();

    return {
      mode: "whop",
      profileId: profile.id,
      displayName,
      email: null,
      avatarUrl,
      avatarFallback: getAvatarFallback(displayName),
      whopCompanyId,
      whopCompanyName: whopCompany?.title ?? null,
      whopCompanyRoute: whopCompany?.route ?? null,
      whopCompanyOwnerUserId: whopCompany?.owner_user?.id ?? null,
      whopIsCompanyOwner: whopCompany?.owner_user?.id === tokenPayload.userId,
      whopAccessLevel,
      canCreateWorkspace: false,
    };
  } catch (_error) {
    return null;
  }
}

async function resolveStandaloneSession(): Promise<AppSession | null> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  const displayName =
    user.user_metadata?.full_name ||
    user.user_metadata?.name ||
    user.email?.split("@")[0] ||
    "User";
  const avatarUrl = user.user_metadata?.avatar_url ?? null;
  const db = getDb();
  const [profile] = await db
    .insert(profiles)
    .values({
      id: user.id,
      authProvider: "standalone",
      supabaseAuthUserId: user.id,
      email: user.email ?? null,
      fullName: displayName,
      avatarUrl,
    })
    .onConflictDoUpdate({
      target: profiles.id,
      set: {
        authProvider: "standalone",
        supabaseAuthUserId: user.id,
        email: user.email ?? null,
        fullName: displayName,
        avatarUrl,
        updatedAt: new Date(),
      },
    })
    .returning();

  return {
    mode: "standalone",
    profileId: profile.id,
    displayName,
    email: user.email ?? null,
    avatarUrl,
    avatarFallback: getAvatarFallback(displayName, user.email ?? null),
    whopCompanyId: null,
    whopCompanyName: null,
    whopCompanyRoute: null,
    whopCompanyOwnerUserId: null,
    whopIsCompanyOwner: false,
    whopAccessLevel: null,
    canCreateWorkspace: true,
  };
}

export async function getAppSession(): Promise<AppSession | null> {
  const whopSession = await resolveWhopSession();

  if (whopSession) {
    return whopSession;
  }

  return resolveStandaloneSession();
}

export async function requireAppSession() {
  const session = await getAppSession();

  if (!session) {
    redirect("/login");
  }

  return session;
}
