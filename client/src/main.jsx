import React from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Link, NavLink, Routes, Route } from "react-router-dom";
import { Leaf } from "lucide-react";
import Home from "./pages/Home";
import History from "./pages/History";
import Result from "./pages/Result";
import { rules, version } from "../../server/rules/ingredients";
import { useData } from "./api";
import "@fontsource-variable/dm-sans";
import "./index.css";
function Method() {
  return (
    <article className="method">
      <div className="eyebrow">Methodology · v{version}</div>
      <h1>How Qualen scores a label</h1>
      <p>
        We retrieve English ingredient text from Open Food Facts. We split
        entries at commas, brackets, semicolons and line breaks, then normalise
        case, percentages and E-number spacing. Only exact aliases match.
      </p>
      <h3>One point per tracked group</h3>
      <p>
        0 · Eat It
        <br />1 · Decent Blend
        <br />2 · Worth Avoiding
        <br />
        3–4 · Skip It
      </p>
      <p>
        If fewer than half of the distinct entries match, or the English list is
        missing, the result is Insufficient Data. Unmatched entries add no
        points and remain unknown.
      </p>
      {rules.map((r) => (
        <section key={r.id}>
          <h3>
            {r.group} (+{r.weight})
          </h3>
          <p>{r.aliases.join(", ")}</p>
        </section>
      ))}
      <h3>Limits of the score</h3>
      <p>
        These are Qualen demonstration rules. The four groups were chosen to
        illustrate label matching. The score ignores amounts, nutrition,
        allergies and individual needs. Product records may be incomplete or out
        of date. Check the package before making food choices.
      </p>
    </article>
  );
}
function App() {
  const health = useData("/health");
  return (
    <BrowserRouter>
      <header>
        <div>
          <Link className="brand" to="/">
            <Leaf />
            Qualen
          </Link>
          <nav>
            {[
              ["/", "Analyse"],
              ["/history", "History"],
              ["/method", "Methodology"],
            ].map(([path, title]) => (
              <NavLink key={path} to={path}>
                {title}
              </NavLink>
            ))}
          </nav>
          {health.data?.mode === "Demo" ? (
            <span className="demo" title="Temporary history">
              Demo mode
            </span>
          ) : (
            <span />
          )}
        </div>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/history" element={<History />} />
          <Route path="/analysis/:id" element={<Result />} />
          <Route path="/method" element={<Method />} />
          <Route
            path="*"
            element={<Link to="/">Page unavailable · Return home</Link>}
          />
        </Routes>
      </main>
      <footer>
        Qualen · Informational rules only. No medical or food safety advice.{" "}
        {health.data?.mode === "Demo" && "Demo history resets on restart."}
        <a href="https://world.openfoodfacts.org/data">
          Data © Open Food Facts contributors · ODbL
        </a>
      </footer>
    </BrowserRouter>
  );
}
createRoot(document.getElementById("root")).render(<App />);
