import { NextResponse } from "next/server";
import { ingestTmp360Payload } from "@/lib/repo";
import { parseTmp360Payload, Tmp360Service } from "@/lib/tmp360-service";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const rawBody = await request.text();
  if (rawBody.length > 200_000) {
    return NextResponse.json({ error: "Payload too large" }, { status: 413 });
  }

  const signature = Tmp360Service.signatureFromHeaders(request.headers);
  if (!Tmp360Service.verifyWebhookSignature(rawBody, signature)) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const payload = parseTmp360Payload(parsed);
  if (!payload) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  try {
    const job = await ingestTmp360Payload(payload);
    return NextResponse.json({
      ok: true,
      jobId: job.id,
      planStatus: payload.event === "plan.approved" ? "APPROVED" : payload.status,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Webhook processing failed";
    const status = message.includes("not found") ? 404 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
