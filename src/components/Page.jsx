import { lazy, Suspense, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { bundledBody, bundledPage } from "../cms/bundled";
import { cms } from "../lib/site";
import usePageMeta from "../lib/usePageMeta";
import Render from "./Render";

const CmsRender = lazy(() => import("../cms/CmsRender"));

/** Shows the version published in Studio CMS if there is one, otherwise the built-in page. */
export default function Page({ path }) {
  const saved = cms.pages.find((p) => p.path === path);
  const bundled = bundledPage(path);
  const [data, setData] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!saved?.published || saved.hidden) return;
    fetch(`/api/page?path=${encodeURIComponent(path)}`).then((r) => (r.ok ? r.json() : Promise.reject())).then(setData, () => setFailed(true));
  }, [path, saved]);

  const fromCms = saved?.published && !failed;
  const missing = saved?.hidden || (!bundled && !fromCms);
  usePageMeta(missing ? "Page not found | SysCan Inc." : (saved?.title || bundled?.title), saved?.desc || bundled?.desc);

  if (missing) {
    return (
      <section className="c-section c-pagehero">
        <h1>Page not found</h1>
        <p>The page you asked for does not exist.</p>
        <Link to="/" className="btn btn-red">Back to home</Link>
      </section>
    );
  }
  const blank = <div style={{ minHeight: "100vh" }} />;
  return (
    <div className="page">
      {!fromCms ? <Render nodes={bundledBody(path)} path={path} /> : data ? <Suspense fallback={blank}><CmsRender data={data} path={path} /></Suspense> : blank}
    </div>
  );
}
