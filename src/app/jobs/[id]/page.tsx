import Link from "next/link";
import { notFound } from "next/navigation";
import { PickingTable } from "@/components/picking-table";
import { PlanBadge } from "@/components/plan-badge";
import { PrintButton } from "@/components/print-button";
import { assignGangAction, deleteJobAction, simulateTmp360ApprovalAction, unassignGangAction } from "@/app/actions";
import { getTenant } from "@/lib/auth";
import { hasDatabase } from "@/lib/env";
import { formatDate, formatDateTime } from "@/lib/format";
import { jobPlanStatus, latestPlan } from "@/lib/plan-status";
import { getJob, listGangs } from "@/lib/repo";
import { Tmp360Service } from "@/services/tmp360";

export default async function JobDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const tenant = await getTenant();
  const [job, gangs] = await Promise.all([
    getJob(tenant.organizationId, id),
    listGangs(tenant.organizationId),
  ]);
  if (!job) notFound();

  const plan = latestPlan(job.tmPlans);
  const launchUrl = Tmp360Service.buildLaunchUrl({
    jobId: job.id,
    postcode: job.postcode,
    reference: job.reference,
    existingPlanId: plan?.tmp360PlanId,
  });
  const canSimulate =
    (!hasDatabase() || !process.env.TMP360_WEBHOOK_SECRET) && jobPlanStatus(job) !== "APPROVED";
  const deleteAction = deleteJobAction.bind(null, job.id);
  const simulateAction = simulateTmp360ApprovalAction.bind(null, job.id);

  return (
    <main>
      <div className="ops-top">
        <div>
          <p className="ops-kicker">{job.clientName}</p>
          <h1>{job.reference}</h1>
        </div>
        <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
          <a className="btn btn-hivis" href={launchUrl} target="_blank" rel="noreferrer">
            Launch TMP360 Pro
          </a>
          <Link className="btn" href={`/jobs/${job.id}/edit`}>
            Edit
          </Link>
          <Link className="btn" href={`/picking/${job.id}/van`}>
            Van load list
          </Link>
        </div>
      </div>

      <section className="card-grid">
        <article className="panel">
          <p className="ops-kicker">Site</p>
          <h2>{job.streetName}</h2>
          <p>
            {job.postcode}
            {job.usrn ? ` · USRN ${job.usrn}` : ""}
          </p>
          <p>
            {formatDate(job.startDate)} – {formatDate(job.endDate)}
            {job.speedLimitMph ? ` · ${job.speedLimitMph} mph` : ""}
          </p>
          <p>Job status: {job.status.replace("_", " ")}</p>
        </article>
        <article className="panel">
          <p className="ops-kicker">TM plan</p>
          <div style={{ margin: "0.6rem 0" }}>
            <PlanBadge status={jobPlanStatus(job)} />
          </div>
          {plan ? (
            <>
              <p>
                TMP360 {plan.tmp360PlanId} · rev {plan.revision}
              </p>
              {plan.signalPhases ? <p>{plan.signalPhases}-way signals</p> : null}
              {plan.signedOffBy ? (
                <p>
                  Signed off by {plan.signedOffBy}
                  {plan.signedOffAt ? ` · ${formatDateTime(plan.signedOffAt)}` : ""}
                </p>
              ) : null}
              {plan.pdfUrl ? (
                <p>
                  <a href={plan.pdfUrl} target="_blank" rel="noreferrer">
                    Open signed A3 PDF
                  </a>
                </p>
              ) : null}
            </>
          ) : (
            <p>No TMP360 plan on this job yet.</p>
          )}
          {canSimulate ? (
            <form action={simulateAction} style={{ marginTop: "0.8rem" }}>
              <button className="btn" type="submit">
                Simulate TMP360 approval
              </button>
            </form>
          ) : null}
        </article>
      </section>

      <section className="panel" style={{ marginTop: "1rem" }}>
        <div className="ops-top" style={{ marginBottom: "0.75rem" }}>
          <div>
            <p className="ops-kicker">Depot picking list</p>
            <h2>Live equipment schedule</h2>
            <p style={{ color: "var(--muted)" }}>
              Generated from TMP360 Pro when a plan is approved. Tick lines as the warehouse picks them.
            </p>
          </div>
          <div className="no-print" style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
            <PrintButton label="Print picking list" />
            <Link className="btn" href={`/picking/${job.id}`}>
              Full depot page
            </Link>
          </div>
        </div>
        <p>
          Gang:{" "}
          {job.assignments
            .map(
              (row) =>
                `${row.gang.callsign} (${row.gang.vehicles.map((v) => v.registration).join(", ") || "no vehicle"})`,
            )
            .join(" · ") || "Unassigned"}
        </p>
        <PickingTable items={job.pickingItems} mode="depot" />
      </section>

      <section className="panel" style={{ marginTop: "1rem" }}>
        <p className="ops-kicker">Dispatch</p>
        <h2>Assigned gangs</h2>
        {job.assignments.length === 0 ? <p>No gang assigned.</p> : null}
        {job.assignments.map((assignment) => (
          <div key={assignment.id} style={{ display: "flex", justifyContent: "space-between", gap: "1rem", marginTop: "0.75rem" }}>
            <div>
              <strong>
                {assignment.gang.callsign} · {assignment.gang.name}
              </strong>
              <div>
                {assignment.gang.operatives.map((op) => op.name).join(", ") || "No operatives"}
              </div>
              <div style={{ color: "var(--muted)" }}>
                {assignment.gang.vehicles.map((v) => `${v.registration} ${v.vehicleType}`).join(" · ")}
              </div>
              {assignment.notes ? <p>{assignment.notes}</p> : null}
            </div>
            <form action={unassignGangAction.bind(null, job.id, assignment.gangId)}>
              <button className="btn" type="submit">
                Unassign
              </button>
            </form>
          </div>
        ))}
        <form action={assignGangAction.bind(null, job.id)} style={{ marginTop: "1rem", maxWidth: 480 }}>
          <div className="field">
            <label htmlFor="gangId">Assign gang</label>
            <select id="gangId" name="gangId" required>
              {gangs.map((gang) => (
                <option key={gang.id} value={gang.id}>
                  {gang.callsign} — {gang.name}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="notes">Notes</label>
            <input id="notes" name="notes" placeholder="Possession window, TM notes" />
          </div>
          <button className="btn btn-hivis" type="submit">
            Assign gang
          </button>
        </form>
      </section>

      <form action={deleteAction} style={{ marginTop: "1rem" }}>
        <button className="btn btn-danger" type="submit">
          Delete job
        </button>
      </form>
    </main>
  );
}
