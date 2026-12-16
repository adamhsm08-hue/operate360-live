import Link from "next/link";
import { notFound } from "next/navigation";
import { PickingTable } from "@/components/picking-table";
import { PrintButton } from "@/components/print-button";
import { getTenant } from "@/lib/auth";
import { formatDate } from "@/lib/format";
import { getJob } from "@/lib/repo";

export default async function VanLoadPage({ params }: { params: Promise<{ jobId: string }> }) {
  const { jobId } = await params;
  const tenant = await getTenant();
  const job = await getJob(tenant.organizationId, jobId);
  if (!job) notFound();

  return (
    <main>
      <div className="ops-top">
        <div>
          <p className="ops-kicker">Van load list</p>
          <h1>{job.reference}</h1>
          <p>
            {job.streetName}, {job.postcode} · {formatDate(job.startDate)} – {formatDate(job.endDate)}
          </p>
        </div>
        <div className="no-print" style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
          <PrintButton label="Print van load" />
          <Link className="btn" href={`/picking/${job.id}`}>
            Depot list
          </Link>
        </div>
      </div>
      <section className="panel">
        {job.assignments.map((assignment) => (
          <p key={assignment.id}>
            {assignment.gang.callsign}: {assignment.gang.operatives.map((op) => op.name).join(", ")} ·{" "}
            {assignment.gang.vehicles.map((v) => `${v.registration} ${v.vehicleType}`).join(", ")}
          </p>
        ))}
        <PickingTable items={job.pickingItems} mode="van" />
        <p style={{ marginTop: "1.5rem" }}>Gang leader ______________________ Vehicle ______________</p>
      </section>
    </main>
  );
}
