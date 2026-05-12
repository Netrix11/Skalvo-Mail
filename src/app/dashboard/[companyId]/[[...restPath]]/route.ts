import { NextResponse } from "next/server";

type RouteContext = {
  params: Promise<{
    companyId: string;
    restPath?: string[];
  }>;
};

function mapRestPathToInternalPath(restPath: string[] | undefined) {
  if (!restPath || restPath.length === 0) {
    return "/dashboard";
  }

  if (restPath[0] === "dashboard") {
    return "/dashboard";
  }

  if (restPath[0] === "settings") {
    return "/account";
  }

  return `/${restPath.join("/")}`;
}

export async function GET(request: Request, context: RouteContext) {
  const { companyId, restPath } = await context.params;
  const destination = new URL(mapRestPathToInternalPath(restPath), request.url);
  const response = NextResponse.redirect(destination);

  response.cookies.set("whopCompanyId", companyId, {
    httpOnly: false,
    path: "/",
    sameSite: "lax",
  });

  return response;
}
