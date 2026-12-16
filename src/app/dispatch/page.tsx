import Link from "next/link";
import { PlanBadge } from "@/components/plan-badge";
import { assignGangAction } from "@/app/actions";
import { getTenant } from "@/lib/auth";
import { formatDate } from "@/lib/format";
import { jobPlanStatus } from "@/lib/plan-status";
import { listGangs, listJobs } from "@/lib/repo";
import { LANTRA_LABELS } from "@/lib/types";

export default async function DispatchPage() {
  const tenant = await getTenant();
  const [jobs, gangs] = await Promise.all([
    listJobs(tenant.organizationId),
    listGangs(tenant.organizationId),
  ]);

  return (
    <main>
      <p className="ops-kicker">Gang dispatch</p>
      <h1>Assign crews and vehicles</h1>
      <div className="card-grid" style={{ margin: "1rem 0" }}>
        {gangs.map((gang) => (
          <article className="panel" key={gang.id}>
            <h2>
              {gang.callsign} · {gang.name}
            </h2>
            <p>
              {gang.operatives.map((op) => (
                <span key={op.id} style={{ display: "block", marginBottom: "0.35rem" }}>
                  {op.name}{" "}
                  {op.lantraModules.map((mod) => (
                    <span className="lantra" key={mod} title={LANTRA_LABELS[mod]}>
                      {mod}
                    </span>
                  ))}
                </span>
              ))}
            </p>
            <p style={{ color: "var(--muted)" }}>
              {gang.vehicles.map((vehicle) => `${vehicle.registration} ${vehicle.vehicleType}`).join(" · ") || "No vehicle"}
            </p>
          </article>
        ))}
      </div>

      <section className="panel table-wrap">
        <table className="ops-table">
          <thead>
            <tr>
              <th>Job</th>
              <th>Plan</th>
              <th>Assigned</th>
              <th>Dispatch</th>
            </tr>
          </thead>
          <tbody>
            {jobs.map((job) => (
              <tr key={job.id}>
                <td>
                  <Link href={`/jobs/${job.id}`}>
                    <strong>{job.reference}</strong>
                  </Link>
                  <div>
                    {job.streetName}, {job.postcode}
                  </div>
                  <div>
                    {formatDate(job.startDate)} – {formatDate(job.endDate)}
                  </div>
                </td>
                <td>
                  <PlanBadge status={jobPlanStatus(job)} />
                </td>
                <td>{job.assignments.map((row) => row.gang.callsign).join(", ") || "Unassigned"}</td>
                <td>
                  <form action={assignGangAction.bind(null, job.id)} style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem" }}>
                    <select name="gangId" required defaultValue={gangs[0]?.id} style={{ minHeight: 40 }}>
                      {gangs.map((gang) => (
                        <option key={gang.id} value={gang.id}>
                          {gang.callsign}
                        </option>
                      ))}
                    </select>
                    <button className="btn btn-hivis" type="submit">
                      Assign
                    </button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </main>
  );
}
