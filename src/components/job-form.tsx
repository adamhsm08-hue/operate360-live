import { JOB_STATUSES, type JobRecord } from "@/lib/types";
import { toDateInput } from "@/lib/format";

export function JobForm({
  job,
  action,
  submitLabel,
}: {
  job?: JobRecord;
  action: (formData: FormData) => void | Promise<void>;
  submitLabel: string;
}) {
  return (
    <form action={action} className="panel" style={{ maxWidth: 720 }}>
      <div className="field">
        <label htmlFor="reference">Job reference</label>
        <input id="reference" name="reference" required defaultValue={job?.reference} placeholder="JOB-2026-0901" />
      </div>
      <div className="field">
        <label htmlFor="clientName">Client</label>
        <input id="clientName" name="clientName" required defaultValue={job?.clientName} placeholder="UK Power Networks" />
      </div>
      <div className="field">
        <label htmlFor="streetName">Street</label>
        <input id="streetName" name="streetName" required defaultValue={job?.streetName} />
      </div>
      <div className="field">
        <label htmlFor="postcode">UK postcode</label>
        <input id="postcode" name="postcode" required defaultValue={job?.postcode} placeholder="IP4 5BU" />
      </div>
      <div className="field">
        <label htmlFor="usrn">NSG USRN</label>
        <input id="usrn" name="usrn" defaultValue={job?.usrn ?? ""} placeholder="39001234" />
      </div>
      <div className="field">
        <label htmlFor="speedLimitMph">Speed limit (mph)</label>
        <input
          id="speedLimitMph"
          name="speedLimitMph"
          type="number"
          min={10}
          max={70}
          step={10}
          defaultValue={job?.speedLimitMph ?? ""}
        />
      </div>
      <div className="field">
        <label htmlFor="startDate">Start date</label>
        <input id="startDate" name="startDate" type="date" required defaultValue={job ? toDateInput(job.startDate) : ""} />
      </div>
      <div className="field">
        <label htmlFor="endDate">End date</label>
        <input id="endDate" name="endDate" type="date" required defaultValue={job ? toDateInput(job.endDate) : ""} />
      </div>
      <div className="field">
        <label htmlFor="status">Job status</label>
        <select id="status" name="status" defaultValue={job?.status ?? "SCHEDULED"}>
          {JOB_STATUSES.map((status) => (
            <option key={status} value={status}>
              {status.replace("_", " ")}
            </option>
          ))}
        </select>
      </div>
      <button className="btn btn-hivis" type="submit">
        {submitLabel}
      </button>
    </form>
  );
}
