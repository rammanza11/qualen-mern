import React from "react";
import { Link, useParams } from "react-router-dom";
import { State, Photo, Badge, date } from "../components/shared";
import { useData } from "../api";
import LabelChecks from "../components/LabelChecks";
export default function Result() {
  const { id } = useParams(),
    result = useData("/analyses/" + encodeURIComponent(id));
  return (
    <State request={result}>
      {(x) => (
        <>
          <div className="heading">
            <Link to="/">← Analyse another product</Link>
            <Link to="/history">History</Link>
          </div>
          <section className="summary">
            <Photo item={x} />
            <div className="summary-copy">
              <small>
                {[x.brand, x.code, date(x)].filter(Boolean).join(" · ")}
              </small>
              <h1>{x.name}</h1>
              <p>
                {x.grade
                  ? "Nutri-Score reported by Open Food Facts"
                  : "Nutri-Score not available"}
              </p>
            </div>
            <div className="summary-grade">
              <span>Nutri-Score</span>
              <Badge item={x} />
              {Number.isFinite(x.nutrition_score) && (
                <small>{x.nutrition_score} points</small>
              )}
            </div>
          </section>
          <div className="processing-chip" aria-label="Food processing level">
            <span>Processing level</span>
            <strong>
              {x.nova_group ? `NOVA ${x.nova_group}` : "Not available"}
            </strong>
            {x.nova_group && (
              <small>
                {
                  [
                    "",
                    "Unprocessed or minimally processed",
                    "Processed culinary ingredients",
                    "Processed foods",
                    "Ultra-processed foods",
                  ][x.nova_group]
                }
              </small>
            )}
            <a
              href="https://world.openfoodfacts.org/nova"
              target="_blank"
              rel="noreferrer"
            >
              Open Food Facts NOVA classification ↗
            </a>
          </div>
          {!!x.allergens?.length && (
            <div className="allergen-alert">
              <span aria-hidden="true">!</span>
              <strong>Contains listed allergens</strong>
              <span>{x.allergens.join(", ")}</span>
              <small>Check the package if you have an allergy.</small>
            </div>
          )}
          <LabelChecks item={x} />
          <div className="details">
            <article>
              <h2>Ingredient breakdown</h2>
              <p>{x.ingredients || "English ingredients unavailable."}</p>
              <h3>Recognised ingredient entries</h3>
              <p>
                {Math.round(x.coverage * 100)}% of listed entries matched the
                app’s ingredient reference.
              </p>
              {x.unknown.length > 0 && (
                <p>Unmatched · {x.unknown.join(", ")}</p>
              )}
            </article>
            <article>
              <h2>Nutrition per 100 g</h2>
              {Object.keys(x.nutrition || {}).length ? (
                Object.entries(x.nutrition).map(([k, v]) => (
                  <div key={k} className="line capitalize">
                    {k === "energy-kcal" ? "Energy" : k}
                    <b>
                      {v} {k === "energy-kcal" ? "kcal" : "g"}
                    </b>
                  </div>
                ))
              ) : (
                <p>Nutrition unavailable.</p>
              )}
              <h3>Allergens</h3>
              <p>
                {x.allergens?.join(", ") ||
                  "No data supplied. Check the packaging."}
              </p>
              {!!x.additives?.length && (
                <p>Additives · {x.additives.join(", ")}</p>
              )}
              <small>
                {x.code ? (
                  <a href={"https://world.openfoodfacts.org/product/" + x.code}>
                    {x.source} ↗
                  </a>
                ) : (
                  x.source
                )}
              </small>
            </article>
          </div>
        </>
      )}
    </State>
  );
}
