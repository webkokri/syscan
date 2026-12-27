/** Every block of the visual editor. The same definitions draw the published page. */
import { Link } from "react-router-dom";
import DOMPurify from "dompurify";
import Render from "../components/Render";
import Hero, { heroDefaults } from "../components/blocks/Hero";
import Screens from "../components/blocks/Screens";
import Impact from "../components/blocks/Impact";
import Ticker from "../components/blocks/Ticker";
import Form from "../components/blocks/Form";
import HomeStory, { homeStoryDefaults } from "../components/blocks/HomeStory";
import AppStory, { appStoryDefaults } from "../components/blocks/AppStory";
import Scene from "../components/art/Scene";
import { cms } from "../lib/site";
import { colorField, mediaField, sectionField } from "./fields";

const text = { type: "text" };
const area = { type: "textarea" };
const choose = (label, pairs, type = "select") => ({ type, label, options: pairs.map(([value, l]) => ({ value, label: l })) });
const align = choose("Alignment", [["left", "Left"], ["center", "Center"], ["right", "Right"]], "radio");
const justify = { left: "flex-start", center: "center", right: "flex-end" };

/** Spacing, colour and visibility options shared by the blocks you add yourself. */
const styleFields = {
  space: choose("Space above and below", [["none", "None"], ["s", "Small"], ["m", "Medium"], ["l", "Large"]]),
  width: choose("Width", [["wide", "Page width"], ["narrow", "Narrow"], ["full", "Full screen"]]),
  background: colorField("Background colour"),
  color: colorField("Text colour"),
  anchor: { ...text, label: "Anchor name (for #links)" },
  hide: choose("Hide on", [["", "Nothing"], ["cms-hide-mobile", "Phones"], ["cms-hide-desktop", "Computers"]]),
};
const styleDefaults = { space: "m", width: "wide", background: "", color: "", anchor: "", hide: "" };

const Box = ({ space, width, background, color, anchor, hide, children }) => (
  <div id={anchor || undefined} className={`cms-box cms-space-${space} ${hide}`} style={{ background: background || undefined, color: color || undefined }}>
    <div className={`cms-w-${width}`}>{children}</div>
  </div>
);
/** A block with the shared style options. `inner` blocks sit inside columns, so they default to no padding. */
const styled = ({ label, fields, defaults, render, inner }) => ({
  label,
  fields: { ...fields, ...styleFields },
  defaultProps: { ...styleDefaults, ...(inner ? { space: "s", width: "full" } : {}), ...defaults },
  render: (props) => <Box {...props}>{render(props)}</Box>,
});

/** Internal addresses stay inside the app; anything with its own scheme is checked before use. */
const Anchor = ({ href = "", className, children }) => {
  if (href.startsWith("/")) return <Link to={href} className={className}>{children}</Link>;
  return <a href={/^(https?:|mailto:|tel:|#)/.test(href) ? href : "#"} className={className}>{children}</a>;
};

const heroArt = ["code", "shield", "growth", "reputation", "screens", "devices", "cloud", "data", "ai", "support", "team", "teamwork", "social", "delivery", "helpdesk", "hiring", "review", "reading", "phone", "design", "compass", "mail", "doc"];
const artField = choose("Picture", heroArt.map((a) => [a, a]));
const storyFields = {
  eyebrow: text,
  heading: text,
  steps: { type: "array", min: 6, max: 6, getItemSummary: (s) => s.tag, arrayFields: { tag: text, title: text, body: area } },
};
const story = (label, Story, defaults) => ({ label, fields: storyFields, defaultProps: defaults, render: ({ puck, id, ...props }) => <Story {...props} preview={puck.isEditing} /> });

export const config = {
  categories: {
    layout: { title: "Layout", components: ["Columns", "Spacer", "Divider"] },
    basic: { title: "Basic", components: ["Heading", "Text", "Button", "Image", "Video", "Illustration", "Cards", "FAQ", "Html"] },
    marketing: { title: "Ready-made", components: ["Banner", "Hero", "HomeStory", "AppStory", "Screens", "Impact", "Ticker", "ContactForm", "PostList"] },
    page: { title: "Page sections", components: ["Section"] },
  },
  root: {
    fields: { title: { ...text, label: "Browser title" }, desc: { ...area, label: "Search description" } },
    // The page styles hang off this class, in the editor as on the website.
    render: ({ children }) => <div className="page">{children}</div>,
  },
  components: {
    Section: {
      label: "Page section",
      fields: { node: sectionField },
      defaultProps: { node: { t: "section", c: "section", k: [{ t: "h2", k: ["New section"] }, { t: "p", k: ["Write something here."] }] } },
      render: ({ node, puck }) => <Render nodes={[node]} path={puck.metadata.path} />,
    },
    Columns: styled({
      label: "Columns",
      fields: { count: choose("Columns", [["2", "2"], ["3", "3"], ["4", "4"]], "radio"), col1: { type: "slot" }, col2: { type: "slot" }, col3: { type: "slot" }, col4: { type: "slot" } },
      defaults: { count: "2", col1: [], col2: [], col3: [], col4: [] },
      render: ({ count, col1: A, col2: B, col3: C, col4: D }) => (
        <div className="cms-columns" style={{ "--cols": count }}>{[A, B, C, D].slice(0, Number(count)).map((Col, i) => <div key={i}><Col /></div>)}</div>
      ),
    }),
    Spacer: { fields: { height: { type: "number", label: "Height in pixels", min: 4, max: 400 } }, defaultProps: { height: 48 }, render: ({ height }) => <div style={{ height }} /> },
    Divider: styled({ label: "Divider", fields: {}, render: () => <hr className="cms-hr" /> }),
    Heading: styled({
      label: "Heading", inner: true,
      fields: { text: area, level: choose("Size", [["h1", "Extra large"], ["h2", "Large"], ["h3", "Medium"]]), align },
      defaults: { text: "A clear heading", level: "h2", align: "left" },
      render: ({ text: words, level: Tag, align: a }) => <Tag style={{ textAlign: a }}>{words}</Tag>,
    }),
    Text: styled({
      label: "Text", inner: true,
      fields: { text: area, align },
      defaults: { text: "Write your text here. Leave an empty line to start a new paragraph.", align: "left" },
      render: ({ text: words, align: a }) => <div style={{ textAlign: a }}>{words.split(/\n\s*\n/).map((p, i) => <p key={i} className="cms-p">{p}</p>)}</div>,
    }),
    Button: styled({
      label: "Button", inner: true,
      fields: { label: text, href: { ...text, label: "Link" }, kind: choose("Style", [["btn-red", "Solid"], ["btn-ghost", "Outline"]], "radio"), align },
      defaults: { label: "Get in touch", href: "/contact-us", kind: "btn-red", align: "left" },
      render: ({ label, href, kind, align: a }) => <div className="cms-row" style={{ justifyContent: justify[a] }}><Anchor href={href} className={`btn ${kind}`}>{label}</Anchor></div>,
    }),
    Image: styled({
      label: "Image", inner: true,
      fields: { src: mediaField("Image"), alt: { ...text, label: "Description (for screen readers)" }, size: { type: "number", label: "Width %", min: 10, max: 100 }, radius: { type: "number", label: "Corner rounding", min: 0, max: 60 }, href: { ...text, label: "Link (optional)" }, align },
      defaults: { src: "", alt: "", size: 100, radius: 16, href: "", align: "center" },
      render: ({ src, alt, size, radius, href, align: a }) => {
        const img = src ? <img src={src} alt={alt} loading="lazy" style={{ width: "100%", borderRadius: radius }} /> : <div className="cms-empty">Choose an image in the panel</div>;
        return <div className="cms-row" style={{ justifyContent: justify[a] }}><div style={{ width: `${size}%` }}>{href ? <Anchor href={href}>{img}</Anchor> : img}</div></div>;
      },
    }),
    Video: styled({
      label: "Video", inner: true,
      fields: { url: { ...text, label: "YouTube or Vimeo link" }, file: mediaField("Or an uploaded MP4") },
      defaults: { url: "", file: "" },
      render: ({ url, file }) => {
        const yt = /(?:youtu\.be\/|v=|embed\/)([\w-]{11})/.exec(url)?.[1];
        const vimeo = /vimeo\.com\/(\d+)/.exec(url)?.[1];
        const src = yt ? `https://www.youtube-nocookie.com/embed/${yt}` : vimeo ? `https://player.vimeo.com/video/${vimeo}` : null;
        if (src) return <iframe className="cms-video" src={src} title="Video" allowFullScreen loading="lazy" />;
        return file ? <video className="cms-video" src={file} controls /> : <div className="cms-empty">Add a video link or file</div>;
      },
    }),
    Illustration: styled({ label: "Animated illustration", inner: true, fields: { name: artField }, defaults: { name: "teamwork" }, render: ({ name }) => <Scene name={name} className="scene--fill" /> }),
    Cards: styled({
      label: "Cards",
      fields: { items: { type: "array", getItemSummary: (c) => c.title, arrayFields: { art: artField, title: text, body: area, href: { ...text, label: "Link" } }, defaultItemProps: { art: "doc", title: "Card title", body: "A short description.", href: "" } } },
      defaults: { items: [{ art: "code", title: "First card", body: "A short description.", href: "" }, { art: "cloud", title: "Second card", body: "A short description.", href: "" }, { art: "shield", title: "Third card", body: "A short description.", href: "" }] },
      render: ({ items }) => (
        <div className="c-grid c-grid--3">
          {items.map((c, i) => <div key={i} className="c-card"><Scene name={c.art} className="scene--card" /><h3>{c.title}</h3><p>{c.body}</p>{c.href && <Anchor href={c.href} className="c-card__more">Learn more</Anchor>}</div>)}
        </div>
      ),
    }),
    FAQ: styled({
      label: "Questions & answers",
      fields: { items: { type: "array", getItemSummary: (c) => c.q, arrayFields: { q: { ...text, label: "Question" }, a: { ...area, label: "Answer" } }, defaultItemProps: { q: "A question?", a: "The answer." } } },
      defaults: { items: [{ q: "A question people ask?", a: "Your answer." }] },
      render: ({ items }) => <div className="c-faq">{items.map((f, i) => <details key={i}><summary>{f.q}</summary><div className="c-answer"><p>{f.a}</p></div></details>)}</div>,
    }),
    Html: styled({
      label: "Custom HTML", inner: true,
      fields: { html: { ...area, label: "HTML" } },
      defaults: { html: "<p>Your HTML here</p>" },
      render: ({ html }) => <div dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(html) }} />,
    }),
    Banner: styled({
      label: "Call to action",
      fields: { heading: text, body: area, label: { ...text, label: "Button text" }, href: { ...text, label: "Button link" } },
      defaults: { heading: "Ready to talk?", body: "Tell us what you're trying to do.", label: "Get a free consultation", href: "/contact-us", width: "full", space: "none" },
      render: ({ heading, body, label, href }) => <section className="c-band"><h2>{heading}</h2><p>{body}</p><div className="c-band__actions"><Anchor href={href} className="btn btn-red">{label}</Anchor></div></section>,
    }),
    Hero: {
      label: "Home hero",
      fields: { pill: text, heading: area, words: { ...text, label: "Changing words (comma separated)" }, slides: { type: "array", min: 1, getItemSummary: (s) => s.label, arrayFields: { label: text, eyebrow: text, lead: area, art: artField }, defaultItemProps: heroDefaults.slides[0] } },
      defaultProps: heroDefaults,
      render: ({ puck, id, ...props }) => <Hero {...props} />,
    },
    HomeStory: story("Scroll story: business growth", HomeStory, homeStoryDefaults),
    AppStory: story("Scroll story: app design", AppStory, appStoryDefaults),
    Screens: { label: "TV & car screens", fields: {}, render: () => <Screens /> },
    Impact: { label: "Before / after", fields: {}, render: ({ puck }) => <Impact path={puck.metadata.path} /> },
    Ticker: { label: "Scrolling names", fields: {}, render: () => <Ticker /> },
    ContactForm: styled({
      label: "Contact form",
      fields: { submit: { ...text, label: "Button text" } },
      defaults: { submit: "Send", width: "narrow" },
      render: ({ submit, puck }) => (
        <div className="c-formcard">
          <Form path={puck.metadata.path} submit={submit} fields={[{ kind: "text", label: "Your name", required: true }, { kind: "email", label: "Email", required: true }, { kind: "tel", label: "Phone" }, { kind: "textarea", label: "Message", required: true }]} />
        </div>
      ),
    }),
    PostList: styled({
      label: "New blog posts",
      fields: {},
      render: () => {
        const posts = cms.pages.filter((p) => p.published && !p.hidden && p.path.startsWith("/blog/"));
        if (!posts.length) return <div className="cms-empty">Published pages under /blog/ are listed here.</div>;
        return <div className="c-grid c-grid--3">{posts.map((p) => <div key={p.path} className="c-card"><h3>{p.title?.split("|")[0] || p.path}</h3><p>{p.desc}</p><Link to={p.path} className="c-card__more">Read more</Link></div>)}</div>;
      },
    }),
  },
};
