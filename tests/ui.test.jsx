// @vitest-environment jsdom
import React from "react";
import { it, expect, vi, afterEach } from "vitest";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import Home from "../client/src/pages/Home";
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
it("opens a result from a sample", async () => {
  vi.spyOn(api, "post").mockResolvedValue({ data: { _id: "one" } });
  mount();
  fireEvent.click(await screen.findByText("Rolled Oats"));
  expect(await screen.findByText("Eat It")).toBeTruthy();
  expect(api.post).toHaveBeenCalledWith("/analyses", { sample: "oats" });
});
it("keeps leading zeros and displays a lookup error", async () => {
  vi.spyOn(api, "post").mockRejectedValue({
    response: { data: { error: "Unknown barcode" } },
  });
  mount();
  const field = screen.getByLabelText("Product barcode");
  fireEvent.change(field, { target: { value: "0036000291452" } });
  fireEvent.submit(field.form);
  expect((await screen.findByRole("alert")).textContent).toContain(
    "Unknown barcode",
  );
  expect(api.post).toHaveBeenCalledWith("/analyses", {
    barcode: "0036000291452",
  });
});
