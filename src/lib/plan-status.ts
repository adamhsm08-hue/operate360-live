import type { JobRecord, PlanStatus, TmPlanRecord } from "./types";

export function latestPlan(plans: TmPlanRecord[]): TmPlanRecord | null {
  if (plans.length === 0) return null;
  return [...plans].sort((a, b) => {
    if (b.revision !== a.revision) return b.revision - a.revision;
    return b.createdAt.localeCompare(a.createdAt);
  })[0];
}

export function jobPlanStatus(job: Pick<JobRecord, "tmPlans">): PlanStatus {
  const plan = latestPlan(job.tmPlans);
  if (!plan) return "NO_PLAN";
  return plan.status;
}

export const PLAN_BADGE: Record<
  PlanStatus,
  { label: string; className: string }
> = {
  NO_PLAN: {
    label: "No plan",
    className: "bg-[#6b7280] text-white",
  },
  DRAFT: {
    label: "Draft",
    className: "bg-[#f5a524] text-[#1a1204]",
  },
  APPROVED: {
    label: "Approved",
    className: "bg-[#1f9d55] text-white",
  },
  REVISION_REQUIRED: {
    label: "Revision required",
    className: "bg-[#d7263d] text-white",
  },
};
