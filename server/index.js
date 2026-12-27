/** SysCan Studio CMS: admin login, pages, media, enquiries and site settings. Also serves the built site. */
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { promisify } from "node:util";
import express from "express";
import { DATA_DIR, one, query } from "./db.js";

const scrypt = promisify(crypto.scrypt);
const UPLOADS = path.join(DATA_DIR, "uploads");
fs.mkdirSync(UPLOADS, { recursive: true });

const id = () => crypto.randomBytes(12).toString("hex");
const sha = (s) => crypto.createHash("sha256").update(s).digest("hex");
const parse = (s) => (s ? JSON.parse(s) : null);

async function hash(password) {
  const salt = crypto.randomBytes(16);
  return `${salt.toString("hex")}:${(await scrypt(password, salt, 64)).toString("hex")}`;
}
async function matches(password, stored) {
  const [salt, key] = stored.split(":");
  return crypto.timingSafeEqual(Buffer.from(key, "hex"), await scrypt(password, Buffer.from(salt, "hex"), 64));
}

/** On first start, creates the only admin account. */
async function firstAdmin() {
  if (await one("SELECT email FROM users LIMIT 1")) return;
  const email = (process.env.ADMIN_EMAIL ?? "admin@syscan.ca").toLowerCase();
  const password = process.env.ADMIN_PASSWORD ?? crypto.randomBytes(12).toString("base64url");
  await query("INSERT INTO users (email, pass) VALUES (?, ?)", [email, await hash(password)]);
  if (!process.env.ADMIN_PASSWORD) {
    const file = path.join(DATA_DIR, "admin-login.txt");
    fs.writeFileSync(file, `Studio CMS login\nEmail: ${email}\nPassword: ${password}\n\nChange it under Account, then delete this file.\n`, { mode: 0o600 });
    console.log(`Admin account created. Login details are in ${file}`);
  }
}

const app = express();
app.disable("x-powered-by");
app.set("trust proxy", "loopback");
app.use((_req, res, next) => {
  res.set({ "X-Content-Type-Options": "nosniff", "X-Frame-Options": "SAMEORIGIN", "Referrer-Policy": "strict-origin-when-cross-origin" });
  next();
});

/** Allows `max` requests per address in each window. */
function limit(max, minutes) {
  const hits = new Map();
  setInterval(() => hits.clear(), minutes * 60_000).unref();
  return (req, res, next) => {
    // Behind a host's proxy the visitor's address is the last one it added to X-Forwarded-For.
    const who = req.get("x-forwarded-for")?.split(",").pop().trim() || req.socket.remoteAddress || "all";
    const n = (hits.get(who) ?? 0) + 1;
    hits.set(who, n);
    if (n > max) return res.status(429).json({ message: "Too many attempts. Please wait a few minutes." });
    next();
  };
}

const api = express.Router();
const json = express.json({ limit: "4mb" });
const route = (fn) => (req, res, next) => fn(req, res).catch(next);
// Browsers will not send a custom header across sites without permission, which blocks forged requests.
api.use((req, res, next) => (req.method === "GET" || req.get("x-studio") ? next() : res.status(403).json({ message: "forbidden" })));

const cookie = (req) => /(?:^|;\s*)studio=([a-f0-9]{64})/.exec(req.headers.cookie ?? "")?.[1];
const session = async (req) => {
  const token = cookie(req);
  return token ? one("SELECT email FROM sessions WHERE token = ? AND expires > ?", [sha(token), Date.now()]) : undefined;
};

/* Public */
api.get("/site", route(async (_req, res) => {
  const settings = parse((await one("SELECT data FROM settings WHERE id = 1"))?.data) ?? {};
  const rows = await query("SELECT path, published, hidden FROM pages");
  const pages = rows.filter((r) => r.published || r.hidden).map((r) => {
    const data = parse(r.published);
    return { path: r.path, hidden: !!r.hidden, published: !!data, title: data?.root?.props?.title, desc: data?.root?.props?.desc };
  });
  res.json({ settings, pages });
}));
api.get("/page", route(async (req, res) => {
  const row = await one("SELECT published, hidden FROM pages WHERE path = ?", [String(req.query.path)]);
  if (!row?.published || row.hidden) return res.status(404).json({ message: "not found" });
  res.json(parse(row.published));
}));
api.post("/leads", limit(8, 10), express.json({ limit: "32kb" }), route(async (req, res) => {
  const { form, data } = req.body ?? {};
  if (!Array.isArray(data) || !data.length || data.length > 60) return res.status(400).json({ message: "Nothing to send." });
  const clean = data.map(([label, value]) => [String(label).slice(0, 200), String(value).slice(0, 4000)]);
  await query("INSERT INTO leads (id, form, data, created) VALUES (?, ?, ?, ?)", [id(), String(form).slice(0, 100), JSON.stringify(clean), Date.now()]);
  res.json({ ok: true });
}));

/* Sign in */
api.post("/login", limit(10, 15), json, route(async (req, res) => {
  const user = await one("SELECT email, pass FROM users WHERE email = ?", [String(req.body?.email ?? "").trim().toLowerCase()]);
  if (!user || !(await matches(String(req.body?.password ?? ""), user.pass))) return res.status(401).json({ message: "Wrong email or password." });
  const token = crypto.randomBytes(32).toString("hex");
  await query("DELETE FROM sessions WHERE expires < ?", [Date.now()]);
  await query("INSERT INTO sessions (token, email, expires) VALUES (?, ?, ?)", [sha(token), user.email, Date.now() + 7 * 864e5]);
  res.cookie("studio", token, { httpOnly: true, sameSite: "strict", secure: req.secure || req.get("x-forwarded-proto") === "https" || process.env.SECURE_COOKIES === "1", maxAge: 7 * 864e5 });
  res.json({ email: user.email });
}));
api.get("/me", route(async (req, res) => res.json((await session(req)) ?? { email: null })));

/* Everything below needs a signed-in admin. */
const admin = express.Router();
api.use("/admin", (req, res, next) => {
  session(req).then((user) => {
    if (!user) return res.status(401).json({ message: "Please sign in." });
    req.user = user;
    next();
  }, next);
}, admin);

admin.post("/logout", route(async (req, res) => {
  await query("DELETE FROM sessions WHERE token = ?", [sha(cookie(req))]);
  res.clearCookie("studio").json({ ok: true });
}));
admin.post("/password", json, route(async (req, res) => {
  const { current, next } = req.body ?? {};
  const user = await one("SELECT pass FROM users WHERE email = ?", [req.user.email]);
  if (!(await matches(String(current ?? ""), user.pass))) return res.status(400).json({ message: "Current password is wrong." });
  if (String(next ?? "").length < 10) return res.status(400).json({ message: "Use at least 10 characters." });
  await query("UPDATE users SET pass = ? WHERE email = ?", [await hash(String(next)), req.user.email]);
  await query("DELETE FROM sessions WHERE email = ? AND token <> ?", [req.user.email, sha(cookie(req))]);
  res.json({ ok: true });
}));

admin.get("/pages", route(async (_req, res) => {
  const rows = await query("SELECT path, draft, published, hidden, updated FROM pages");
  res.json(rows.map((r) => ({ path: r.path, title: parse(r.draft ?? r.published)?.root?.props?.title, published: !!r.published, changed: !!r.draft && r.draft !== r.published, hidden: !!r.hidden, updated: Number(r.updated) })));
}));
admin.get("/page", route(async (req, res) => {
  const row = await one("SELECT draft, published FROM pages WHERE path = ?", [String(req.query.path)]);
  const revisions = await query("SELECT id, created FROM revisions WHERE path = ? ORDER BY created DESC", [String(req.query.path)]);
  res.json({ data: parse(row?.draft ?? row?.published), revisions: revisions.map((r) => ({ id: r.id, created: Number(r.created) })) });
}));
const PATH = /^\/$|^(\/[a-z0-9-]+)+$/;
async function ensurePage(p) {
  if (!(await one("SELECT path FROM pages WHERE path = ?", [p]))) await query("INSERT INTO pages (path, updated) VALUES (?, ?)", [p, Date.now()]);
}
admin.put("/page", json, route(async (req, res) => {
  const { path: p, data, publish } = req.body ?? {};
  if (!PATH.test(p) || p.length > 190 || p.startsWith("/admin") || p.startsWith("/api")) return res.status(400).json({ message: "Use an address like /my-page (lower case, numbers and dashes)." });
  if (!Array.isArray(data?.content)) return res.status(400).json({ message: "Nothing to save." });
  const text = JSON.stringify(data);
  await ensurePage(p);
  if (!publish) await query("UPDATE pages SET draft = ?, updated = ? WHERE path = ?", [text, Date.now(), p]);
  else {
    await query("UPDATE pages SET draft = ?, published = ?, updated = ? WHERE path = ?", [text, text, Date.now(), p]);
    await query("INSERT INTO revisions (id, path, data, created) VALUES (?, ?, ?, ?)", [id(), p, text, Date.now()]);
    const old = await query("SELECT id FROM revisions WHERE path = ? ORDER BY created DESC", [p]);
    for (const r of old.slice(20)) await query("DELETE FROM revisions WHERE id = ?", [r.id]);
  }
  res.json({ ok: true });
}));
admin.post("/page/hidden", json, route(async (req, res) => {
  const { path: p, hidden } = req.body ?? {};
  if (!PATH.test(p) || p === "/") return res.status(400).json({ message: "That page cannot be hidden." });
  await ensurePage(p);
  await query("UPDATE pages SET hidden = ?, updated = ? WHERE path = ?", [hidden ? 1 : 0, Date.now(), p]);
  res.json({ ok: true });
}));
/** Throws away CMS changes: a built-in page returns to its original, a new page is deleted. */
admin.delete("/page", route(async (req, res) => {
  await query("DELETE FROM pages WHERE path = ?", [String(req.query.path)]);
  res.json({ ok: true });
}));
admin.post("/revision", json, route(async (req, res) => {
  const rev = await one("SELECT path, data FROM revisions WHERE id = ?", [String(req.body?.id)]);
  if (!rev) return res.status(404).json({ message: "not found" });
  await query("UPDATE pages SET draft = ?, updated = ? WHERE path = ?", [rev.data, Date.now(), rev.path]);
  res.json({ ok: true });
}));

admin.put("/settings", json, route(async (req, res) => {
  const text = JSON.stringify(req.body ?? {});
  if (await one("SELECT id FROM settings WHERE id = 1")) await query("UPDATE settings SET data = ? WHERE id = 1", [text]);
  else await query("INSERT INTO settings (id, data) VALUES (1, ?)", [text]);
  res.json({ ok: true });
}));

// SVG is left out on purpose: it can carry scripts.
const TYPES = { ".png": "89504e47", ".jpg": "ffd8ff", ".jpeg": "ffd8ff", ".gif": "47494638", ".webp": "52494646", ".pdf": "25504446", ".mp4": null };
admin.get("/media", route(async (_req, res) => res.json(await query("SELECT id, name, url, size FROM media ORDER BY created DESC"))));
// PUT, because some hosting CDNs refuse a POST whose address ends like an image file.
admin.put("/media", express.raw({ type: "application/octet-stream", limit: "25mb" }), route(async (req, res) => {
  const name = path.basename(String(req.query.name ?? "")).slice(-150);
  const ext = path.extname(name).toLowerCase();
  const magic = TYPES[ext];
  const ok = ext in TYPES && Buffer.isBuffer(req.body) && (magic ? req.body.subarray(0, magic.length / 2).toString("hex") === magic : req.body.subarray(4, 8).toString() === "ftyp");
  if (!ok) return res.status(400).json({ message: "Upload a PNG, JPG, GIF, WebP, PDF or MP4 file (25 MB at most)." });
  const file = id() + ext;
  fs.writeFileSync(path.join(UPLOADS, file), req.body);
  const row = { id: id(), name, url: `/uploads/${file}`, size: req.body.length };
  await query("INSERT INTO media (id, name, url, size, created) VALUES (?, ?, ?, ?, ?)", [row.id, row.name, row.url, row.size, Date.now()]);
  res.json(row);
}));
admin.delete("/media/:id", route(async (req, res) => {
  const row = await one("SELECT url FROM media WHERE id = ?", [req.params.id]);
  if (row) fs.rmSync(path.join(UPLOADS, path.basename(row.url)), { force: true });
  await query("DELETE FROM media WHERE id = ?", [req.params.id]);
  res.json({ ok: true });
}));

admin.get("/leads", route(async (_req, res) => {
  const rows = await query("SELECT id, form, data, created FROM leads ORDER BY created DESC LIMIT 500");
  res.json(rows.map((r) => ({ ...r, data: parse(r.data), created: Number(r.created) })));
}));
admin.delete("/leads/:id", route(async (req, res) => {
  await query("DELETE FROM leads WHERE id = ?", [req.params.id]);
  res.json({ ok: true });
}));

app.use("/api", api, (_req, res) => res.status(404).json({ message: "not found" }));
app.use("/uploads", express.static(UPLOADS, { fallthrough: false, maxAge: "30d" }));

const dist = path.join(import.meta.dirname, "..", "dist");
if (fs.existsSync(dist)) {
  app.use(express.static(dist));
  app.use((req, res, next) => (req.method === "GET" ? res.sendFile(path.join(dist, "index.html")) : next()));
}
app.use((e, _req, res, _next) => {
  const status = e.status ?? 500;
  if (status >= 500) console.error(e);
  res.status(status).json({ message: status >= 500 ? "Something went wrong on the server." : "That request could not be read." });
});

await firstAdmin();
const port = Number(process.env.PORT ?? 4100);
app.listen(port, process.env.HOST ?? "127.0.0.1", () => console.log(`Studio CMS server on http://localhost:${port}`));
