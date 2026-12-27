import { useState } from "react";
import { api } from "../cms/api";
import { MediaInput } from "../cms/fields";
import { nav, site } from "../lib/site";

export default function Settings() {
  const [values, setValues] = useState(() => ({ ...site, phones: site.phones.join("\n"), nav: nav.map((l) => [...l]) }));
  const [message, setMessage] = useState("");
  const set = (key, value) => setValues((v) => ({ ...v, [key]: value }));
  const field = (key, label, type = "text") => (
    <label>{label}{type === "area" ? <textarea rows={3} value={values[key]} onChange={(e) => set(key, e.target.value)} /> : <input type={type} value={values[key]} onChange={(e) => set(key, e.target.value)} />}</label>
  );
  const move = (i, to) => set("nav", values.nav.toSpliced(i, 1).toSpliced(to, 0, values.nav[i]));
  const link = (i, n, value) => set("nav", values.nav.map((l, x) => (x === i ? l.with(n, value) : l)));

  const save = (e) => {
    e.preventDefault();
    const body = { ...values, phones: values.phones.split("\n").map((p) => p.trim()).filter(Boolean), nav: values.nav.filter(([href, label]) => href && label) };
    // A full reload shows the new settings everywhere, including in the editor.
    api("/admin/settings", { method: "PUT", body }).then(() => location.reload(), (err) => setMessage(err.message));
  };

  return (
    <form onSubmit={save}>
      <h1>Settings</h1>
      <div className="studio-card">
        <h2>Company</h2>
        {field("name", "Company name")}
        {field("email", "Email", "email")}
        {field("phones", "Phone numbers, one per line", "area")}
        {field("location", "Location")}
        {field("description", "Short description (footer and search results)", "area")}
        {field("badge", "Footer badge")}
      </div>
      <div className="studio-card">
        <h2>Look</h2>
        <label>Your own logo (leave empty to keep the animated one)<MediaInput value={values.logo} onChange={(v) => set("logo", v)} /></label>
        {field("accent", "Accent colour, like #e50914 (empty for the default red)")}
        {field("css", "Custom CSS", "area")}
      </div>
      <div className="studio-card">
        <h2>Menu</h2>
        {values.nav.map(([href, label], i) => (
          <div key={i} className="studio-row">
            <input aria-label="Menu label" value={label} placeholder="Label" onChange={(e) => link(i, 1, e.target.value)} />
            <input aria-label="Menu address" value={href} placeholder="/page" onChange={(e) => link(i, 0, e.target.value)} />
            <button type="button" className="studio-btn" disabled={!i} onClick={() => move(i, i - 1)}>Up</button>
            <button type="button" className="studio-btn" disabled={i === values.nav.length - 1} onClick={() => move(i, i + 1)}>Down</button>
            <button type="button" className="studio-btn" onClick={() => set("nav", values.nav.toSpliced(i, 1))}>Remove</button>
          </div>
        ))}
        <button type="button" className="studio-btn" onClick={() => set("nav", [...values.nav, ["", ""]])}>Add menu link</button>
      </div>
      {message && <p className="studio-error" role="alert">{message}</p>}
      <button className="studio-btn studio-btn--main">Save settings</button>
    </form>
  );
}
