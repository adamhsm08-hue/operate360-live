import Link from "next/link";
import { createGangAction, createVehicleAction } from "@/app/actions";
import { getTenant } from "@/lib/auth";
import { listGangs } from "@/lib/repo";
import { LANTRA_LABELS } from "@/lib/types";

export default async function GangsPage() {
  const tenant = await getTenant();
  const gangs = await listGangs(tenant.organizationId);

  return (
    <main>
      <div className="ops-top">
        <div>
          <p className="ops-kicker">Crews</p>
          <h1>Gangs and vehicles</h1>
        </div>
        <Link className="btn" href="/operatives">
          Operatives
        </Link>
      </div>
      <div className="card-grid" style={{ marginTop: "1rem" }}>
        {gangs.map((gang) => (
          <article className="panel" key={gang.id}>
            <h2>
              {gang.callsign} · {gang.name}
            </h2>
            <h3>Operatives</h3>
            {gang.operatives.map((op) => (
              <p key={op.id}>
                {op.name}{" "}
                {op.lantraModules.map((mod) => (
                  <span className="lantra" title={LANTRA_LABELS[mod]} key={mod}>
                    {mod}
                  </span>
                ))}
              </p>
            ))}
            <h3>Vehicles</h3>
            {gang.vehicles.map((vehicle) => (
              <p key={vehicle.id}>
                {vehicle.registration} · {vehicle.vehicleType}
              </p>
            ))}
          </article>
        ))}
      </div>

      <section className="card-grid" style={{ marginTop: "1rem" }}>
        <form action={createGangAction} className="panel">
          <h2>Add gang</h2>
          <div className="field">
            <label htmlFor="name">Name</label>
            <input id="name" name="name" required />
          </div>
          <div className="field">
            <label htmlFor="callsign">Callsign</label>
            <input id="callsign" name="callsign" required />
          </div>
          <button className="btn btn-hivis" type="submit">
            Save gang
          </button>
        </form>
        <form action={createVehicleAction} className="panel">
          <h2>Add vehicle</h2>
          <div className="field">
            <label htmlFor="registration">Registration</label>
            <input id="registration" name="registration" required />
          </div>
          <div className="field">
            <label htmlFor="vehicleType">Type</label>
            <input id="vehicleType" name="vehicleType" required placeholder="IPV 7.5t" />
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
          <button className="btn btn-hivis" type="submit">
            Save vehicle
          </button>
        </form>
      </section>
    </main>
  );
}
