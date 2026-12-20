import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Barcode,
  ScanBarcode,
  ListChecks,
  ChartNoAxesColumn,
  History,
} from "lucide-react";
import Artwork from "../components/Artwork";
import { Rows, State } from "../components/shared";
import { api, message, useData } from "../api";
export default function Home() {
  const [code, set] = useState(""),
    [busy, start] = useState(false),
    [error, warn] = useState("");
  const recent = useData("/analyses?limit=3"),
    go = useNavigate();
  async function analyze(body) {
    if (busy) return;
    start(true);
    warn("");
    try {
      const { data } = await api.post("/analyses", body);
      go("/analysis/" + data._id);
    } catch (e) {
      warn(message(e));
      start(false);
    }
  }
  return (
    <>
      <section className="hero">
        <div>
          <div className="eyebrow">
            <ScanBarcode size={18} /> Ingredient analyser
          </div>
          <h1>
            Decode ingredients.
            <br />
            <em>Understand your food.</em>
          </h1>
          <p>
            Enter a product barcode to explore its ingredients and see how they
            match Qualen’s rules.
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              analyze({ barcode: code.trim() });
            }}
          >
            <Barcode size={26} />
            <input
              aria-label="Product barcode"
              placeholder="Enter barcode number"
              inputMode="numeric"
              required
              pattern="[0-9]{8}|[0-9]{12,14}"
              title="Enter 8, 12, 13 or 14 digits"
              value={code}
              disabled={busy}
              onChange={(e) => {
                set(e.target.value.replace(/[\s-]/g, ""));
                warn("");
              }}
            />
            <button disabled={busy} className="primary">
              {busy ? "Analysing…" : "Analyse"}
              <ArrowRight size={18} />
            </button>
          </form>
          {error && <p role="alert">{error}</p>}
          {recent.data?.mode === "Demo" ? (
            <div className="samples">
              Try a sample{" "}
              {Object.entries({
                oats: "Rolled Oats",
                cocoa: "Cocoa Crunch",
                orange: "Orange Fizz",
              }).map(([sample, name]) => (
                <button
                  disabled={busy}
                  key={sample}
                  onClick={() => analyze({ sample })}
                >
                  {name}
                </button>
              ))}
            </div>
          ) : (
            <small>Find the 8, 12, 13 or 14 digits below the barcode.</small>
          )}
        </div>
        <Artwork />
      </section>
      <div className="heading">
        <h2>How it works</h2>
        <Link to="/method">
          View methodology <ArrowRight size={16} />
        </Link>
      </div>
      <div className="cards">
        {[
          [
            ScanBarcode,
            "Enter a barcode",
            "We look up the product label in Open Food Facts.",
          ],
          [
            ListChecks,
            "Explore ingredients",
            "We match English label entries against four tracked groups.",
          ],
          [
            ChartNoAxesColumn,
            "Read your verdict",
            "See the group count, unmatched entries and how the verdict was reached.",
          ],
        ].map(([Icon, title, body], i) => (
          <article key={title}>
            <span className="icon">
              <Icon />
            </span>
            <small>0{i + 1}</small>
            <h3>{title}</h3>
            <p>{body}</p>
          </article>
        ))}
      </div>
      <div className="heading">
        <h2>Recent analyses</h2>
        <Link to="/history">
          View history <ArrowRight size={16} />
        </Link>
      </div>
      <State request={recent}>
        {({ items }) =>
          items.length ? (
            <Rows items={items} />
          ) : (
            <p className="empty">
              <History />
              Your first analysis will appear here.
            </p>
          )
        }
      </State>
    </>
  );
}
