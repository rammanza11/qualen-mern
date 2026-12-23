import React, { useRef } from "react";
import { Columns2, X } from "lucide-react";
import { Badge, Photo, date } from "./shared";

const nutrients = [
  ["energy-kcal", "Energy", "kcal"],
  ["sugars", "Sugars", "g"],
  ["salt", "Salt", "g"],
  ["fat", "Fat", "g"],
  ["carbohydrates", "Carbohydrates", "g"],
  ["proteins", "Protein", "g"],
];

function rows(items) {
  const fields = [
    ["Nutri-Score", (x) => <Badge item={x} />],
    [
      "Processing level",
      (x) => (
        <span className={`nova-badge nova-${x.nova_group || "na"}`}>
          {x.nova_group ? `NOVA ${x.nova_group}` : "Not available"}
        </span>
      ),
    ],
    ["Recognised entries", (x) => Math.round(x.coverage * 100) + "%"],
    [
      "Matched groups",
      (x) => x.matches.map((m) => m.group).join(", ") || "None matched",
    ],
    ["Reported allergens", (x) => x.allergens?.join(", ") || "Unknown"],
  ];
  for (const [key, label, unit] of nutrients) {
    if (items.some((x) => Number.isFinite(x.nutrition?.[key]))) {
      fields.push([
        label,
        (x) =>
          Number.isFinite(x.nutrition?.[key])
            ? x.nutrition[key] + " " + unit
            : "—",
      ]);
    }
  }
  return fields;
}

export default function Comparison({ items, deselect }) {
  const dialog = useRef();
  return (
    <section className="comparison" aria-label="Product comparison">
      <Columns2 size={20} aria-hidden="true" />
      <span aria-live="polite">
        {
          [
            "Select two analyses to compare",
            "Select one more analysis",
            "Ready to compare",
          ][items.length]
        }
      </span>
      {items.map((x) => (
        <button
          key={x._id}
          className="choice"
          aria-label={"Remove " + x.name + " from comparison"}
          onClick={() => deselect(x._id)}
        >
          <span>{x.name}</span>
          <X size={16} />
        </button>
      ))}
      <button
        className="primary"
        disabled={items.length !== 2}
        onClick={() => dialog.current.showModal()}
      >
        Compare ({items.length}/2)
      </button>
      <dialog ref={dialog} aria-labelledby="comparison-title">
        <div className="compare-title">
          <h2 id="comparison-title">Compare products</h2>
          <button
            aria-label="Close comparison"
            onClick={() => dialog.current.close()}
          >
            <X />
          </button>
        </div>
        <p>
          Nutrition per 100 g. A dash means data is unavailable. Check packaging
          for allergens.
        </p>
        <table>
          <thead>
            <tr>
              <th scope="col">Saved label</th>
              {items.map((x) => (
                <th key={x._id} scope="col">
                  <Photo item={x} />
                  {x.name}
                  <small>{date(x)}</small>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows(items).map(([label, value]) => (
              <tr key={label}>
                <th scope="row">{label}</th>
                {items.map((x) => (
                  <td key={x._id}>{value(x)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </dialog>
    </section>
  );
}
