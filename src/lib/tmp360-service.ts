import crypto from "crypto";

export interface Tmp360EquipmentItem {
  tsrgdCode: string;
  description: string;
  quantity: number;
}

export interface Tmp360WebhookPayload {
  event: "plan.saved" | "plan.approved";
  tmp360PlanId: string;
  externalJobId: string;
  revision: number;
  status: "DRAFT" | "APPROVED";
  pdfUrl?: string;
  signedOffBy?: string;
  signalPhases?: number;
  equipmentSchedule: Tmp360EquipmentItem[];
}

function safeEqual(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  if (left.length !== right.length) return false;
  return crypto.timingSafeEqual(left, right);
}

export class Tmp360Service {
  private static baseUrl = process.env.TMP360_BASE_URL || "https://tmp360pro.co.uk";
  private static apiKey = process.env.TMP360_API_KEY;
  private static webhookSecret = process.env.TMP360_WEBHOOK_SECRET;

  static buildLaunchUrl(params: {
    jobId: string;
    postcode: string;
    reference: string;
    existingPlanId?: string;
  }): string {
    const url = new URL(
      params.existingPlanId
        ? `${this.baseUrl}/designer/${params.existingPlanId}`
        : `${this.baseUrl}/designer/new`,
    );

    url.searchParams.set("externalJobId", params.jobId);
    url.searchParams.set("postcode", params.postcode.replace(/\s+/g, ""));
    url.searchParams.set("ref", params.reference);

    return url.toString();
  }

  static verifyWebhookSignature(rawBody: string, signatureHeader: string | null): boolean {
    if (!signatureHeader || !this.webhookSecret) return false;

    const provided = signatureHeader.replace(/^sha256=/i, "").trim();
    const expectedSignature = crypto
      .createHmac("sha256", this.webhookSecret)
      .update(rawBody)
      .digest("hex");

    return safeEqual(provided, expectedSignature);
  }

  static signatureFromHeaders(headers: Headers): string | null {
    return (
      headers.get("x-tmp360-signature") ||
      headers.get("x-hub-signature-256") ||
      headers.get("x-webhook-signature") ||
      headers.get("tmp360-signature")
    );
  }
}

export function parseTmp360Payload(raw: unknown): Tmp360WebhookPayload | null {
  if (!raw || typeof raw !== "object") return null;
  const body = raw as Record<string, unknown>;
  if (body.event !== "plan.saved" && body.event !== "plan.approved") return null;
  if (typeof body.tmp360PlanId !== "string" || typeof body.externalJobId !== "string") return null;
  if (typeof body.revision !== "number") return null;
  if (body.status !== "DRAFT" && body.status !== "APPROVED") return null;
  if (!Array.isArray(body.equipmentSchedule)) return null;

  const equipmentSchedule = body.equipmentSchedule.flatMap((item) => {
    if (!item || typeof item !== "object") return [];
    const row = item as Record<string, unknown>;
    if (typeof row.tsrgdCode !== "string" || typeof row.description !== "string") return [];
    const quantity = Number(row.quantity);
    if (!Number.isFinite(quantity) || quantity < 0) return [];
    return [{ tsrgdCode: row.tsrgdCode, description: row.description, quantity: Math.round(quantity) }];
  });

  return {
    event: body.event,
    tmp360PlanId: body.tmp360PlanId,
    externalJobId: body.externalJobId,
    revision: body.revision,
    status: body.status,
    pdfUrl: typeof body.pdfUrl === "string" ? body.pdfUrl : undefined,
    signedOffBy: typeof body.signedOffBy === "string" ? body.signedOffBy : undefined,
    signalPhases: typeof body.signalPhases === "number" ? body.signalPhases : undefined,
    equipmentSchedule,
  };
}
