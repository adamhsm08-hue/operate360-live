export type PlanStatus = "NO_PLAN" | "DRAFT" | "APPROVED" | "REVISION_REQUIRED";

export type LantraModule = "M1" | "M2" | "M3" | "M4" | "M5" | "M6" | "M7";

export const LANTRA_MODULES: LantraModule[] = ["M1", "M2", "M3", "M4", "M5", "M6", "M7"];

export const LANTRA_LABELS: Record<LantraModule, string> = {
  M1: "Signing, lighting and guarding",
  M2: "Portable traffic signals",
  M3: "Dual carriageway works",
  M4: "High-speed dual carriageway",
  M5: "Convoy working",
  M6: "Stop/Go boards",
  M7: "Multi-way signals",
};

export const JOB_STATUSES = ["SCHEDULED", "IN_PROGRESS", "COMPLETE", "CANCELLED"] as const;
export type JobStatus = (typeof JOB_STATUSES)[number];

export type TmPlanRecord = {
  id: string;
  jobId: string;
  tmp360PlanId: string;
  revision: number;
  status: PlanStatus;
  pdfUrl: string | null;
  signedOffBy: string | null;
  signedOffAt: string | null;
  signalPhases: number | null;
  createdAt: string;
};

export type PickingItemRecord = {
  id: string;
  jobId: string;
  tsrgdCode: string;
  description: string;
  quantity: number;
  pickedQuantity: number;
  isChecked: boolean;
  vanLoaded: boolean;
};

export type OperativeRecord = {
  id: string;
  organizationId: string;
  name: string;
  phone: string | null;
  lantraModules: LantraModule[];
  gangId: string | null;
};

export type VehicleRecord = {
  id: string;
  organizationId: string;
  registration: string;
  vehicleType: string;
  gangId: string | null;
};

export type GangRecord = {
  id: string;
  organizationId: string;
  name: string;
  callsign: string;
  operatives: OperativeRecord[];
  vehicles: VehicleRecord[];
};

export type DispatchRecord = {
  id: string;
  jobId: string;
  gangId: string;
  assignedAt: string;
  notes: string | null;
  gang: GangRecord;
};

export type JobRecord = {
  id: string;
  organizationId: string;
  reference: string;
  clientName: string;
  postcode: string;
  streetName: string;
  usrn: string | null;
  startDate: string;
  endDate: string;
  speedLimitMph: number | null;
  status: string;
  tmPlans: TmPlanRecord[];
  pickingItems: PickingItemRecord[];
  assignments: DispatchRecord[];
  createdAt: string;
  updatedAt: string;
};

export type JobInput = {
  reference: string;
  clientName: string;
  postcode: string;
  streetName: string;
  usrn?: string | null;
  startDate: string;
  endDate: string;
  speedLimitMph?: number | null;
  status?: string;
};

export type TenantContext = {
  organizationId: string;
  organizationName: string;
  mode: "demo" | "live";
  clerkEnabled: boolean;
  databaseEnabled: boolean;
};
