// @vitest-environment jsdom
import React from "react";
import { it, expect, vi, afterEach } from "vitest";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import Home from "../client/src/pages/Home";
import History from "../client/src/pages/History";
import Result from "../client/src/pages/Result";
import { api } from "../client/src/api";
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});
function mount() {
  vi.spyOn(api, "get")
    .mockResolvedValueOnce({ data: { items: [], mode: "Demo" } })
    .mockResolvedValue({
      data: {
        name: "Rolled Oats",
        matches: [],
        unknown: [],
        verdict: "Eat It",
        coverage: 1,
      },
    });
  render(
    <MemoryRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/analysis/:id" element={<Result />} />
      </Routes>
    </MemoryRouter>,
  );
}
it("opens a result from a barcode lookup", async () => {
  vi.spyOn(api, "post").mockResolvedValue({ data: { _id: "one" } });
  mount();
  const field = await screen.findByLabelText("Product barcode");
  fireEvent.change(field, { target: { value: "3017620422003" } });
  fireEvent.submit(field.form);
  expect((await screen.findAllByText("Not available")).length).toBeGreaterThan(
    0,
  );
  expect(api.post).toHaveBeenCalledWith("/analyses", {
    barcode: "3017620422003",
  });
});
it("keeps leading zeros and displays a lookup error", async () => {
  vi.spyOn(api, "post").mockRejectedValue({
    response: { data: { error: "Unknown barcode" } },
  });
  mount();
  const field = screen.getByLabelText("Product barcode");
  fireEvent.change(field, { target: { value: " 0036-00029 1452 " } });
  fireEvent.submit(field.form);
  expect((await screen.findByRole("alert")).textContent).toContain(
    "Unknown barcode",
  );
  expect(api.post).toHaveBeenCalledWith("/analyses", {
    barcode: "0036000291452",
  });
});

it("compares across searches and distinguishes zero from missing values", async () => {
  const products = ["Oats", "Cocoa", "Tea"].map((name, index) => ({
    name,
    _id: String(index),
    matches: [],
    coverage: 1,
    verdict: "Eat It",
    createdAt: "2026-01-01",
    nutrition: index === 0 ? { sugars: 0 } : {},
  }));
  vi.spyOn(api, "get").mockImplementation(async (url) => {
    const items = url.includes("q=Cocoa") ? [products[1]] : products;
    return { data: { items, total: items.length } };
  });
  render(
    <MemoryRouter>
      <History />
    </MemoryRouter>,
  );
  fireEvent.click(await screen.findByLabelText("Compare Oats"));
  fireEvent.change(screen.getByLabelText("Search history"), {
    target: { value: "Cocoa" },
  });
  fireEvent.click(await screen.findByLabelText("Compare Cocoa"));
  fireEvent.click(screen.getByText("Clear filters"));
  expect((await screen.findByLabelText("Compare Tea")).disabled).toBe(true);
  const dialog = document.querySelector(".comparison dialog");
  dialog.showModal = () => dialog.setAttribute("open", "");
  dialog.close = () => dialog.removeAttribute("open");
  fireEvent.click(screen.getByText("Compare (2/2)"));
  const row = screen.getByRole("rowheader", { name: "Sugars" }).parentElement;
  expect(Array.from(row.cells, (cell) => cell.textContent)).toEqual([
    "Sugars",
    "0 g",
    "—",
  ]);
  fireEvent.click(screen.getByLabelText("Close comparison"));
  fireEvent.click(screen.getByLabelText("Remove Oats from comparison"));
  expect(screen.getByLabelText("Compare Tea").disabled).toBe(false);
});
