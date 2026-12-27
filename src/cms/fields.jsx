/** The custom controls of the editor's side panel. */
import { useEffect, useState } from "react";
import { api, uploadFile } from "./api";

export function MediaInput({ value = "", onChange }) {
  const [files, setFiles] = useState(null);
  const [error, setError] = useState("");
  const fail = (e) => setError(e.message);
  const upload = async (e) => {
    const file = e.target.files[0];
    e.target.value = "";
    if (file) await uploadFile(file).then((m) => { setError(""); setFiles(null); onChange(m.url); }, fail);
  };
  return (
    <div className="f-media">
      {value && /\.(png|jpe?g|gif|webp)$/i.test(value) && <img src={value} alt="" />}
      <input type="text" value={value} placeholder="Paste a link, or upload" onChange={(e) => onChange(e.target.value)} />
      <div>
        <label className="f-btn">Upload<input type="file" hidden onChange={upload} /></label>
        <button type="button" className="f-btn" onClick={() => (files ? setFiles(null) : api("/admin/media").then(setFiles, fail))}>Library</button>
        {value && <button type="button" className="f-btn" onClick={() => onChange("")}>Remove</button>}
      </div>
      {error && <p className="f-error">{error}</p>}
      {files && (
        <div className="f-grid">
          {files.length === 0 && <p>Nothing uploaded yet.</p>}
          {files.map((m) => <button key={m.id} type="button" title={m.name} onClick={() => { onChange(m.url); setFiles(null); }}>{/\.(png|jpe?g|gif|webp)$/i.test(m.url) ? <img src={m.url} alt={m.name} /> : m.name}</button>)}
        </div>
      )}
    </div>
  );
}
export const mediaField = (label) => ({ type: "custom", label, render: ({ value, onChange }) => <div className="f-field"><b>{label}</b><MediaInput value={value} onChange={onChange} /></div> });

export const colorField = (label) => ({
  type: "custom",
  label,
  render: ({ value, onChange }) => (
    <div className="f-field">
      <b>{label}</b>
      <div className="f-color">
        <input type="color" aria-label={label} value={value || "#000000"} onChange={(e) => onChange(e.target.value)} />
        {value ? <button type="button" className="f-btn" onClick={() => onChange("")}>Use theme colour</button> : <span>Theme colour</span>}
      </div>
    </div>
  ),
});

/* ---- Editing a built-in section: its words, links, pictures and repeated items ---- */

const names = { h1: "Main heading", h2: "Heading", h3: "Sub-heading", h4: "Small heading", p: "Paragraph", li: "List item", a: "Link text", span: "Text", strong: "Bold text", summary: "Question", td: "Table cell", th: "Table heading", button: "Button" };
const repeatable = /(^| )(card|pillar|step|feat|role|pkg|techcat|plat)( |$)/;
const canRepeat = (node) => typeof node === "object" && (["li", "details", "tr"].includes(node.t) || repeatable.test(node.c ?? ""));
const firstText = (node) => (typeof node === "string" ? node.trim() : (node.k ?? []).map(firstText).find(Boolean) ?? "");

const Input = ({ label, value, onChange }) => {
  const [local, setLocal] = useState(value);
  useEffect(() => setLocal(value), [value]);
  return (
    <label className="f-field">
      <b>{label}</b>
      <textarea rows={Math.min(8, Math.ceil((local.length || 1) / 34))} value={local} onChange={(e) => { setLocal(e.target.value); onChange(e.target.value); }} />
    </label>
  );
};

function Node({ node, onChange }) {
  const setProp = (key, value) => onChange({ ...node, p: { ...node.p, [key]: value } });
  const setKids = (k) => onChange({ ...node, k });
  if (node.t === "x-form") {
    return (
      <>
        <Input label="Form button" value={node.p.submit ?? ""} onChange={(v) => setProp("submit", v)} />
        {node.p.fields.map((f, i) => <Input key={i} label={`Form ${f.kind === "heading" ? "heading" : "field"} ${i + 1}`} value={f.label ?? ""} onChange={(v) => setProp("fields", node.p.fields.map((x, n) => (n === i ? { ...x, label: v } : x)))} />)}
      </>
    );
  }
  return (
    <>
      {node.t === "a" && <Input label="Link address" value={node.p?.href ?? ""} onChange={(v) => setProp("href", v)} />}
      {node.t === "img" && (
        <>
          <div className="f-field"><b>Picture</b><MediaInput value={node.p?.src} onChange={(v) => setProp("src", v)} /></div>
          <Input label="Picture description" value={node.p?.alt ?? ""} onChange={(v) => setProp("alt", v)} />
        </>
      )}
      {(node.k ?? []).map((kid, i) => {
        const replace = (next) => setKids(node.k.map((x, n) => (n === i ? next : x)));
        if (typeof kid === "string") return /[\p{L}\p{N}]/u.test(kid) ? <Input key={i} label={names[node.t] ?? "Text"} value={kid} onChange={replace} /> : null;
        if (!canRepeat(kid)) return <Node key={i} node={kid} onChange={replace} />;
        return (
          <details key={i} className="f-item">
            <summary>
              <span>{firstText(kid) || "Item"}</span>
              <button type="button" title="Duplicate" onClick={(e) => { e.preventDefault(); setKids(node.k.toSpliced(i + 1, 0, structuredClone(kid))); }}>Copy</button>
              <button type="button" title="Remove" onClick={(e) => { e.preventDefault(); setKids(node.k.toSpliced(i, 1)); }}>Delete</button>
            </summary>
            <Node node={kid} onChange={replace} />
          </details>
        );
      })}
    </>
  );
}

export const sectionField = { type: "custom", render: ({ value, onChange }) => <div className="f-section"><Node node={value} onChange={onChange} /></div> };
