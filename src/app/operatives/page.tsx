import { createOperativeAction } from "@/app/actions";
import { getTenant } from "@/lib/auth";
import { listGangs, listOperatives } from "@/lib/repo";
import { LANTRA_LABELS, LANTRA_MODULES } from "@/lib/types";

export default async function OperativesPage() {
  const tenant = await getTenant();
  const [operatives, gangs] = await Promise.all([
    listOperatives(tenant.organizationId),
    listGangs(tenant.organizationId),
  ]);

  return (
    <main>
      <p className="ops-kicker">Workforce</p>
      <h1>Operatives and Lantra tickets</h1>
      <section className="panel table-wrap" style={{ marginTop: "1rem" }}>
        <table className="ops-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Phone</th>
              <th>Lantra</th>
              <th>Gang</th>
            </tr>
          </thead>
          <tbody>
            {operatives.map((op) => (
              <tr key={op.id}>
                <td>{op.name}</td>
                <td>{op.phone ?? "—"}</td>
                <td>
                  {op.lantraModules.map((mod) => (
                    <span className="lantra" title={LANTRA_LABELS[mod]} key={mod}>
                      {mod}
                    </span>
                  ))}
                </td>
                <td>{gangs.find((gang) => gang.id === op.gangId)?.callsign ?? "Unassigned"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <form action={createOperativeAction} className="panel" style={{ marginTop: "1rem", maxWidth: 640 }}>
        <h2>Add operative</h2>
        <div className="field">
          <label htmlFor="name">Name</label>
          <input id="name" name="name" required />
        </div>
        <div className="field">
          <label htmlFor="phone">Phone</label>
          <input id="phone" name="phone" />
        </div>
        <div className="field">
          <label htmlFor="gangId">Gang</label>
          <select id="gangId" name="gangId">
            <option value="">Unassigned</option>
            {gangs.map((gang) => (
              <option key={gang.id} value={gang.id}>
                {gang.callsign}
              </option>
            ))}
          </select>
        </div>
        <fieldset style={{ border: "1px solid var(--line)", padding: "0.75rem", marginBottom: "0.85rem" }}>
          <legend>Lantra M1–M7</legend>
          {LANTRA_MODULES.map((mod) => (
            <label key={mod} style={{ display: "flex", gap: "0.5rem", minHeight: 36, alignItems: "center" }}>
              <input type="checkbox" name={mod} />
              {mod} · {LANTRA_LABELS[mod]}
            </label>
          ))}
        </fieldset>
        <button className="btn btn-hivis" type="submit">
          Save operative
        </button>
      </form>
    </main>
  );
}
