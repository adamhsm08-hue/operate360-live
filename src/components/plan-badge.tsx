import { PLAN_BADGE } from "@/lib/plan-status";
import type { PlanStatus } from "@/lib/types";

export function PlanBadge({ status }: { status: PlanStatus }) {
  const badge = PLAN_BADGE[status];
  return <span className={`badge ${badge.className}`}>{badge.label}</span>;
}
