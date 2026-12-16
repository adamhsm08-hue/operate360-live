import type {
  GangRecord,
  JobRecord,
  OperativeRecord,
  PickingItemRecord,
  TmPlanRecord,
  VehicleRecord,
} from "./types";

export const DEMO_ORG_ID = "org_demo_east_anglia";
export const DEMO_ORG_NAME = "East Anglia TM Ltd";

function iso(date: string): string {
  return new Date(`${date}T00:00:00.000Z`).toISOString();
}

const now = "2026-12-14T08:00:00.000Z";

export const sampleOperatives: OperativeRecord[] = [
  {
    id: "op_harris",
    organizationId: DEMO_ORG_ID,
    name: "Liam Harris",
    phone: "07700 900112",
    lantraModules: ["M1", "M2", "M6"],
    gangId: "gang_alpha",
  },
  {
    id: "op_patel",
    organizationId: DEMO_ORG_ID,
    name: "Aisha Patel",
    phone: "07700 900248",
    lantraModules: ["M1", "M2", "M3", "M7"],
    gangId: "gang_alpha",
  },
  {
    id: "op_brennan",
    organizationId: DEMO_ORG_ID,
    name: "Connor Brennan",
    phone: "07700 900331",
    lantraModules: ["M1", "M6"],
    gangId: "gang_bravo",
  },
  {
    id: "op_owusu",
    organizationId: DEMO_ORG_ID,
    name: "Kwame Owusu",
    phone: "07700 900417",
    lantraModules: ["M1", "M2", "M3", "M4", "M5"],
    gangId: "gang_bravo",
  },
  {
    id: "op_shaw",
    organizationId: DEMO_ORG_ID,
    name: "Megan Shaw",
    phone: "07700 900582",
    lantraModules: ["M1", "M2", "M7"],
    gangId: "gang_charlie",
  },
  {
    id: "op_reid",
    organizationId: DEMO_ORG_ID,
    name: "Callum Reid",
    phone: "07700 900663",
    lantraModules: ["M1"],
    gangId: null,
  },
];

export const sampleVehicles: VehicleRecord[] = [
  {
    id: "veh_ipv",
    organizationId: DEMO_ORG_ID,
    registration: "YK21 TMP",
    vehicleType: "IPV 7.5t",
    gangId: "gang_alpha",
  },
  {
    id: "veh_pickup",
    organizationId: DEMO_ORG_ID,
    registration: "BN70 TMX",
    vehicleType: "Crew pickup",
    gangId: "gang_alpha",
  },
  {
    id: "veh_box",
    organizationId: DEMO_ORG_ID,
    registration: "LX19 VAN",
    vehicleType: "Box van",
    gangId: "gang_bravo",
  },
  {
    id: "veh_signals",
    organizationId: DEMO_ORG_ID,
    registration: "PF22 SIG",
    vehicleType: "Signals trailer",
    gangId: "gang_charlie",
  },
];

export const sampleGangs: GangRecord[] = [
  {
    id: "gang_alpha",
    organizationId: DEMO_ORG_ID,
    name: "Ipswich Alpha",
    callsign: "ALPHA",
    operatives: sampleOperatives.filter((o) => o.gangId === "gang_alpha"),
    vehicles: sampleVehicles.filter((v) => v.gangId === "gang_alpha"),
  },
  {
    id: "gang_bravo",
    organizationId: DEMO_ORG_ID,
    name: "Norwich Bravo",
    callsign: "BRAVO",
    operatives: sampleOperatives.filter((o) => o.gangId === "gang_bravo"),
    vehicles: sampleVehicles.filter((v) => v.gangId === "gang_bravo"),
  },
  {
    id: "gang_charlie",
    organizationId: DEMO_ORG_ID,
    name: "Cambridge Charlie",
    callsign: "CHARLIE",
    operatives: sampleOperatives.filter((o) => o.gangId === "gang_charlie"),
    vehicles: sampleVehicles.filter((v) => v.gangId === "gang_charlie"),
  },
];

function items(
  jobId: string,
  rows: Array<[string, string, number, number?, boolean?, boolean?]>,
): PickingItemRecord[] {
  return rows.map(([tsrgdCode, description, quantity, pickedQuantity = 0, isChecked = false, vanLoaded = false], index) => ({
    id: `${jobId}_item_${index + 1}`,
    jobId,
    tsrgdCode,
    description,
    quantity,
    pickedQuantity,
    isChecked,
    vanLoaded,
  }));
}

function plan(
  jobId: string,
  tmp360PlanId: string,
  status: TmPlanRecord["status"],
  revision: number,
  extras: Partial<TmPlanRecord> = {},
): TmPlanRecord {
  return {
    id: `${jobId}_plan`,
    jobId,
    tmp360PlanId,
    revision,
    status,
    pdfUrl: extras.pdfUrl ?? null,
    signedOffBy: extras.signedOffBy ?? null,
    signedOffAt: extras.signedOffAt ?? null,
    signalPhases: extras.signalPhases ?? null,
    createdAt: extras.createdAt ?? now,
  };
}

export function createSampleJobs(): JobRecord[] {
  const alpha = sampleGangs[0];
  const bravo = sampleGangs[1];
  const charlie = sampleGangs[2];

  return [
    {
      id: "job_0842",
      organizationId: DEMO_ORG_ID,
      reference: "JOB-2026-0842",
      clientName: "UK Power Networks",
      postcode: "IP4 5BU",
      streetName: "Felixstowe Road",
      usrn: "39001234",
      startDate: iso("2026-12-16"),
      endDate: iso("2026-12-18"),
      speedLimitMph: 30,
      status: "IN_PROGRESS",
      tmPlans: [
        plan("job_0842", "tmp_plan_0842", "APPROVED", 2, {
          pdfUrl: "https://tmp360pro.co.uk/plans/tmp_plan_0842/rev2.pdf",
          signedOffBy: "R. Cole, TMP designer",
          signedOffAt: "2026-12-13T16:20:00.000Z",
          signalPhases: 2,
        }),
      ],
      pickingItems: items("job_0842", [
        ["7001", "Road Works Ahead (750mm)", 8, 8, true, true],
        ["7001.1", "Road Works Ahead supplementary plate", 8, 8, true, false],
        ["CONE-750", "750mm traffic cone", 40, 32, false, false],
        ["610", "Arrow / keep left 750mm", 4, 4, true, true],
        ["FRAME-A", "Sign frame A-frame", 10, 6, false, false],
        ["BAG-25", "Sandbag 25kg", 20, 0, false, false],
        ["SIG-2", "Portable two-way traffic signals", 1, 0, false, false],
      ]),
      assignments: [
        {
          id: "disp_0842",
          jobId: "job_0842",
          gangId: alpha.id,
          assignedAt: "2026-12-15T06:30:00.000Z",
          notes: "Night possession, two-way signals",
          gang: alpha,
        },
      ],
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "job_0851",
      organizationId: DEMO_ORG_ID,
      reference: "JOB-2026-0851",
      clientName: "Cadent Gas",
      postcode: "NR1 3DD",
      streetName: "King Street",
      usrn: "23405678",
      startDate: iso("2026-12-17"),
      endDate: iso("2026-12-19"),
      speedLimitMph: 20,
      status: "SCHEDULED",
      tmPlans: [plan("job_0851", "tmp_plan_0851", "DRAFT", 1, { signalPhases: 3 })],
      pickingItems: [],
      assignments: [],
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "job_0860",
      organizationId: DEMO_ORG_ID,
      reference: "JOB-2026-0860",
      clientName: "Suffolk Highways",
      postcode: "IP1 2AB",
      streetName: "Princes Street",
      usrn: "39004567",
      startDate: iso("2026-12-18"),
      endDate: iso("2026-12-18"),
      speedLimitMph: 30,
      status: "SCHEDULED",
      tmPlans: [],
      pickingItems: [],
      assignments: [],
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "job_0833",
      organizationId: DEMO_ORG_ID,
      reference: "JOB-2026-0833",
      clientName: "Anglian Water",
      postcode: "CO1 1UN",
      streetName: "High Street",
      usrn: "15007890",
      startDate: iso("2026-12-15"),
      endDate: iso("2026-12-20"),
      speedLimitMph: 30,
      status: "SCHEDULED",
      tmPlans: [
        plan("job_0833", "tmp_plan_0833", "REVISION_REQUIRED", 3, {
          pdfUrl: "https://tmp360pro.co.uk/plans/tmp_plan_0833/rev2.pdf",
          signedOffBy: "R. Cole, TMP designer",
          signedOffAt: "2026-12-10T11:00:00.000Z",
          signalPhases: 4,
        }),
      ],
      pickingItems: items("job_0833", [
        ["7001", "Road Works Ahead (750mm)", 6],
        ["543", "Traffic signals ahead", 4],
        ["CONE-750", "750mm traffic cone", 50],
        ["SIG-4", "Portable four-way traffic signals", 1],
      ]),
      assignments: [
        {
          id: "disp_0833",
          jobId: "job_0833",
          gangId: bravo.id,
          assignedAt: "2026-12-14T07:00:00.000Z",
          notes: "Hold van load until revised plan is signed off",
          gang: bravo,
        },
      ],
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "job_0872",
      organizationId: DEMO_ORG_ID,
      reference: "JOB-2026-0872",
      clientName: "Openreach",
      postcode: "CB2 1TN",
      streetName: "Hills Road",
      usrn: "27003321",
      startDate: iso("2026-12-16"),
      endDate: iso("2026-12-17"),
      speedLimitMph: 30,
      status: "SCHEDULED",
      tmPlans: [
        plan("job_0872", "tmp_plan_0872", "APPROVED", 1, {
          pdfUrl: "https://tmp360pro.co.uk/plans/tmp_plan_0872/rev1.pdf",
          signedOffBy: "S. Nguyen, TMP designer",
          signedOffAt: "2026-12-14T09:45:00.000Z",
          signalPhases: 2,
        }),
      ],
      pickingItems: items("job_0872", [
        ["7001", "Road Works Ahead (750mm)", 6],
        ["7010.1", "Pedestrian diversion", 4],
        ["CONE-750", "750mm traffic cone", 28],
        ["FRAME-A", "Sign frame A-frame", 8],
        ["BAG-25", "Sandbag 25kg", 16],
        ["629.2A", "Pedestrians keep left", 4],
      ]),
      assignments: [
        {
          id: "disp_0872",
          jobId: "job_0872",
          gangId: charlie.id,
          assignedAt: "2026-12-15T18:00:00.000Z",
          notes: "Footway closure with pedestrian diversion",
          gang: charlie,
        },
      ],
      createdAt: now,
      updatedAt: now,
    },
  ];
}

export const SAMPLE_EQUIPMENT_APPROVAL = [
  { tsrgdCode: "7001", description: "Road Works Ahead (750mm)", quantity: 8 },
  { tsrgdCode: "CONE-750", description: "750mm traffic cone", quantity: 36 },
  { tsrgdCode: "610", description: "Arrow / keep left 750mm", quantity: 4 },
  { tsrgdCode: "FRAME-A", description: "Sign frame A-frame", quantity: 8 },
  { tsrgdCode: "BAG-25", description: "Sandbag 25kg", quantity: 16 },
  { tsrgdCode: "SIG-2", description: "Portable two-way traffic signals", quantity: 1 },
];
