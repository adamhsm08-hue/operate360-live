import Link from "next/link";
import { PlanBadge } from "@/components/plan-badge";
import { getTenant } from "@/lib/auth";
import { formatDate } from "@/lib/format";
import { jobPlanStatus } from "@/lib/plan-status";
import { listJobs } from "@/lib/repo";

export default async function JobsPage() {
  const tenant = await getTenant();
  const jobs = await listJobs(tenant.organizationId);

  return (
    <main>
      <div className="ops-top">
        <div>
          <p className="ops-kicker">Job management</p>
          <h1>Street works jobs</h1>
        </div>
        <Link className="btn btn-hivis" href="/jobs/new">
          New job
        </Link>
      </div>
      <section className="panel table-wrap">
        <table className="ops-table">
          <thead>
            <tr>
              <th>Reference</th>
              <th>Client</th>
              <th>Postcode / USRN</th>
              <th>Window</th>
              <th>Speed</th>
              <th>TM plan</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {jobs.map((job) => (
              <tr key={job.id}>
                <td>
                  <Link href={`/jobs/${job.id}`}>
                    <strong>{job.reference}</strong>
                  </Link>
                </td>
                <td>{job.clientName}</td>
                <td>
                  {job.postcode}
                  <div>{job.usrn ?? "USRN pending"}</div>
                </td>
                <td>
                  {formatDate(job.startDate)} – {formatDate(job.endDate)}
                </td>
                <td>{job.speedLimitMph ? `${job.speedLimitMph} mph` : "—"}</td>
                <td>
                  <PlanBadge status={jobPlanStatus(job)} />
                </td>
                <td>{job.status.replace("_", " ")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </main>
  );
}
