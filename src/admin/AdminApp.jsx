import { useEffect, useState } from "react";
import { Link, NavLink, Route, Routes } from "react-router-dom";
import { api } from "../cms/api";
import Account from "./Account";
import Editor from "./Editor";
import Leads from "./Leads";
import Media from "./Media";
import Pages from "./Pages";
import Settings from "./Settings";
import "./admin.css";

function Login({ onDone }) {
  const [error, setError] = useState("");
  const submit = (e) => {
    e.preventDefault();
    api("/login", { method: "POST", body: Object.fromEntries(new FormData(e.currentTarget)) }).then(onDone, (err) => setError(err.message));
  };
  return (
    <div className="studio studio-login">
      <form onSubmit={submit} className="studio-card">
        <h1>Studio CMS</h1>
        <p>Sign in to manage the SysCan website.</p>
        <label>Email<input name="email" type="email" autoComplete="username" required /></label>
        <label>Password<input name="password" type="password" autoComplete="current-password" required /></label>
        {error && <p className="studio-error" role="alert">{error}</p>}
        <button className="studio-btn studio-btn--main">Sign in</button>
      </form>
    </div>
  );
}

export default function AdminApp() {
  const [user, setUser] = useState();
  const [error, setError] = useState("");
  const check = () => api("/me").then((u) => setUser(u.email), (e) => setError(e.message));
  useEffect(() => {
    document.title = "Studio CMS | SysCan";
    check();
  }, []);

  if (error) return <div className="studio studio-login"><p className="studio-card studio-error">{error}</p></div>;
  if (user === undefined) return <div className="studio" />;
  if (!user) return <Login onDone={check} />;

  const signOut = () => api("/admin/logout", { method: "POST" }).then(() => setUser(null));
  const frame = (page) => (
    <div className="studio studio-frame">
      <aside>
        <strong>Studio CMS</strong>
        {[["", "Pages"], ["media", "Media"], ["leads", "Enquiries"], ["settings", "Settings"], ["account", "Account"]].map(([to, label]) => <NavLink key={to} to={`/admin${to && `/${to}`}`} end>{label}</NavLink>)}
        <Link to="/" reloadDocument>View website</Link>
        <button type="button" onClick={signOut}>Sign out</button>
      </aside>
      <div className="studio-main">{page}</div>
    </div>
  );
  return (
    <Routes>
      <Route path="/admin" element={frame(<Pages />)} />
      <Route path="/admin/edit" element={<Editor />} />
      <Route path="/admin/media" element={frame(<Media />)} />
      <Route path="/admin/leads" element={frame(<Leads />)} />
      <Route path="/admin/settings" element={frame(<Settings />)} />
      <Route path="/admin/account" element={frame(<Account email={user} />)} />
      <Route path="*" element={frame(<Pages />)} />
    </Routes>
  );
}
