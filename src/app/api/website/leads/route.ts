import { NextResponse } from "next/server";
import { submitWebsiteApiLead } from "@/lib/website-intake";

export async function POST(request: Request) {
  const authHeader = request.headers.get("authorization") || "";
  const token = authHeader.replace(/^Bearer\s+/i, "");
  const body = await request.json();

  const result = await submitWebsiteApiLead({
    token,
    email: String(body.email || ""),
    name: body.name ? String(body.name) : null,
    tags: Array.isArray(body.tags) ? body.tags.map(String) : undefined,
    fields: body.fields && typeof body.fields === "object" ? body.fields : body,
  });

  if ("error" in result) {
    return NextResponse.json(
      { error: result.error },
      { status: result.status ?? 400 },
    );
  }

  return NextResponse.json({ ok: true, contactId: result.contact.id });
}
