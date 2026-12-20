import React, { useState } from "react";
import { api, message } from "../api";

export default function Account({ onAuth }) {
  const [register, setRegister] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event) {
    event.preventDefault(); setBusy(true); setError("");
    try { const { data } = await api.post(`/auth/${register ? "register" : "login"}`, { email, password }); onAuth(data.user); }
    catch (e) { setError(message(e)); }
    finally { setBusy(false); }
  }
  return <section className="account-card">
    <div className="eyebrow">Your private workspace</div>
    <h1>{register ? "Create your account" : "Welcome back"}</h1>
    <p>Your analyses and history are visible only to your account.</p>
    <form className="account-form" onSubmit={submit}>
      <label>Email address<input required autoComplete="email" type="email" maxLength="254" value={email} onChange={(e) => setEmail(e.target.value)} /></label>
      <label>Password<input required autoComplete={register ? "new-password" : "current-password"} type="password" minLength={register ? 10 : 1} maxLength="200" value={password} onChange={(e) => setPassword(e.target.value)} /></label>
      {register && <small>Use at least 10 characters.</small>}
      {error && <p role="alert">{error}</p>}
      <button className="primary" disabled={busy}>{busy ? "Please wait…" : register ? "Create account" : "Sign in"}</button>
    </form>
    <button onClick={() => { setRegister(!register); setError(""); }}>{register ? "Already have an account? Sign in" : "New to Qualen? Create an account"}</button>
  </section>;
}
