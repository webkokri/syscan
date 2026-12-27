import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../cms/api";
import { bundledPage, bundledPaths } from "../cms/bundled";

export default function Pages() {
  const [saved, setSaved] = useState([]);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const go = useNavigate();
  const load = () => api("/admin/pages").then(setSaved, (e) => setError(e.message));
  useEffect(() => { load(); }, []);

  const byPath = Object.fromEntries(saved.map((p) => [p.path, p]));
  const paths = [...new Set([...bundledPaths, ...saved.map((p) => p.path)])].sort();
  const titleOf = (p) => (byPath[p]?.title || bundledPage(p)?.title || "New page").split("|")[0];
  const status = (p) => {
    const row = byPath[p];
    if (row?.hidden) return "Hidden";
    if (row?.changed) return "Unpublished changes";
    if (row?.published) return bundledPage(p) ? "Edited" : "Published";
    return bundledPage(p) ? "Original" : "Draft";
  };
  const act = (request) => request.then(load, (e) => setError(e.message));

  const create = (e) => {
    e.preventDefault();
    const { title, path } = Object.fromEntries(new FormData(e.currentTarget));
    const address = `/${path || title}`.toLowerCase().replace(/[^a-z0-9/]+/g, "-").replace(/\/+/g, "/").replace(/-?\/-?/g, "/").replace(/[-/]+$/, "");
    if (!address || paths.includes(address)) return setError("Choose a title or address that is not already used.");
    go(`/admin/edit?path=${encodeURIComponent(address)}&title=${encodeURIComponent(title)}`);
  };

  return (
    <>
      <h1>Pages</h1>
      <form className="studio-card studio-row" onSubmit={create}>
        <label>New page title<input name="title" required /></label>
        <label>Address (optional)<input name="path" placeholder="blog/my-article" /></label>
        <button className="studio-btn studio-btn--main">Create page</button>
      </form>
      {error && <p className="studio-error" role="alert">{error}</p>}
      <input type="search" placeholder="Search pages" aria-label="Search pages" value={search} onChange={(e) => setSearch(e.target.value)} />
      <table>
        <thead><tr><th>Page</th><th>Status</th><th><span className="sr-only">Actions</span></th></tr></thead>
        <tbody>
          {paths.filter((p) => `${p} ${titleOf(p)}`.toLowerCase().includes(search.toLowerCase())).map((p) => (
            <tr key={p}>
              <td><strong>{titleOf(p)}</strong><small>{p}</small></td>
              <td>{status(p)}</td>
              <td><div className="studio-actions">
                <Link className="studio-btn studio-btn--main" to={`/admin/edit?path=${encodeURIComponent(p)}`}>Edit</Link>
                <a className="studio-btn" href={p} target="_blank" rel="noreferrer">View</a>
                {p !== "/" && <button className="studio-btn" onClick={() => act(api("/admin/page/hidden", { method: "POST", body: { path: p, hidden: !byPath[p]?.hidden } }))}>{byPath[p]?.hidden ? "Show" : "Hide"}</button>}
                {byPath[p] && <button className="studio-btn" onClick={() => confirm(bundledPage(p) ? `Put ${p} back to the original? Your changes to it will be lost.` : `Delete ${p} for good?`) && act(api(`/admin/page?path=${encodeURIComponent(p)}`, { method: "DELETE" }))}>{bundledPage(p) ? "Reset" : "Delete"}</button>}
              </div></td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
