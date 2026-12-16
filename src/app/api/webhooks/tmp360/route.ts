import { NextRequest, NextResponse } from "next/server";
import { hasDatabase } from "@/lib/env";
import { prisma } from "@/lib/prisma";
import { ingestTmp360Payload } from "@/lib/repo";
import {
  parseTmp360Payload,
  Tmp360Service,
  type Tmp360WebhookPayload,
} from "@/services/tmp360";

export const runtime = "nodejs";

function planStatusFromPayload(
  payload: Tmp360WebhookPayload,
  previous: "NO_PLAN" | "DRAFT" | "APPROVED" | "REVISION_REQUIRED" | null,
): "DRAFT" | "APPROVED" | "REVISION_REQUIRED" {
  if (payload.event === "plan.approved" || payload.status === "APPROVED") return "APPROVED";
  if (previous === "APPROVED" || previous === "REVISION_REQUIRED") return "REVISION_REQUIRED";
  return "DRAFT";
}

export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.text();
    if (rawBody.length > 200_000) {
      return NextResponse.json({ error: "Payload too large" }, { status: 413 });
    }

    const signature = req.headers.get("x-tmp360-signature");

    // 1. Verify webhook authenticity
    if (!Tmp360Service.verifyWebhookSignature(rawBody, signature)) {
      return NextResponse.json({ error: "Invalid webhook signature" }, { status: 401 });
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

    // Sample/demo mode when DATABASE_URL is unset — keep ops board working without Postgres.
    if (!hasDatabase()) {
      const job = await ingestTmp360Payload(payload);
      const plan = job.tmPlans.find((row) => row.tmp360PlanId === payload.tmp360PlanId);
      return NextResponse.json({ received: true, planId: plan?.id ?? null }, { status: 200 });
    }

    const job = await prisma.job.findUnique({
      where: { id: payload.externalJobId },
      include: { tmPlans: { orderBy: { revision: "desc" }, take: 1 } },
    });
    if (!job) {
      return NextResponse.json({ error: "Job not found for webhook" }, { status: 404 });
    }

    const previous = job.tmPlans[0]?.status ?? null;
    const status = planStatusFromPayload(payload, previous);

    // 2. Upsert the TM Plan record linked to the operational Job
    const plan = await prisma.tmPlan.upsert({
      where: { tmp360PlanId: payload.tmp360PlanId },
      update: {
        jobId: payload.externalJobId,
        revision: payload.revision,
        status,
        pdfUrl: payload.pdfUrl,
        signedOffBy: payload.signedOffBy,
        signedOffAt: status === "APPROVED" ? new Date() : null,
        signalPhases: payload.signalPhases,
      },
      create: {
        jobId: payload.externalJobId,
        tmp360PlanId: payload.tmp360PlanId,
        revision: payload.revision,
        status,
        pdfUrl: payload.pdfUrl,
        signedOffBy: payload.signedOffBy,
        signedOffAt: status === "APPROVED" ? new Date() : null,
        signalPhases: payload.signalPhases,
      },
    });

    // 3. Refresh the depot picking list from the TMP360 Pro TSRGD equipment schedule
    if (payload.event === "plan.approved" || (payload.equipmentSchedule?.length ?? 0) > 0) {
      await prisma.$transaction([
        prisma.pickingItem.deleteMany({
          where: { jobId: payload.externalJobId },
        }),
        ...(payload.equipmentSchedule.length > 0
          ? [
              prisma.pickingItem.createMany({
                data: payload.equipmentSchedule.map((item) => ({
                  jobId: payload.externalJobId,
                  tsrgdCode: item.tsrgdCode,
                  description: item.description,
                  quantity: item.quantity,
                })),
              }),
            ]
          : []),
      ]);
    }

    return NextResponse.json({ received: true, planId: plan.id }, { status: 200 });
  } catch (error) {
    console.error("TMP360 Webhook Error:", error);
    return NextResponse.json({ error: "Webhook processing failed" }, { status: 500 });
  }
}
