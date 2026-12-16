import { notFound } from "next/navigation";
import { JobForm } from "@/components/job-form";
import { updateJobAction } from "@/app/actions";
import { getTenant } from "@/lib/auth";
import { getJob } from "@/lib/repo";

export default async function EditJobPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const tenant = await getTenant();
  const job = await getJob(tenant.organizationId, id);
  if (!job) notFound();

  const action = updateJobAction.bind(null, job.id);

  return (
    <main>
      <p className="ops-kicker">Job management</p>
      <h1>Edit {job.reference}</h1>
      <div style={{ marginTop: "1rem" }}>
        <JobForm job={job} action={action} submitLabel="Update job" />
      </div>
    </main>
  );
}
