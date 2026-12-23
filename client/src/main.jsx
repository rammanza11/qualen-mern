import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Link, NavLink, Routes, Route } from "react-router-dom";
import { ChevronDown, LogOut, UserRound } from "lucide-react";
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
  const [menuOpen, setMenuOpen] = useState(false);
  useEffect(() => {
    api
      .get("/auth/me")
      .then(({ data }) => setUser(data.user))
      .catch(() => setUser(null))
      .finally(() => setChecked(true));
  }, []);
  async function signOut() {
    await api.post("/auth/logout");
    setMenuOpen(false);
    setUser(null);
  }
  return (
    <BrowserRouter>
      <header>
        <div>
          <Link className="brand" to="/">
            <span>Qualen</span>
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
            <div className="header-actions">
              <div className="profile-wrap">
                <button
                  className="profile-button"
                  aria-expanded={menuOpen}
                  aria-haspopup="menu"
                  onClick={() => setMenuOpen((open) => !open)}
                >
                  <span className="avatar">
                    <UserRound size={17} />
                  </span>
                  <span className="profile-label">Account</span>
                  <ChevronDown size={15} />
                </button>
                {menuOpen && (
                  <div className="profile-menu" role="menu">
                    <span className="profile-email">{user.email}</span>
                    <button role="menuitem" onClick={signOut}>
                      <LogOut size={15} /> Sign out
                    </button>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <span />
          )}
        </div>
      </header>
      <main>
        {!checked ? (
          <p role="status">Loading account...</p>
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
                element={<Link to="/">Page unavailable · Return home</Link>}
              />
            </Routes>
          </>
        )}
      </main>
      <footer>
        Qualen · Informational rules only. No medical or food safety advice.{" "}
        <a href="https://world.openfoodfacts.org/data">
          Data © Open Food Facts contributors · ODbL
        </a>
      </footer>
    </BrowserRouter>
  );
}
createRoot(document.getElementById("root")).render(<App />);
