import { useEffect, useState } from "react";
import { api, uploadFile } from "../cms/api";

export default function Media() {
  const [files, setFiles] = useState([]);
  const [message, setMessage] = useState("");
  const fail = (e) => setMessage(e.message);
  const load = () => api("/admin/media").then(setFiles, fail);
  useEffect(() => { load(); }, []);

  const upload = async (e) => {
    const chosen = [...e.target.files];
    e.target.value = "";
    setMessage("Uploading…");
    try {
      for (const file of chosen) await uploadFile(file);
      setMessage("");
    } catch (error) {
      fail(error);
    }
    load();
  };

  return (
    <>
      <h1>Media</h1>
      <label className="studio-btn studio-btn--main">Upload files<input type="file" multiple hidden onChange={upload} /></label>
      <p role="status">{message}</p>
      <div className="studio-media">
        {files.map((m) => (
          <figure key={m.id} className="studio-card">
            {/\.(png|jpe?g|gif|webp)$/i.test(m.url) ? <img src={m.url} alt={m.name} /> : <div>{m.url.split(".").pop().toUpperCase()}</div>}
            <figcaption>{m.name}</figcaption>
            <button className="studio-btn" onClick={() => navigator.clipboard.writeText(m.url).then(() => setMessage("Link copied"))}>Copy link</button>
            <button className="studio-btn" onClick={() => confirm(`Delete ${m.name}? Pages that use it will show a broken picture.`) && api(`/admin/media/${m.id}`, { method: "DELETE" }).then(load, fail)}>Delete</button>
          </figure>
        ))}
      </div>
    </>
  );
}
