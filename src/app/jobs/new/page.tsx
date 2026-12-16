import { JobForm } from "@/components/job-form";
import { createJobAction } from "@/app/actions";

export default function NewJobPage() {
  return (
    <main>
      <p className="ops-kicker">Job management</p>
      <h1>Create job</h1>
      <div style={{ marginTop: "1rem" }}>
        <JobForm action={createJobAction} submitLabel="Save job" />
      </div>
    </main>
  );
}
