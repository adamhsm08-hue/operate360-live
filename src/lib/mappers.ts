import type { Dispatch, Gang, Job, Operative, PickingItem, TmPlan, Vehicle } from "@prisma/client";
import type {
  DispatchRecord,
  GangRecord,
  JobRecord,
  OperativeRecord,
  PickingItemRecord,
  TmPlanRecord,
  VehicleRecord,
} from "./types";

type GangWithCrew = Gang & { operatives: Operative[]; vehicles: Vehicle[] };
type JobWithRelations = Job & {
  tmPlans: TmPlan[];
  pickingItems: PickingItem[];
  assignments: Array<Dispatch & { gang: GangWithCrew }>;
};

export function mapOperative(row: Operative): OperativeRecord {
  return {
    id: row.id,
    organizationId: row.organizationId,
    name: row.name,
    phone: row.phone,
    lantraModules: row.lantraModules,
    gangId: row.gangId,
  };
}

export function mapVehicle(row: Vehicle): VehicleRecord {
  return {
    id: row.id,
    organizationId: row.organizationId,
    registration: row.registration,
    vehicleType: row.vehicleType,
    gangId: row.gangId,
  };
}

export function mapGang(row: GangWithCrew): GangRecord {
  return {
    id: row.id,
    organizationId: row.organizationId,
    name: row.name,
    callsign: row.callsign,
    operatives: row.operatives.map(mapOperative),
    vehicles: row.vehicles.map(mapVehicle),
  };
}

export function mapPlan(row: TmPlan): TmPlanRecord {
  return {
    id: row.id,
    jobId: row.jobId,
    tmp360PlanId: row.tmp360PlanId,
    revision: row.revision,
    status: row.status,
    pdfUrl: row.pdfUrl,
    signedOffBy: row.signedOffBy,
    signedOffAt: row.signedOffAt?.toISOString() ?? null,
    signalPhases: row.signalPhases,
    createdAt: row.createdAt.toISOString(),
  };
}

export function mapPickingItem(row: PickingItem): PickingItemRecord {
  return {
    id: row.id,
    jobId: row.jobId,
    tsrgdCode: row.tsrgdCode,
    description: row.description,
    quantity: row.quantity,
    pickedQuantity: row.pickedQuantity,
    isChecked: row.isChecked,
    vanLoaded: row.vanLoaded,
  };
}

export function mapDispatch(row: Dispatch & { gang: GangWithCrew }): DispatchRecord {
  return {
    id: row.id,
    jobId: row.jobId,
    gangId: row.gangId,
    assignedAt: row.assignedAt.toISOString(),
    notes: row.notes,
    gang: mapGang(row.gang),
  };
}

export function mapJob(row: JobWithRelations): JobRecord {
  return {
    id: row.id,
    organizationId: row.organizationId,
    reference: row.reference,
    clientName: row.clientName,
    postcode: row.postcode,
    streetName: row.streetName,
    usrn: row.usrn,
    startDate: row.startDate.toISOString(),
    endDate: row.endDate.toISOString(),
    speedLimitMph: row.speedLimitMph,
    status: row.status,
    tmPlans: row.tmPlans.map(mapPlan),
    pickingItems: row.pickingItems.map(mapPickingItem),
    assignments: row.assignments.map(mapDispatch),
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export const jobInclude = {
  tmPlans: { orderBy: { revision: "desc" as const } },
  pickingItems: { orderBy: { tsrgdCode: "asc" as const } },
  assignments: {
    include: {
      gang: { include: { operatives: true, vehicles: true } },
    },
  },
};
