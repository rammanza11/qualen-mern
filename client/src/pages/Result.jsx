import React from "react";
import { Link, useParams } from "react-router-dom";
import { State, Photo, Badge, date } from "../components/shared";
import { useData } from "../api";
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
            <div>
              <small>
                {x.brand} {x.code} · {date(x)}
              </small>
              <h1>{x.name}</h1>
              <Badge item={x} />
              <p>{x.explanation}</p>
              <small>
                Rule match only. This verdict cannot determine whether a food is
                safe to eat.
              </small>
            </div>
          </section>
          <div className="details">
            <article>
              <h2>Ingredient breakdown</h2>
              <p>{x.ingredients || "English ingredients unavailable."}</p>
              <h3>{Math.round(x.coverage * 100)}% of entries recognised</h3>
              {x.matches.map((m) => (
                <div className="line" key={m.id}>
                  <div>
                    {m.group}
                    <small>
                      {m.id} · {m.terms.join(", ")}
                    </small>
                  </div>
                  <b>+{m.weight}</b>
                </div>
              ))}
              {x.unknown.length > 0 && (
                <p>Unmatched · {x.unknown.join(", ")}</p>
              )}
              <Link to="/method">Scoring rules · v{x.version}</Link>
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
              {x.grade && <p>Nutri-Score · {x.grade.toUpperCase()}</p>}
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
