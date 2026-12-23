import React from "react";
import { Link } from "react-router-dom";
import { Package, ArrowUpRight, Trash2, LoaderCircle } from "lucide-react";
export const labels = [
  "Eat It",
  "Decent Blend",
  "Worth Avoiding",
  "Skip It",
  "Insufficient Data",
];
export const date = (x) =>
  new Date(x.createdAt).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
export function Badge({ item, showPoints = true }) {
  const grade = /^[a-e]$/i.test(item.grade || "")
    ? item.grade.toUpperCase()
    : null;
  return (
    <span
      className={
        "badge nutri-score " +
        (grade ? "grade-" + grade.toLowerCase() : "grade-na")
      }
      aria-label={grade ? `Nutri-Score ${grade}` : "Nutri-Score not available"}
    >
      {grade ? (
        <>
          {grade}
          {showPoints && Number.isFinite(item.nutrition_score) && (
            <small>{item.nutrition_score} pts</small>
          )}
        </>
      ) : (
        "Not available"
      )}
    </span>
  );
}
export function Photo({ item }) {
  return item.image ? (
    <img src={item.image} alt="" referrerPolicy="no-referrer" />
  ) : (
    <Package size={32} />
  );
}
export function State({ request, children }) {
  if (request.error)
    return (
      <p role="alert">
        {request.error} <button onClick={request.retry}>Retry</button>
      </p>
    );
  if (!request.data)
    return (
      <p role="status">
        <LoaderCircle className="animate-spin inline" /> Loading…
      </p>
    );
  return children(request.data);
}
export function Rows({ items, remove, selected, toggle }) {
  return items.map((x) => (
    <div key={x._id} className="row">
      {toggle && (
        <input
          className="pick"
          type="checkbox"
          aria-label={"Compare " + x.name}
          checked={selected.includes(x._id)}
          disabled={selected.length === 2 && !selected.includes(x._id)}
          onChange={() => toggle(x)}
        />
      )}
      <Link to={"/analysis/" + x._id}>
        <Photo item={x} />
        <div>
          <b>{x.name}</b>
          <small>
            {x.code || "Barcode unavailable"} · {date(x)}
          </small>
        </div>
        <Badge item={x} showPoints={false} />
        <ArrowUpRight size={18} />
      </Link>
      {remove && (
        <button aria-label={"Delete " + x.name} onClick={() => remove(x)}>
          <Trash2 size={18} />
        </button>
      )}
    </div>
  ));
}
