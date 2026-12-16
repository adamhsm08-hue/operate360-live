import Link from "next/link";
import { PlanBadge } from "@/components/plan-badge";
import { getTenant } from "@/lib/auth";
import { formatDate } from "@/lib/format";
import { jobPlanStatus } from "@/lib/plan-status";
import { listGangs, listJobs } from "@/lib/repo";

export default async function BoardPage() {
  const tenant = await getTenant();
  const [jobs, gangs] = await Promise.all([
    listJobs(tenant.organizationId),
    listGangs(tenant.organizationId),
  ]);

  const approved = jobs.filter((job) => jobPlanStatus(job) === "APPROVED").length;
  const needsPlan = jobs.filter((job) => jobPlanStatus(job) === "NO_PLAN").length;
  const revisions = jobs.filter((job) => jobPlanStatus(job) === "REVISION_REQUIRED").length;
  const undispatched = jobs.filter((job) => job.assignments.length === 0).length;

  return (
    <main>
      <div className="ops-top">
        <div>
          <p className="ops-kicker">Dispatcher board</p>
          <h1>Today’s street works</h1>
        </div>
        <Link className="btn btn-hivis" href="/jobs/new">
          New job
        </Link>
      </div>

      <section className="stat-grid" style={{ marginBottom: "1rem" }}>
        <article className="panel stat">
          <span className="ops-kicker">Live jobs</span>
          <strong>{jobs.length}</strong>
        </article>
        <article className="panel stat">
          <span className="ops-kicker">Approved plans</span>
          <strong>{approved}</strong>
        </article>
        <article className="panel stat">
          <span className="ops-kicker">Need plan / revision</span>
          <strong>
            {needsPlan + revisions}
          </strong>
        </article>
        <article className="panel stat">
          <span className="ops-kicker">Unassigned</span>
          <strong>{undispatched}</strong>
        </article>
      </section>

      <section className="panel table-wrap">
        <table className="ops-table">
          <thead>
            <tr>
              <th>Job</th>
              <th>Site</th>
              <th>Dates</th>
              <th>TM plan</th>
              <th>Gang</th>
            </tr>
          </thead>
          <tbody>
            {jobs.map((job) => (
              <tr key={job.id}>
                <td>
                  <Link href={`/jobs/${job.id}`}>
                    <strong>{job.reference}</strong>
                  </Link>
                  <div className="muted" style={{ color: "var(--muted)" }}>
                    {job.clientName}
                  </div>
                </td>
                <td>
                  {job.streetName}
                  <div>
                    {job.postcode}
                    {job.usrn ? ` · USRN ${job.usrn}` : ""}
                    {job.speedLimitMph ? ` · ${job.speedLimitMph} mph` : ""}
                  </div>
                </td>
                <td>
                  {formatDate(job.startDate)} – {formatDate(job.endDate)}
                </td>
                <td>
                  <PlanBadge status={jobPlanStatus(job)} />
                </td>
                <td>{job.assignments.map((row) => row.gang.callsign).join(", ") || "Unassigned"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section style={{ marginTop: "1rem" }}>
        <p className="ops-kicker">Gangs on books</p>
        <div className="card-grid" style={{ marginTop: "0.6rem" }}>
          {gangs.map((gang) => (
            <article className="panel" key={gang.id}>
              <h2>{gang.callsign}</h2>
              <p>{gang.name}</p>
              <p style={{ color: "var(--muted)" }}>
                {gang.operatives.length} operatives · {gang.vehicles.map((v) => v.registration).join(", ") || "No vehicle"}
              </p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
