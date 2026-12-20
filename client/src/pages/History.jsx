import React, { useState, useRef } from "react";
import { Rows, State } from "../components/shared";
import { api, message, useData } from "../api";
import Comparison from "../components/Comparison";
import { Link } from "react-router-dom";
export default function History() {
  const [q, search] = useState(""),
    [grade, filter] = useState(""),
    [page, set] = useState(1),
    [item, choose] = useState(),
    [selection, setSelection] = useState([]),
    [error, warn] = useState(""),
    [busy, start] = useState(false);
  const dialog = useRef();
  function deselect(id) {
    setSelection((items) => items.filter((x) => x._id !== id));
  }
  function toggle(product) {
    if (selection.some((x) => x._id === product._id)) deselect(product._id);
    else if (selection.length < 2) setSelection([...selection, product]);
  }
  const result = useData(
    "/analyses?" + new URLSearchParams({ q, grade, page, limit: 8 }),
  );
  async function remove() {
    start(true);
    try {
      await api.delete("/analyses/" + item._id);
      deselect(item._id);
      dialog.current.close();
      if (page > 1 && result.data.items.length === 1) set(page - 1);
      else result.retry();
    } catch (e) {
      warn(message(e));
    } finally {
      start(false);
    }
  }
  return (
    <>
      <h1>Analysis history</h1>
      <p>Your saved product checks, ready to search and compare.</p>
      <div className="filters">
        <input
          aria-label="Search history"
          maxLength="80"
          placeholder="Search by name or barcode"
          value={q}
          onChange={(e) => {
            search(e.target.value);
            set(1);
          }}
        />
        <select
          aria-label="Filter by verdict"
          value={grade}
          onChange={(e) => {
            filter(e.target.value);
            set(1);
          }}
        >
          <option value="">All Nutri-Scores</option>
          {["a", "b", "c", "d", "e", "na"].map((x) => (
            <option key={x} value={x}>
              {x === "na" ? "Not available" : `Grade ${x.toUpperCase()}`}
            </option>
          ))}
        </select>
        {(q || grade) && (
          <button
            onClick={() => {
              search("");
              filter("");
              set(1);
            }}
          >
            Clear filters
          </button>
        )}
      </div>
      <Comparison items={selection} deselect={deselect} />
      <State request={result}>
        {({ items, total }) => (
          <>
            {items.length ? (
              <Rows
                items={items}
                selected={selection.map((x) => x._id)}
                toggle={toggle}
                remove={(x) => {
                  choose(x);
                  warn("");
                  dialog.current.showModal();
                }}
              />
            ) : (
              <div className="empty">
                {q || grade || page > 1 ? (
                  "No analyses found."
                ) : (
                  <Link to="/">Analyse your first product →</Link>
                )}
              </div>
            )}
            <div className="heading">
              <button disabled={page === 1} onClick={() => set(page - 1)}>
                Previous
              </button>
              {total} {total === 1 ? "result" : "results"} · Page {page}
              <button
                disabled={page * 8 >= total}
                onClick={() => set(page + 1)}
              >
                Next
              </button>
            </div>
          </>
        )}
      </State>
      <dialog
        ref={dialog}
        onCancel={(event) => {
          if (busy) event.preventDefault();
        }}
      >
        <h3>Delete {item?.name}?</h3>
        <p>This removes the record for everyone.</p>
        {error && <p role="alert">{error}</p>}
        <div className="heading">
          <button disabled={busy} onClick={() => dialog.current.close()}>
            Cancel
          </button>
          <button className="primary" disabled={busy} onClick={remove}>
            Delete
          </button>
        </div>
      </dialog>
    </>
  );
}
