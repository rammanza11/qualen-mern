import React, { useState, useRef } from "react";
import { Rows, State, labels } from "../components/shared";
import { api, message, useData } from "../api";
export default function History() {
  const [q, search] = useState(""),
    [v, filter] = useState(""),
    [page, set] = useState(1),
    [item, choose] = useState(),
    [error, warn] = useState(""),
    [busy, start] = useState(false);
  const dialog = useRef();
  const result = useData(
    "/analyses?" + new URLSearchParams({ q, verdict: v, page, limit: 8 }),
  );
  async function remove() {
    start(true);
    try {
      await api.delete("/analyses/" + item._id);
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
      <p>History is shared by everyone using this server.</p>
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
          value={v}
          onChange={(e) => {
            filter(e.target.value);
            set(1);
          }}
        >
          <option value="">All verdicts</option>
          {labels.map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
      </div>
      <State request={result}>
        {({ items, total }) => (
          <>
            {items.length ? (
              <Rows
                items={items}
                remove={(x) => {
                  choose(x);
                  warn("");
                  dialog.current.showModal();
                }}
              />
            ) : (
              <p className="empty">No analyses found.</p>
            )}
            <div className="heading">
              <button disabled={page === 1} onClick={() => set(page - 1)}>
                Previous
              </button>
              {total} results · Page {page}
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
      <dialog ref={dialog}>
        <h3>Delete {item?.name}?</h3>
        <p>This removes the record for everyone.</p>
        {error && <p role="alert">{error}</p>}
        <div className="heading">
          <button onClick={() => dialog.current.close()}>Cancel</button>
          <button className="primary" disabled={busy} onClick={remove}>
            Delete
          </button>
        </div>
      </dialog>
    </>
  );
}
