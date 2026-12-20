import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Link, NavLink, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import History from "./pages/History";
import Result from "./pages/Result";
import Account from "./pages/Account";
import { api } from "./api";
import "@fontsource-variable/dm-sans";
import "./index.css";
function App() {
  const [user, setUser] = useState(null);
  const [checked, setChecked] = useState(false);
  useEffect(() => {
    api
      .get("/auth/me")
      .then(({ data }) => setUser(data.user))
      .catch(() => setUser(null))
      .finally(() => setChecked(true));
  }, []);
  async function signOut() {
    await api.post("/auth/logout");
    setUser(null);
  }
  return (
    <BrowserRouter>
      <header>
        <div>
          <Link className="brand" to="/">
            Qualen
          </Link>
          {user && (
            <nav>
              {[
                ["/", "Analyse"],
                ["/history", "History"],
              ].map(([path, title]) => (
                <NavLink key={path} to={path}>
                  {title}
                </NavLink>
              ))}
            </nav>
          )}
          {user ? (
            <button className="account-button" onClick={signOut}>
              Sign out Â· {user.email}
            </button>
          ) : (
            <span />
          )}
        </div>
      </header>
      <main>
        {!checked ? (
          <p role="status">Loading accountâ€¦</p>
        ) : !user ? (
          <Account onAuth={setUser} />
        ) : (
          <>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/history" element={<History />} />
              <Route path="/analysis/:id" element={<Result />} />
              <Route
                path="*"
                element={<Link to="/">Page unavailable Â· Return home</Link>}
              />
            </Routes>
          </>
        )}
      </main>
      <footer>
        Qualen Â· Informational rules only. No medical or food safety advice.{" "}
        <a href="https://world.openfoodfacts.org/data">
          Data Â© Open Food Facts contributors Â· ODbL
        </a>
      </footer>
    </BrowserRouter>
  );
}
createRoot(document.getElementById("root")).render(<App />);
