import { useEffect, useState } from "react";
import { api } from "../cms/api";

export default function Leads() {
  const [leads, setLeads] = useState(null);
  const [error, setError] = useState("");
  const load = () => api("/admin/leads").then(setLeads, (e) => setError(e.message));
  useEffect(() => { load(); }, []);

  return (
    <>
      <h1>Enquiries</h1>
      {error && <p className="studio-error">{error}</p>}
      {leads?.length === 0 && <p>No enquiries yet. Messages sent from the website forms appear here.</p>}
      {leads?.map((lead) => (
        <details key={lead.id} className="studio-card">
          <summary><strong>{lead.form}</strong> · {lead.data.find(([label]) => /name/i.test(label))?.[1]} <small>{new Date(lead.created).toLocaleString()}</small></summary>
          <dl>{lead.data.map(([label, value], i) => <div key={i}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
          <button className="studio-btn" onClick={() => confirm("Delete this enquiry?") && api(`/admin/leads/${lead.id}`, { method: "DELETE" }).then(load)}>Delete</button>
        </details>
      ))}
    </>
  );
}
