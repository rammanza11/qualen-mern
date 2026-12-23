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
          <div className="result-heading">
            <Link to="/">← Analyse another product</Link>
            <Link to="/history">History</Link>
          </div>
          <div className="editorial-layout">
            <aside className="editorial-sidebar">
              <section className="summary-editorial">
                <div className="summary-top">
                  <Photo item={x} />
                  <div className="summary-copy">
                    <h1>{x.name}</h1>
                    <small>
                      {[x.brand, x.code].filter(Boolean).join(" · ")}
                    </small>
                    <small>{date(x)}</small>
                  </div>
                </div>
              </section>
              <div className="summary-grade summary-grade-row">
                <div>
                  <span>Nutri-Score</span>
                  <small>
                    {x.grade ? "Reported by Open Food Facts" : "Not reported"}
                  </small>
                </div>
                <div className="summary-grade-badge">
                  <Badge item={x} showPoints={false} />
                </div>
              </div>
              <div
                className={`processing-chip nova-${x.nova_group || "na"}`}
                aria-label="Food processing level"
              >
                <div className="processing-head">
                  <span>Processing level</span>
                  <strong className={`nova-badge nova-${x.nova_group || "na"}`}>
                    {x.nova_group ? `NOVA ${x.nova_group}` : "Not available"}
                  </strong>
                </div>
                {x.nova_group && (
                  <>
                    <div className="nova-meter" aria-hidden="true">
                      {[1, 2, 3, 4].map((step) => (
                        <span
                          key={step}
                          className={
                            step === Number(x.nova_group)
                              ? `active step-${x.nova_group}`
                              : ""
                          }
                        >
                          {step}
                        </span>
                      ))}
                    </div>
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
                  </>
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
                <div className="allergen-alert allergen-sidebar">
                  <div className="allergen-head">
                    <span aria-hidden="true">!</span>
                    <strong>Contains listed allergens</strong>
                  </div>
                  <p>{x.allergens.join(", ")}</p>
                  <small>Check the package if you have an allergy.</small>
                </div>
              )}
            </aside>

            <div className="editorial-main">
              <LabelChecks item={x} />
              <div className="details details-editorial">
                <article className="nutrition-section">
                  <h2>Nutrition per 100 g</h2>
                  {Object.keys(x.nutrition || {}).length ? (
                    <div className="nutrition-tiles">
                      {Object.entries(x.nutrition)
                        .sort(([a], [b]) => {
                          const order = [
                            "energy-kcal",
                            "fat",
                            "carbohydrates",
                            "sugars",
                            "proteins",
                            "salt",
                            "saturated-fat",
                            "fiber",
                          ];
                          const ai = order.indexOf(a),
                            bi = order.indexOf(b);
                          return (ai < 0 ? 99 : ai) - (bi < 0 ? 99 : bi);
                        })
                        .map(([k, v]) => (
                          <div key={k} className="nutrition-tile">
                            <span className="capitalize">
                              {{
                                "energy-kcal": "Energy",
                                carbohydrates: "Carbs",
                                sugars: "Sugar",
                                proteins: "Protein",
                                fiber: "Fibre",
                              }[k] || k.replaceAll("-", " ")}
                            </span>
                            <strong>
                              {v}
                              {k === "energy-kcal" ? " kcal" : " g"}
                            </strong>
                          </div>
                        ))}
                    </div>
                  ) : (
                    <p>Nutrition unavailable.</p>
                  )}
                  <small className="source-link">
                    {x.code ? (
                      <a
                        href={
                          "https://world.openfoodfacts.org/product/" + x.code
                        }
                      >
                        {x.source} ↗
                      </a>
                    ) : (
                      x.source
                    )}
                  </small>
                </article>
                <article className="ingredients-section">
                  <h2>Ingredient breakdown</h2>
                  <p>{x.ingredients || "English ingredients unavailable."}</p>
                  {!!x.additives?.length && (
                    <div className="additive-pills">
                      {x.additives.map((additive, i) => (
                        <span
                          key={additive}
                          className={`additive-pill additive-tone-${i % 3}`}
                        >
                          {additive}
                        </span>
                      ))}
                    </div>
                  )}
                  {Number.isFinite(x.coverage) && (
                    <details>
                      <summary>Ingredient matching</summary>
                      <p>
                        {Math.round(x.coverage * 100)}% of entries matched the
                        ingredient reference.
                      </p>
                      {!!x.unknown?.length && (
                        <p>Unmatched · {x.unknown.join(", ")}</p>
                      )}
                    </details>
                  )}
                </article>
              </div>
            </div>
          </div>
        </>
      )}
    </State>
  );
}
