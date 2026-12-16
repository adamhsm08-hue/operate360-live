"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireTenant } from "@/lib/auth";
import { hasDatabase } from "@/lib/env";
import {
  assignGangToJob,
  createGang,
  createJob,
  createOperative,
  createVehicle,
  deleteJob,
  ingestTmp360Payload,
  unassignGang,
  updateJob,
  updatePickingItem,
} from "@/lib/repo";
import { SAMPLE_EQUIPMENT_APPROVAL } from "@/lib/sample-data";
import { LANTRA_MODULES, type JobInput, type LantraModule } from "@/lib/types";

function jobInputFromForm(formData: FormData): JobInput {
  const speed = String(formData.get("speedLimitMph") ?? "").trim();
  return {
    reference: String(formData.get("reference") ?? ""),
    clientName: String(formData.get("clientName") ?? ""),
    postcode: String(formData.get("postcode") ?? ""),
    streetName: String(formData.get("streetName") ?? ""),
    usrn: String(formData.get("usrn") ?? ""),
    startDate: String(formData.get("startDate") ?? ""),
    endDate: String(formData.get("endDate") ?? ""),
    speedLimitMph: speed ? Number(speed) : null,
    status: String(formData.get("status") ?? "SCHEDULED"),
  };
}

export async function createJobAction(formData: FormData) {
  const tenant = await requireTenant();
  const job = await createJob(tenant.organizationId, jobInputFromForm(formData));
  revalidatePath("/");
  revalidatePath("/jobs");
  redirect(`/jobs/${job.id}`);
}

export async function updateJobAction(jobId: string, formData: FormData) {
  const tenant = await requireTenant();
  await updateJob(tenant.organizationId, jobId, jobInputFromForm(formData));
  revalidatePath("/");
  revalidatePath("/jobs");
  revalidatePath(`/jobs/${jobId}`);
  redirect(`/jobs/${jobId}`);
}

export async function deleteJobAction(jobId: string) {
  const tenant = await requireTenant();
  await deleteJob(tenant.organizationId, jobId);
  revalidatePath("/");
  revalidatePath("/jobs");
  redirect("/jobs");
}

export async function togglePickedAction(itemId: string, checked: boolean) {
  const tenant = await requireTenant();
  await updatePickingItem(tenant.organizationId, itemId, { isChecked: checked });
  revalidatePath("/picking");
}

export async function setPickedQuantityAction(itemId: string, quantity: number) {
  const tenant = await requireTenant();
  await updatePickingItem(tenant.organizationId, itemId, { pickedQuantity: quantity });
  revalidatePath("/picking");
}

export async function toggleVanLoadedAction(itemId: string, loaded: boolean) {
  const tenant = await requireTenant();
  await updatePickingItem(tenant.organizationId, itemId, { vanLoaded: loaded });
  revalidatePath("/picking");
}

export async function assignGangAction(jobId: string, formData: FormData) {
  const tenant = await requireTenant();
  const gangId = String(formData.get("gangId") ?? "");
  const notes = String(formData.get("notes") ?? "");
  await assignGangToJob(tenant.organizationId, jobId, gangId, notes);
  revalidatePath("/dispatch");
  revalidatePath(`/jobs/${jobId}`);
  revalidatePath("/picking");
}

export async function unassignGangAction(jobId: string, gangId: string) {
  const tenant = await requireTenant();
  await unassignGang(tenant.organizationId, jobId, gangId);
  revalidatePath("/dispatch");
  revalidatePath(`/jobs/${jobId}`);
}

export async function createGangAction(formData: FormData) {
  const tenant = await requireTenant();
  await createGang(tenant.organizationId, {
    name: String(formData.get("name") ?? ""),
    callsign: String(formData.get("callsign") ?? ""),
  });
  revalidatePath("/gangs");
  revalidatePath("/dispatch");
}

export async function createOperativeAction(formData: FormData) {
  const tenant = await requireTenant();
  const modules = LANTRA_MODULES.filter((mod) => formData.get(mod) === "on");
  await createOperative(tenant.organizationId, {
    name: String(formData.get("name") ?? ""),
    phone: String(formData.get("phone") ?? ""),
    lantraModules: modules as LantraModule[],
    gangId: String(formData.get("gangId") ?? "") || null,
  });
  revalidatePath("/operatives");
  revalidatePath("/gangs");
}

export async function createVehicleAction(formData: FormData) {
  const tenant = await requireTenant();
  await createVehicle(tenant.organizationId, {
    registration: String(formData.get("registration") ?? ""),
    vehicleType: String(formData.get("vehicleType") ?? ""),
    gangId: String(formData.get("gangId") ?? "") || null,
  });
  revalidatePath("/gangs");
}

export async function simulateTmp360ApprovalAction(jobId: string) {
  if (hasDatabase() && process.env.TMP360_WEBHOOK_SECRET) {
    throw new Error("Use the live TMP360 webhook when a database and secret are configured");
  }
  const tenant = await requireTenant();
  const { getJob } = await import("@/lib/repo");
  const job = await getJob(tenant.organizationId, jobId);
  if (!job) throw new Error("Job not found");
  await ingestTmp360Payload({
    event: "plan.approved",
    tmp360PlanId: job.tmPlans[0]?.tmp360PlanId || `tmp_demo_${job.id}`,
    externalJobId: job.id,
    revision: (job.tmPlans[0]?.revision ?? 0) + 1,
    status: "APPROVED",
    pdfUrl: `https://tmp360pro.co.uk/plans/${job.reference}/signed.pdf`,
    signedOffBy: "Demo TMP designer",
    signalPhases: 2,
    equipmentSchedule: SAMPLE_EQUIPMENT_APPROVAL,
  });
  revalidatePath("/");
  revalidatePath(`/jobs/${jobId}`);
  revalidatePath("/picking");
}
