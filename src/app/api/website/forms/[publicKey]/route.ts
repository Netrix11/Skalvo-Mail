import { NextResponse } from "next/server";
import { submitWebsiteForm } from "@/lib/website-intake";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ publicKey: string }> },
) {
  const { publicKey } = await params;
  const html = `<!doctype html>
<html>
  <body style="font-family: sans-serif; background: #050608; color: white;">
    <form method="post" action="/api/website/forms/${publicKey}" style="display:grid;gap:12px;max-width:420px">
      <input name="name" placeholder="Name" style="padding:12px" />
      <input name="email" type="email" required placeholder="Email" style="padding:12px" />
      <button style="padding:12px;background:#0ea5e9;border:0;font-weight:700">Join list</button>
    </form>
  </body>
</html>`;

  return new Response(html, {
    headers: { "content-type": "text/html; charset=utf-8" },
  });
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ publicKey: string }> },
) {
  const { publicKey } = await params;
  const contentType = request.headers.get("content-type") || "";
  const body = contentType.includes("application/json")
    ? await request.json()
    : Object.fromEntries((await request.formData()).entries());

  const result = await submitWebsiteForm({
    publicKey,
    email: String(body.email || ""),
    name: body.name ? String(body.name) : null,
    fields: body,
  });

  if ("error" in result) {
    return NextResponse.json(
      { error: result.error },
      { status: result.status ?? 400 },
    );
  }

  return NextResponse.json({ ok: true, message: result.message });
}
