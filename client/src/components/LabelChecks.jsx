import React from "react";
import {
  AlertTriangle,
  Info,
  Boxes,
  FlaskConical,
  Scale,
  Wheat,
} from "lucide-react";

const sources = {
  "FSSAI Advertising and Claims Regulations, Schedule I":
    "https://www.fssai.gov.in/upload/uploadfiles/files/Compendium_Advertising_Claims_Regulations_04_03_2021.pdf",
  "FSSAI Labelling and Display Regulations":
    "https://www.fssai.gov.in/docs/food-law/regulations/Comp_Labelling%20Display_Version%20VIII_09_09_2025.pdf",
  "WHO Five Keys to Safer Food":
    "https://www.who.int/activities/promoting-safe-food-handling/five-key-to-safer-food/",
  "FDA additive safety overview":
    "https://www.fda.gov/food/food-additives-and-gras-ingredients-information-consumers/understanding-how-fda-regulates-food-additives-and-gras-ingredients",
  "EFSA aspartame and ADI":
    "https://www.efsa.europa.eu/en/topics/topic/aspartame",
};

function Check({ title, value, status, message, source, itemAdditives }) {
  const TileIcon =
    title === "Sugar level"
      ? Boxes
      : title === "Allergen information"
        ? value
          ? AlertTriangle
          : Wheat
        : title === "Additives"
          ? FlaskConical
          : Scale;
  const statusLabel =
    status === "above-claim-threshold"
      ? "Above claim limit"
      : status === "at-or-below-claim-threshold"
        ? "Within claim limit"
        : status === "data-unavailable"
          ? "Unavailable"
          : null;
  return (
    <article className={`label-check ${status || "review-label"}`}>
      <div className="label-check-heading">
        <TileIcon size={18} aria-hidden="true" />
        <h3>{title}</h3>
        {statusLabel && <span className="check-status">{statusLabel}</span>}
      </div>
      {value !== undefined &&
        (title === "Additives" && Array.isArray(itemAdditives) ? (
          <div className="label-check-value check-pills">
            {itemAdditives.map((code, index) => (
              <span
                className={`additive-pill additive-tone-${index % 3}`}
                key={code}
              >
                {code}
              </span>
            ))}
          </div>
        ) : (
          <p className="label-check-value">{value}</p>
        ))}
      {value == null ? (
        <p>{message}</p>
      ) : (
        message && (
          <details>
            <summary>Details &amp; source</summary>
            <p>{message}</p>
            {sources[source] && (
              <a href={sources[source]} target="_blank" rel="noreferrer">
                {source} ↗
              </a>
            )}
          </details>
        )
      )}
    </article>
  );
}

export default function LabelChecks({ item }) {
  const checks = item.labelChecks || [];
  const allergens = item.allergens || [];
  const advice = item.allergen_advisory || "";
  const sugar = checks.find((check) => check.id === "sugars-per-100g");
  const nutrient = [
    ["salt", "Salt"],
    ["saturated-fat", "Saturated fat"],
    ["fiber", "Fibre"],
    ["proteins", "Protein"],
  ].find(([key]) => Number.isFinite(item.nutrition?.[key]));
  const missing =
    !item.ingredients || !Object.keys(item.nutrition || {}).length;
  return (
    <section className="label-safety" aria-labelledby="safety-title">
      <div className="label-safety-intro">
        <h2 id="safety-title">Label checks and precautions</h2>
        <p>
          Barcode data can be incomplete or outdated. These checks do not
          certify food safety or replace the package label.
        </p>
      </div>
      <div className="label-checks-grid">
        {sugar ? (
          <Check
            key={sugar.id}
            {...sugar}
            title="Sugar level"
            value={`${sugar.value} ${sugar.unit} per 100 g`}
          />
        ) : (
          <Check
            title="Sugar level"
            status="data-unavailable"
            message="No sugar value per 100 g was supplied, so this check cannot be assessed."
          />
        )}
        <Check
          title="Allergen information"
          status={
            allergens.length || advice ? "review-label" : "data-unavailable"
          }
          value={
            [allergens.join(", "), advice].filter(Boolean).join(" · ") ||
            undefined
          }
          message={
            allergens.length || advice
              ? "This product record reports the information above. If you have an allergy, verify the full ingredient and precautionary statements on the physical package."
              : "No allergen information is available in this product record. Missing data does not mean allergen-free."
          }
          source="FSSAI Labelling and Display Regulations"
        />
        <Check
          title="Additives"
          status={
            item.additives?.length || item.additiveNotes?.length
              ? "review-label"
              : "data-unavailable"
          }
          value={item.additives?.length ? item.additives.join(", ") : undefined}
          itemAdditives={item.additives}
          message={
            item.additives?.length
              ? "Review the ingredient notes below. Names may be listed, but this record does not provide additive quantities or your total intake. No safe-limit conclusion can be made."
              : "Additive details are not available. The ingredient list may be incomplete."
          }
          source="FDA additive safety overview"
        />
        {nutrient && (
          <Check
            title={nutrient[1]}
            value={`${item.nutrition[nutrient[0]]} g per 100 g`}
          />
        )}
      </div>
      {item.additiveNotes?.length > 0 && (
        <section
          className="additive-notes"
          aria-label="Notes on listed additives"
        >
          <h3>Notes on listed additives</h3>
          {item.additiveNotes.map((note) => (
            <article key={note.code}>
              <strong>{note.code}</strong>
              <p>{note.message}</p>
              {note.code === "E951" && (
                <a
                  href={sources["EFSA aspartame and ADI"]}
                  target="_blank"
                  rel="noreferrer"
                >
                  EFSA aspartame review and ADI ↗
                </a>
              )}
            </article>
          ))}
        </section>
      )}
      {missing && (
        <p className="label-data-note" role="status">
          <Info size={18} />
          Some label or nutrition fields are missing. Treat the result as
          incomplete and check the package.
        </p>
      )}
      <details className="label-threshold-note">
        <summary>How the sugar check works</summary>
        <p>
          The sugar comparison uses the FSSAI condition for a “sugar free”
          nutrition claim, which is at most 0.5 g sugars per 100 g for solid
          foods. It is a labelling claim threshold, not a daily intake
          recommendation or a line between safe and unsafe food. It does not
          account for portion size or personal needs.
        </p>
        <a
          href={sources["FSSAI Advertising and Claims Regulations, Schedule I"]}
          target="_blank"
          rel="noreferrer"
        >
          Read the FSSAI regulation ↗
        </a>
      </details>
    </section>
  );
}
