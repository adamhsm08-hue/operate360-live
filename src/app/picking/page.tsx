import Link from "next/link";
import { PlanBadge } from "@/components/plan-badge";
import { getTenant } from "@/lib/auth";
import { jobPlanStatus } from "@/lib/plan-status";
import { listJobs } from "@/lib/repo";

export default async function PickingIndexPage() {
  const tenant = await getTenant();
  const jobs = await listJobs(tenant.organizationId);

  return (
    <main>
      <p className="ops-kicker">Depot</p>
      <h1>Picking and van load</h1>
      <p style={{ color: "var(--muted)", maxWidth: 640 }}>
        Lists are generated from the TMP360 equipment schedule when a plan is approved. Tick items in the
        warehouse, then confirm van load for the assigned gang.
      </p>
      <div className="card-grid" style={{ marginTop: "1rem" }}>
        {jobs.map((job) => {
          const picked = job.pickingItems.filter((item) => item.isChecked).length;
          const loaded = job.pickingItems.filter((item) => item.vanLoaded).length;
          return (
            <article className="panel" key={job.id}>
              <PlanBadge status={jobPlanStatus(job)} />
              <h2 style={{ marginTop: "0.6rem" }}>{job.reference}</h2>
              <p>
                {job.streetName}, {job.postcode}
              </p>
              <p style={{ color: "var(--muted)" }}>
                {job.pickingItems.length} lines · {picked} picked · {loaded} van loaded
              </p>
              <p>{job.assignments.map((row) => row.gang.callsign).join(", ") || "No gang"}</p>
              <div style={{ display: "flex", gap: "0.5rem", marginTop: "0.75rem", flexWrap: "wrap" }}>
                <Link className="btn btn-hivis" href={`/picking/${job.id}`}>
                  Depot list
                </Link>
                <Link className="btn" href={`/picking/${job.id}/van`}>
                  Van load
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </main>
  );
}
