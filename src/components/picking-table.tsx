"use client";

import { useRouter } from "next/navigation";
import { setPickedQuantityAction, togglePickedAction, toggleVanLoadedAction } from "@/app/actions";
import type { PickingItemRecord } from "@/lib/types";

export function PickingTable({
  items,
  mode,
}: {
  items: PickingItemRecord[];
  mode: "depot" | "van";
}) {
  const router = useRouter();
  if (items.length === 0) {
    return <p>No equipment schedule on this job yet. Approve a TMP360 plan to generate the list.</p>;
  }

  return (
    <div className="table-wrap">
      <table className="ops-table">
        <thead>
          <tr>
            <th>{mode === "depot" ? "Picked" : "Loaded"}</th>
            <th>TSRGD / code</th>
            <th>Description</th>
            <th>Qty</th>
            {mode === "depot" ? <th>Picked qty</th> : null}
          </tr>
        </thead>
        <tbody>
          {items.map((item) => {
            const checked = mode === "depot" ? item.isChecked : item.vanLoaded;
            return (
              <tr key={item.id}>
                <td>
                  <label style={{ display: "flex", alignItems: "center", gap: "0.5rem", minHeight: 44 }}>
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={(event) => {
                        const next = event.target.checked;
                        void (async () => {
                          if (mode === "depot") {
                            await togglePickedAction(item.id, next);
                          } else {
                            await toggleVanLoadedAction(item.id, next);
                          }
                          router.refresh();
                        })();
                      }}
                      style={{ width: 22, height: 22 }}
                    />
                    <span className="no-print">{checked ? "Yes" : "No"}</span>
                  </label>
                </td>
                <td>
                  <code>{item.tsrgdCode}</code>
                </td>
                <td>{item.description}</td>
                <td>{item.quantity}</td>
                {mode === "depot" ? (
                  <td>
                    <input
                      key={`${item.id}-${item.pickedQuantity}`}
                      className="no-print"
                      type="number"
                      min={0}
                      max={item.quantity}
                      defaultValue={item.pickedQuantity}
                      onBlur={(event) => {
                        void (async () => {
                          await setPickedQuantityAction(item.id, Number(event.target.value));
                          router.refresh();
                        })();
                      }}
                      style={{ width: 72, minHeight: 40, background: "#10151c", color: "white", border: "1px solid #3a4658" }}
                    />
                    <span className="print-only">{item.pickedQuantity}</span>
                  </td>
                ) : null}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
