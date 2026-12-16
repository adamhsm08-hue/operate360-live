import { hasDatabase } from "./env";
import { getDemoState, newId, refreshGangLinks } from "./demo-store";
import { isUkPostcode, normalisePostcode } from "./format";
import { latestPlan } from "./plan-status";
import type { Tmp360WebhookPayload } from "./tmp360-service";
import type {
  GangRecord,
  JobInput,
  JobRecord,
  LantraModule,
  OperativeRecord,
  PlanStatus,
  VehicleRecord,
} from "./types";

function validateJobInput(input: JobInput): JobInput {
  const reference = input.reference.trim().toUpperCase();
  const clientName = input.clientName.trim();
  const streetName = input.streetName.trim();
  const postcode = normalisePostcode(input.postcode);
  if (!reference || !clientName || !streetName) {
    throw new Error("Reference, client and street are required");
  }
  if (!isUkPostcode(postcode)) {
    throw new Error("Enter a valid UK postcode");
  }
  const start = new Date(input.startDate);
  const end = new Date(input.endDate);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    throw new Error("Start and end dates are required");
  }
  if (end < start) {
    throw new Error("End date cannot be before start date");
  }
  return {
    ...input,
    reference,
    clientName,
    streetName,
    postcode,
    usrn: input.usrn?.trim() || null,
    speedLimitMph: input.speedLimitMph ?? null,
    status: input.status || "SCHEDULED",
  };
}

function sortJobs(jobs: JobRecord[]): JobRecord[] {
  return [...jobs].sort((a, b) => a.startDate.localeCompare(b.startDate) || a.reference.localeCompare(b.reference));
}

async function prismaRepo() {
  const { getPrisma } = await import("./prisma");
  const { jobInclude, mapGang, mapJob, mapOperative, mapVehicle } = await import("./mappers");
  return { prisma: getPrisma(), jobInclude, mapGang, mapJob, mapOperative, mapVehicle };
}

export async function listJobs(organizationId: string): Promise<JobRecord[]> {
  if (!hasDatabase()) {
    return sortJobs(getDemoState().jobs.filter((job) => job.organizationId === organizationId));
  }
  const { prisma, jobInclude, mapJob } = await prismaRepo();
  const rows = await prisma.job.findMany({
    where: { organizationId },
    include: jobInclude,
    orderBy: [{ startDate: "asc" }, { reference: "asc" }],
  });
  return rows.map(mapJob);
}

export async function getJob(organizationId: string, jobId: string): Promise<JobRecord | null> {
  if (!hasDatabase()) {
    return getDemoState().jobs.find((job) => job.organizationId === organizationId && job.id === jobId) ?? null;
  }
  const { prisma, jobInclude, mapJob } = await prismaRepo();
  const row = await prisma.job.findFirst({
    where: { id: jobId, organizationId },
    include: jobInclude,
  });
  return row ? mapJob(row) : null;
}

export async function getJobById(jobId: string): Promise<JobRecord | null> {
  if (!hasDatabase()) {
    return getDemoState().jobs.find((job) => job.id === jobId) ?? null;
  }
  const { prisma, jobInclude, mapJob } = await prismaRepo();
  const row = await prisma.job.findUnique({ where: { id: jobId }, include: jobInclude });
  return row ? mapJob(row) : null;
}

export async function createJob(organizationId: string, input: JobInput): Promise<JobRecord> {
  const data = validateJobInput(input);
  if (!hasDatabase()) {
    const state = getDemoState();
    if (state.jobs.some((job) => job.organizationId === organizationId && job.reference === data.reference)) {
      throw new Error("A job with that reference already exists");
    }
    const now = new Date().toISOString();
    const job: JobRecord = {
      id: newId("job"),
      organizationId,
      reference: data.reference,
      clientName: data.clientName,
      postcode: data.postcode,
      streetName: data.streetName,
      usrn: data.usrn ?? null,
      startDate: new Date(data.startDate).toISOString(),
      endDate: new Date(data.endDate).toISOString(),
      speedLimitMph: data.speedLimitMph ?? null,
      status: data.status || "SCHEDULED",
      tmPlans: [],
      pickingItems: [],
      assignments: [],
      createdAt: now,
      updatedAt: now,
    };
    state.jobs.push(job);
    return job;
  }
  const { prisma, jobInclude, mapJob } = await prismaRepo();
  try {
    const row = await prisma.job.create({
      data: {
        organizationId,
        reference: data.reference,
        clientName: data.clientName,
        postcode: data.postcode,
        streetName: data.streetName,
        usrn: data.usrn,
        startDate: new Date(data.startDate),
        endDate: new Date(data.endDate),
        speedLimitMph: data.speedLimitMph,
        status: data.status || "SCHEDULED",
      },
      include: jobInclude,
    });
    return mapJob(row);
  } catch {
    throw new Error("Could not create job. Check the reference is unique.");
  }
}

export async function updateJob(organizationId: string, jobId: string, input: JobInput): Promise<JobRecord> {
  const data = validateJobInput(input);
  if (!hasDatabase()) {
    const state = getDemoState();
    const job = state.jobs.find((row) => row.id === jobId && row.organizationId === organizationId);
    if (!job) throw new Error("Job not found");
    Object.assign(job, {
      reference: data.reference,
      clientName: data.clientName,
      postcode: data.postcode,
      streetName: data.streetName,
      usrn: data.usrn ?? null,
      startDate: new Date(data.startDate).toISOString(),
      endDate: new Date(data.endDate).toISOString(),
      speedLimitMph: data.speedLimitMph ?? null,
      status: data.status || job.status,
      updatedAt: new Date().toISOString(),
    });
    return job;
  }
  const { prisma, jobInclude, mapJob } = await prismaRepo();
  const existing = await prisma.job.findFirst({ where: { id: jobId, organizationId } });
  if (!existing) throw new Error("Job not found");
  const row = await prisma.job.update({
    where: { id: jobId },
    data: {
      reference: data.reference,
      clientName: data.clientName,
      postcode: data.postcode,
      streetName: data.streetName,
      usrn: data.usrn,
      startDate: new Date(data.startDate),
      endDate: new Date(data.endDate),
      speedLimitMph: data.speedLimitMph,
      status: data.status || existing.status,
    },
    include: jobInclude,
  });
  return mapJob(row);
}

export async function deleteJob(organizationId: string, jobId: string): Promise<void> {
  if (!hasDatabase()) {
    const state = getDemoState();
    state.jobs = state.jobs.filter((job) => !(job.id === jobId && job.organizationId === organizationId));
    return;
  }
  const { prisma } = await prismaRepo();
  const existing = await prisma.job.findFirst({ where: { id: jobId, organizationId } });
  if (!existing) throw new Error("Job not found");
  await prisma.job.delete({ where: { id: jobId } });
}

export async function listGangs(organizationId: string): Promise<GangRecord[]> {
  if (!hasDatabase()) {
    const state = getDemoState();
    refreshGangLinks(state);
    return state.gangs.filter((gang) => gang.organizationId === organizationId);
  }
  const { prisma, mapGang } = await prismaRepo();
  const rows = await prisma.gang.findMany({
    where: { organizationId },
    include: { operatives: true, vehicles: true },
    orderBy: { callsign: "asc" },
  });
  return rows.map(mapGang);
}

export async function listOperatives(organizationId: string): Promise<OperativeRecord[]> {
  if (!hasDatabase()) {
    return getDemoState().operatives.filter((row) => row.organizationId === organizationId);
  }
  const { prisma, mapOperative } = await prismaRepo();
  const rows = await prisma.operative.findMany({
    where: { organizationId },
    orderBy: { name: "asc" },
  });
  return rows.map(mapOperative);
}

export async function listVehicles(organizationId: string): Promise<VehicleRecord[]> {
  if (!hasDatabase()) {
    return getDemoState().vehicles.filter((row) => row.organizationId === organizationId);
  }
  const { prisma, mapVehicle } = await prismaRepo();
  const rows = await prisma.vehicle.findMany({
    where: { organizationId },
    orderBy: { registration: "asc" },
  });
  return rows.map(mapVehicle);
}

export async function createGang(
  organizationId: string,
  input: { name: string; callsign: string },
): Promise<void> {
  const name = input.name.trim();
  const callsign = input.callsign.trim().toUpperCase();
  if (!name || !callsign) throw new Error("Gang name and callsign are required");
  if (!hasDatabase()) {
    const state = getDemoState();
    state.gangs.push({
      id: newId("gang"),
      organizationId,
      name,
      callsign,
      operatives: [],
      vehicles: [],
    });
    return;
  }
  const { prisma } = await prismaRepo();
  await prisma.gang.create({ data: { organizationId, name, callsign } });
}

export async function createOperative(
  organizationId: string,
  input: { name: string; phone?: string; lantraModules: LantraModule[]; gangId?: string | null },
): Promise<void> {
  const name = input.name.trim();
  if (!name) throw new Error("Operative name is required");
  if (!hasDatabase()) {
    getDemoState().operatives.push({
      id: newId("op"),
      organizationId,
      name,
      phone: input.phone?.trim() || null,
      lantraModules: input.lantraModules,
      gangId: input.gangId || null,
    });
    refreshGangLinks(getDemoState());
    return;
  }
  const { prisma } = await prismaRepo();
  await prisma.operative.create({
    data: {
      organizationId,
      name,
      phone: input.phone?.trim() || null,
      lantraModules: input.lantraModules,
      gangId: input.gangId || null,
    },
  });
}

export async function createVehicle(
  organizationId: string,
  input: { registration: string; vehicleType: string; gangId?: string | null },
): Promise<void> {
  const registration = input.registration.trim().toUpperCase();
  const vehicleType = input.vehicleType.trim();
  if (!registration || !vehicleType) throw new Error("Registration and vehicle type are required");
  if (!hasDatabase()) {
    getDemoState().vehicles.push({
      id: newId("veh"),
      organizationId,
      registration,
      vehicleType,
      gangId: input.gangId || null,
    });
    refreshGangLinks(getDemoState());
    return;
  }
  const { prisma } = await prismaRepo();
  await prisma.vehicle.create({
    data: {
      organizationId,
      registration,
      vehicleType,
      gangId: input.gangId || null,
    },
  });
}

export async function assignGangToJob(
  organizationId: string,
  jobId: string,
  gangId: string,
  notes?: string,
): Promise<void> {
  const job = await getJob(organizationId, jobId);
  if (!job) throw new Error("Job not found");
  const gangs = await listGangs(organizationId);
  if (!gangs.some((gang) => gang.id === gangId)) throw new Error("Gang not found");

  if (!hasDatabase()) {
    const state = getDemoState();
    const demoJob = state.jobs.find((row) => row.id === jobId)!;
    const gang = state.gangs.find((row) => row.id === gangId)!;
    demoJob.assignments = demoJob.assignments.filter((row) => row.gangId !== gangId);
    demoJob.assignments.push({
      id: newId("disp"),
      jobId,
      gangId,
      assignedAt: new Date().toISOString(),
      notes: notes?.trim() || null,
      gang,
    });
    return;
  }
  const { prisma } = await prismaRepo();
  await prisma.dispatch.upsert({
    where: { jobId_gangId: { jobId, gangId } },
    update: { notes: notes?.trim() || null },
    create: { jobId, gangId, notes: notes?.trim() || null },
  });
}

export async function unassignGang(organizationId: string, jobId: string, gangId: string): Promise<void> {
  const job = await getJob(organizationId, jobId);
  if (!job) throw new Error("Job not found");
  if (!hasDatabase()) {
    const demoJob = getDemoState().jobs.find((row) => row.id === jobId);
    if (demoJob) demoJob.assignments = demoJob.assignments.filter((row) => row.gangId !== gangId);
    return;
  }
  const { prisma } = await prismaRepo();
  await prisma.dispatch.deleteMany({ where: { jobId, gangId } });
}

export async function updatePickingItem(
  organizationId: string,
  itemId: string,
  patch: { isChecked?: boolean; pickedQuantity?: number; vanLoaded?: boolean },
): Promise<void> {
  if (!hasDatabase()) {
    const item = getDemoState()
      .jobs.flatMap((job) => job.pickingItems)
      .find((row) => row.id === itemId);
    if (!item) throw new Error("Picking item not found");
    const job = getDemoState().jobs.find((row) => row.id === item.jobId);
    if (!job || job.organizationId !== organizationId) throw new Error("Picking item not found");
    if (typeof patch.isChecked === "boolean") {
      item.isChecked = patch.isChecked;
      if (patch.isChecked && item.pickedQuantity === 0) item.pickedQuantity = item.quantity;
      if (!patch.isChecked) item.pickedQuantity = 0;
    }
    if (typeof patch.pickedQuantity === "number") {
      item.pickedQuantity = Math.max(0, Math.min(item.quantity, Math.round(patch.pickedQuantity)));
      item.isChecked = item.pickedQuantity >= item.quantity;
    }
    if (typeof patch.vanLoaded === "boolean") item.vanLoaded = patch.vanLoaded;
    return;
  }
  const { prisma } = await prismaRepo();
  const item = await prisma.pickingItem.findFirst({
    where: { id: itemId, job: { organizationId } },
  });
  if (!item) throw new Error("Picking item not found");
  const nextChecked = patch.isChecked ?? item.isChecked;
  let pickedQuantity = patch.pickedQuantity ?? item.pickedQuantity;
  if (typeof patch.isChecked === "boolean") {
    pickedQuantity = patch.isChecked ? (pickedQuantity || item.quantity) : 0;
  }
  if (typeof patch.pickedQuantity === "number") {
    pickedQuantity = Math.max(0, Math.min(item.quantity, Math.round(patch.pickedQuantity)));
  }
  await prisma.pickingItem.update({
    where: { id: itemId },
    data: {
      isChecked: typeof patch.pickedQuantity === "number" ? pickedQuantity >= item.quantity : nextChecked,
      pickedQuantity,
      vanLoaded: patch.vanLoaded ?? item.vanLoaded,
    },
  });
}

function nextPlanStatus(payload: Tmp360WebhookPayload, previous: PlanStatus | null): PlanStatus {
  if (payload.event === "plan.approved" || payload.status === "APPROVED") return "APPROVED";
  if (previous === "APPROVED" || previous === "REVISION_REQUIRED") return "REVISION_REQUIRED";
  return "DRAFT";
}

export async function ingestTmp360Payload(payload: Tmp360WebhookPayload): Promise<JobRecord> {
  const job = await getJobById(payload.externalJobId);
  if (!job) throw new Error("Job not found for webhook");

  const previous = latestPlan(job.tmPlans)?.status ?? null;
  const status = nextPlanStatus(payload, previous);

  if (!hasDatabase()) {
    const demoJob = getDemoState().jobs.find((row) => row.id === job.id)!;
    const existing = demoJob.tmPlans.find((plan) => plan.tmp360PlanId === payload.tmp360PlanId);
    const record = {
      id: existing?.id ?? newId("plan"),
      jobId: demoJob.id,
      tmp360PlanId: payload.tmp360PlanId,
      revision: payload.revision,
      status,
      pdfUrl: payload.pdfUrl ?? existing?.pdfUrl ?? null,
      signedOffBy: payload.signedOffBy ?? existing?.signedOffBy ?? null,
      signedOffAt:
        status === "APPROVED" ? new Date().toISOString() : existing?.signedOffAt ?? null,
      signalPhases: payload.signalPhases ?? existing?.signalPhases ?? null,
      createdAt: existing?.createdAt ?? new Date().toISOString(),
    };
    demoJob.tmPlans = [...demoJob.tmPlans.filter((plan) => plan.tmp360PlanId !== payload.tmp360PlanId), record];
    if (payload.event === "plan.approved" || payload.equipmentSchedule.length > 0) {
      demoJob.pickingItems = payload.equipmentSchedule.map((item, index) => ({
        id: newId(`item${index}`),
        jobId: demoJob.id,
        tsrgdCode: item.tsrgdCode,
        description: item.description,
        quantity: item.quantity,
        pickedQuantity: 0,
        isChecked: false,
        vanLoaded: false,
      }));
    }
    demoJob.updatedAt = new Date().toISOString();
    return demoJob;
  }

  const { prisma, jobInclude, mapJob } = await prismaRepo();
  await prisma.tmPlan.upsert({
    where: { tmp360PlanId: payload.tmp360PlanId },
    update: {
      jobId: job.id,
      revision: payload.revision,
      status,
      pdfUrl: payload.pdfUrl,
      signedOffBy: payload.signedOffBy,
      signedOffAt: status === "APPROVED" ? new Date() : undefined,
      signalPhases: payload.signalPhases,
    },
    create: {
      jobId: job.id,
      tmp360PlanId: payload.tmp360PlanId,
      revision: payload.revision,
      status,
      pdfUrl: payload.pdfUrl,
      signedOffBy: payload.signedOffBy,
      signedOffAt: status === "APPROVED" ? new Date() : null,
      signalPhases: payload.signalPhases,
    },
  });

  if (payload.event === "plan.approved" || payload.equipmentSchedule.length > 0) {
    await prisma.$transaction([
      prisma.pickingItem.deleteMany({ where: { jobId: job.id } }),
      ...(payload.equipmentSchedule.length > 0
        ? [
            prisma.pickingItem.createMany({
              data: payload.equipmentSchedule.map((item) => ({
                jobId: job.id,
                tsrgdCode: item.tsrgdCode,
                description: item.description,
                quantity: item.quantity,
              })),
            }),
          ]
        : []),
    ]);
  }

  const updated = await prisma.job.findUniqueOrThrow({ where: { id: job.id }, include: jobInclude });
  return mapJob(updated);
}
