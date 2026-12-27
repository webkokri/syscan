import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Puck } from "@puckeditor/core";
import "@puckeditor/core/no-external.css";
import { api } from "../cms/api";
import { config } from "../cms/config";
import { toBlocks } from "../cms/convert";

export default function Editor() {
  const [params] = useSearchParams();
  const path = params.get("path") ?? "/";
  const [loaded, setLoaded] = useState(null);
  const [version, setVersion] = useState(0);
  const [status, setStatus] = useState("");
  const timer = useRef();
  const pending = useRef(null);
  const last = useRef("");

  const load = () =>
    api(`/admin/page?path=${encodeURIComponent(path)}`).then(({ data, revisions }) => {
      const start = data ?? toBlocks(path);
      if (!data && params.get("title")) start.root.props.title = params.get("title");
      last.current = JSON.stringify(start);
      setLoaded({ data: start, revisions });
      setVersion((v) => v + 1);
    }, (e) => setStatus(e.message));

  const save = (data, publish) => {
    clearTimeout(timer.current);
    pending.current = null;
    setStatus("Saving…");
    return api("/admin/page", { method: "PUT", body: { path, data, publish } })
      .then(() => setStatus(publish ? "Published. It is live now." : "Draft saved"), (e) => setStatus(e.message));
  };
  const change = (data) => {
    const text = JSON.stringify(data);
    if (text === last.current) return;
    last.current = text;
    clearTimeout(timer.current);
    pending.current = data;
    setStatus("Unsaved changes");
    timer.current = setTimeout(() => save(data, false), 1200);
  };

  useEffect(() => {
    load();
    // Leaving the editor saves whatever is still waiting.
    return () => { if (pending.current) save(pending.current, false); };
  }, [path]);

  const restore = (id) => id && confirm("Load this earlier version as a draft?") && api("/admin/revision", { method: "POST", body: { id } }).then(load, (e) => setStatus(e.message));

  if (!loaded) return <div className="studio studio-login"><p>{status || "Loading the editor…"}</p></div>;
  return (
    <div className="studio-editor">
      <Puck
        key={version}
        config={config}
        data={loaded.data}
        metadata={{ path }}
        headerTitle={path}
        onChange={change}
        onPublish={(data) => save(data, true)}
        overrides={{
          headerActions: ({ children }) => (
            <>
              <span className="studio-status" role="status">{status}</span>
              <Link to="/admin">Pages</Link>
              <a href={path} target="_blank" rel="noreferrer">View page</a>
              {loaded.revisions.length > 0 && (
                <select aria-label="Earlier versions" value="" onChange={(e) => restore(e.target.value)}>
                  <option value="">History</option>
                  {loaded.revisions.map((r) => <option key={r.id} value={r.id}>{new Date(r.created).toLocaleString()}</option>)}
                </select>
              )}
              {children}
            </>
          ),
        }}
      />
    </div>
  );
}
