import { createElement, Fragment, lazy, Suspense } from "react";
import { Link } from "react-router-dom";
import { site, tel } from "../lib/site";
import Hero from "./blocks/Hero";
import Screens from "./blocks/Screens";
import Impact from "./blocks/Impact";
import Ticker from "./blocks/Ticker";
import Form from "./blocks/Form";
import Scene, { sceneFor } from "./art/Scene";
import AnimIcon from "./art/Icon";

// Loaded only on the page that uses it, so the animation library stays out of everyone else's download.
const AppStory = lazy(() => import("./blocks/AppStory"));
const Story = () => <Suspense fallback={<div style={{ minHeight: "100vh" }} />}><AppStory /></Suspense>;
const HomeStory = lazy(() => import("./blocks/HomeStory"));
const Growth = () => <Suspense fallback={<div style={{ minHeight: "100vh" }} />}><HomeStory /></Suspense>;

const blocks = { "x-story": Story, "x-homestory": Growth, "x-hero": Hero, "x-screens": Screens, "x-impact": Impact, "x-ticker": Ticker, "x-form": Form };
const buttons = { primary: "btn btn-red", ghost: "btn btn-ghost", "outline-light": "btn btn-ghost" };

function className(c) {
  if (!c) return undefined;
  if (c.startsWith("btn")) return buttons[c.split(" ")[1]] ?? "btn btn-red";
  return c.split(" ").map((x) => `c-${x}`).join(" ");
}

const has = (node, name) => node.c?.split(" ").includes(name);

const text = (n) => (typeof n === "string" ? n : (n?.k ?? []).map(text).join(""));
const find = (n, test) => (typeof n === "string" ? null : test(n) ? n : (n.k ?? []).reduce((hit, k) => hit || find(k, test), null));
const withIcon = ["pillar", "step", "feat", "role", "techcat", "plat", "pkg"];

/** Cards that would otherwise all share one picture, matched on their title. */
const cardScenes = [
  [/social media/i, "social"], [/review/i, "review"], [/software eng/i, "code"], [/front-end/i, "devices"], [/mobile/i, "phone"],
  [/connected tv/i, "screens"], [/devops/i, "cloud"], [/designer/i, "design"], [/qa/i, "helpdesk"],
];

/** Larger pictures for the short column beside a long list, matched on the section heading. */
const fillers = [[/easy to work with/i, "teamwork"], [/what happens every day/i, "social"], [/what is included/i, "delivery"]];
const Filler = ({ name }) => <Scene name={name} className="scene--fill" />;

/** Animated art to put in front of a node's own content, chosen from what the node is about. */
function artFor(node, path) {
  if (has(node, "pagehero") && node.t !== "div") return <Scene name={sceneFor(path)} className="scene--hero" />;
  if (has(node, "bhero__grid")) return <Scene name="reputation" className="scene--hero" />;
  if (has(node, "card")) {
    if (has(node, "role") || has(node, "bcard") || /bad review removal/i.test(text(find(node, (n) => n.t === "h3")))) {
      const title = text(find(node, (n) => n.t === "h3"));
      const match = cardScenes.find(([re]) => re.test(title));
      if (match) return <Scene name={match[1]} className="scene--card" />;
    }
    if (node.p?.href) return has(node, "work") ? null : <Scene name={sceneFor(node.p.href)} className="scene--card" />;
    const link = find(node, (n) => n.t === "a" && n.p?.href);
    return link ? <Scene name={sceneFor(link.p.href)} className="scene--card" /> : null;
  }
  if (has(node, "service-row")) {
    const link = find(node, (n) => n.t === "a" && n.p?.href);
    return link && <Scene name={sceneFor(link.p.href)} className="scene--row" />;
  }
  if (has(node, "panel") || withIcon.some((name) => has(node, name))) {
    const title = find(node, (n) => ["h3", "h4"].includes(n.t));
    return <AnimIcon label={text(title ?? node)} />;
  }
  return null;
}

/** Sorts the children of a two-column section into their columns. */
function columns(nodes) {
  const heads = nodes.flatMap((n, i) => (has(n, "head") ? [i] : []));
  if (heads.length > 1) return heads.map((start, n) => nodes.slice(start, heads[n + 1]));
  if (nodes.filter((n) => has(n, "panel")).length > 1) return nodes.map((n) => [n]);
  const names = nodes.some((n) => has(n, "steps")) ? ["steps"] : ["pillar", "list", "panel"];
  const aside = (n) => names.some((name) => has(n, name));
  const right = nodes.filter(aside);
  return right.length ? [nodes.filter((n) => !aside(n)), right] : [nodes];
}

/** Turns the page data in content/pages.json into elements. Styling hangs off the c-* classes. */
export default function Render({ nodes = [], path }) {
  const seen = new Set();
  return nodes.map((node, i) => {
    if (typeof node === "string") return <Fragment key={i}>{node}</Fragment>;
    const { t, c, p = {}, k } = node;
    if (blocks[t]) return createElement(blocks[t], { key: i, path, ...p });

    const props = { className: className(c), id: p.id };
    const thumb = t === "a" && c === "card work" && !find(node, (n) => n.t === "img") && find(node, (n) => n.c === "work__img");
    let children = k && <Render nodes={k} path={path} />;
    const art = k && artFor(node, path);
    if (art) children = <>{art}{children}</>;
    // Services list: title, artwork and link on the left, description on the right.
    if (c === "service-row") {
      const left = k.filter((x) => x.t === "h3" || x.t === "a");
      children = <><div><Render nodes={left} path={path} />{art}</div><div><Render nodes={k.filter((x) => !left.includes(x))} path={path} /></div></>;
    }
    if (thumb) {
      const rest = k.filter((x) => x !== thumb);
      children = <><div className="c-work__img"><Scene name={sceneFor(p.href)} /></div><Render nodes={rest} path={path} /></>;
    }

    if (t === "img") {
      if (seen.has(p.src)) return null;
      seen.add(p.src);
      return <img key={i} {...props} src={p.src} alt={p.alt || "Project screenshot"} loading="lazy" />;
    }
    if (t === "a") {
      const href = p.href ?? "";
      if (k?.[0]?.t === "small") children = <><AnimIcon label={text(k[0])} /><span>{children}</span></>;
      if (href.startsWith("/")) return <Link key={i} {...props} to={href}>{children}</Link>;
      // Where the content shows the main phone number, show both numbers.
      if (href.startsWith("tel:")) {
        return site.phones.map((n) => (
          <a key={n} {...props} href={tel(n)}>
            {k.length === 1 ? n : <><AnimIcon label="phone" /><span><Render nodes={JSON.parse(JSON.stringify(k).replaceAll(site.phones[0], n))} /></span></>}
          </a>
        ));
      }
      return <a key={i} {...props} href={href}>{children}</a>;
    }
    if (t === "details") {
      const [summary, ...answer] = k;
      return <details key={i} {...props}><Render nodes={[summary]} /><div className="c-answer"><Render nodes={answer} path={path} /></div></details>;
    }
    // The strip of names scrolls sideways; a second copy makes the loop seamless.
    if (c === "marquee__track") {
      return <div key={i} {...props}>{children}<div aria-hidden="true" className="contents"><Render nodes={k} path={path} /></div></div>;
    }
    if (c === "work__img" && !k.some((x) => x.t === "img")) {
      return <div key={i} {...props}><Scene name="doc" />{k.filter((x) => x.t === "em").map((x, n) => <em key={n}>{x.k}</em>)}</div>;
    }
    // Contact, hiring and reputation forms: a picture under the short column beside the form.
    if (c === "contact") {
      const name = path.includes("hire") ? "hiring" : path.includes("brand") ? "review" : "helpdesk";
      const [side, ...rest] = k;
      return (
        <div key={i} {...props}>
          <div className="c-contact__side"><Render nodes={[side]} path={path} /><Filler name={name} /></div>
          <Render nodes={rest} path={path} />
        </div>
      );
    }
    // Blog posts: a picture under the key takeaways.
    if (c === "takeaways") return <aside key={i} {...props}>{children}<Filler name="reading" /></aside>;
    if (t === "table") return <div key={i} className="c-tablewrap"><table>{children}</table></div>;
    if (t === "time") return <time key={i} {...props} dateTime={p.datetime}>{children}</time>;
    if (c === "split") {
      const art = fillers.find(([re]) => re.test(text(node)))?.[1];
      return <div key={i} {...props}>{columns(k).map((col, n) => <div key={n}><Render nodes={col} path={path} />{n === 0 && art && <Filler name={art} />}</div>)}</div>;
    }
    return createElement(t, { key: i, ...props }, children);
  });
}
