import {
  createSampleJobs,
  DEMO_ORG_ID,
  sampleGangs,
  sampleOperatives,
  sampleVehicles,
} from "./sample-data";
import type {
  GangRecord,
  JobRecord,
  OperativeRecord,
  VehicleRecord,
} from "./types";

type DemoState = {
  jobs: JobRecord[];
  gangs: GangRecord[];
  operatives: OperativeRecord[];
  vehicles: VehicleRecord[];
};

const cache = globalThis as unknown as { operate360Demo?: DemoState };

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function seed(): DemoState {
  return {
    jobs: createSampleJobs(),
    gangs: clone(sampleGangs),
    operatives: clone(sampleOperatives),
    vehicles: clone(sampleVehicles),
  };
}

export function getDemoState(): DemoState {
  cache.operate360Demo ??= seed();
  return cache.operate360Demo;
}

export function refreshGangLinks(state: DemoState): void {
  for (const gang of state.gangs) {
    gang.operatives = state.operatives.filter((op) => op.gangId === gang.id);
    gang.vehicles = state.vehicles.filter((vehicle) => vehicle.gangId === gang.id);
  }
  for (const job of state.jobs) {
    job.assignments = job.assignments.map((assignment) => ({
      ...assignment,
      gang: state.gangs.find((gang) => gang.id === assignment.gangId) ?? assignment.gang,
    }));
  }
}

export function newId(prefix: string): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36)}`;
}

export { DEMO_ORG_ID };
