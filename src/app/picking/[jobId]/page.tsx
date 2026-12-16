import Link from "next/link";
import { notFound } from "next/navigation";
import { PickingTable } from "@/components/picking-table";
import { PlanBadge } from "@/components/plan-badge";
import { PrintButton } from "@/components/print-button";
import { getTenant } from "@/lib/auth";
import { formatDate } from "@/lib/format";
import { jobPlanStatus } from "@/lib/plan-status";
import { getJob } from "@/lib/repo";

export default async function DepotPickingPage({ params }: { params: Promise<{ jobId: string }> }) {
  const { jobId } = await params;
  const tenant = await getTenant();
  const job = await getJob(tenant.organizationId, jobId);
  if (!job) notFound();

  return (
    <main>
      <div className="ops-top">
        <div>
          <p className="ops-kicker">Depot picking list</p>
          <h1>{job.reference}</h1>
          <p>
            {job.streetName}, {job.postcode} · {formatDate(job.startDate)}
          </p>
          <PlanBadge status={jobPlanStatus(job)} />
        </div>
        <div className="no-print" style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
          <PrintButton label="Print picking list" />
          <Link className="btn" href={`/picking/${job.id}/van`}>
            Van load list
          </Link>
        </div>
      </div>
      <section className="panel">
        <p>
          Gang: {job.assignments.map((row) => `${row.gang.callsign} (${row.gang.vehicles.map((v) => v.registration).join(", ") || "no vehicle"})`).join(" · ") || "Unassigned"}
        </p>
        <PickingTable items={job.pickingItems} mode="depot" />
        <p style={{ marginTop: "1.5rem" }}>Picker ______________________ Date ______________</p>
      </section>
    </main>
  );
}
