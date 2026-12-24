/* Aavaran car studio server. Needs Node.js 18 or newer and nothing else: run "node server.js". */
const http = require("http"), fs = require("fs"), path = require("path"), crypto = require("crypto");
const SHOP = require("./public/shop-settings.js"), Slots = require("./public/js/slots.js");
const PORT = process.env.PORT || 3000, PUBLIC = path.join(__dirname, "public"), DATA = process.env.DATA_DIR || path.join(__dirname, "data");
fs.mkdirSync(DATA, { recursive: true });
const DB = path.join(DATA, "bookings.json"), PASS = path.join(DATA, "owner-password.txt");
let db = { bookings: [], blocked: [] };
if (fs.existsSync(DB)) db = JSON.parse(fs.readFileSync(DB, "utf8"));   // a damaged file stops the server instead of being overwritten
function save() { const t = DB + ".tmp"; fs.writeFileSync(t, JSON.stringify(db, null, 2)); fs.renameSync(t, DB); }
let password = process.env.OWNER_PASSWORD || (fs.existsSync(PASS) ? fs.readFileSync(PASS, "utf8").trim() : "");
if (!password) { password = crypto.randomBytes(5).toString("hex"); fs.writeFileSync(PASS, password + "\n"); }

const sessions = new Map(), hits = new Map();
function limited(key, max, ms) {
  const t = Date.now(), a = (hits.get(key) || []).filter(x => t - x < ms); a.push(t); hits.set(key, a);
  if (hits.size > 5000) for (const k of hits.keys()) { hits.delete(k); if (hits.size < 2500) break; }
  return a.length > max;
}
const same = (a, b) => crypto.timingSafeEqual(crypto.createHash("sha256").update(a).digest(), crypto.createHash("sha256").update(b).digest());
const text = (v, n) => String(v == null ? "" : v).replace(/[\u0000-\u001f]+/g, " ").trim().slice(0, n);
class Bad extends Error { constructor(m, s = 400) { super(m); this.status = s; } }
function owner(req) {
  const m = /(?:^|; )owner=([a-f0-9]{48})/.exec(req.headers.cookie || ""), until = m && sessions.get(m[1]);
  if (!until || until < Date.now()) throw new Bad("Sign in first.", 401);
  return m[1];
}
function body(req) {
  if (!/^application\/json/.test(req.headers["content-type"] || "")) throw new Bad("Send JSON.", 415);
  return new Promise((ok, no) => {
    let s = ""; req.on("data", c => { s += c; if (s.length > 20000) { no(new Bad("Too much data.", 413)); req.destroy(); } });
    req.on("end", () => { try { const j = JSON.parse(s); if (!j || typeof j !== "object") throw 0; ok(j); } catch { no(new Bad("Could not read that request.")); } }); req.on("error", no);
  });
}
const STATUS = ["new", "confirmed", "received", "ready", "done", "cancelled"];
function cleanItems(v) { const a = Array.isArray(v) ? v : String(v || "").split(","); return Slots.allItems(SHOP).map(x => x.id).filter(id => a.includes(id)); }

async function api(req, res, url) {
  const ip = (process.env.BEHIND_PROXY && String(req.headers["x-forwarded-for"] || "").split(",").pop().trim()) || req.socket.remoteAddress, p = url.pathname, M = req.method;
  const send = (o, s = 200, h = {}) => { res.writeHead(s, { "Content-Type": "application/json", "Cache-Control": "no-store", ...h }); res.end(JSON.stringify(o)); };
  if (p === "/api/health") return send({ ok: true });
  if (p === "/api/slots" && M === "GET") return send({ slots: Slots.list(SHOP, url.searchParams.get("date") || "", cleanItems(url.searchParams.get("items")), db.bookings, db.blocked) });
  if (p === "/api/bookings" && M === "POST") {
    if (limited("book" + ip, 20, 3600e3)) throw new Bad("Too many requests. Try again later.", 429);
    const b = await body(req), items = cleanItems(b.items), phone = text(b.phone, 20).replace(/\D/g, "").slice(-10);
    const name = text(b.name, 60), brand = text(b.brand, 40), model = text(b.model, 60);
    if (!items.length) throw new Bad("Choose at least one upgrade.");
    if (!brand || !model) throw new Bad("Tell us your car brand and model.");
    if (phone && !/^[6-9]\d{9}$/.test(phone)) throw new Bad("Enter a 10-digit mobile number.");
    const date = b.date ? text(b.date, 10) : null, time = date ? text(b.time, 5) : null;
    if (date && !Slots.list(SHOP, date, items, db.bookings, db.blocked).some(s => s.time === time && s.free)) throw new Bad("That time was just taken. Pick another one.", 409);
    let id = /^Q\d{5}$/.test(b.id) ? b.id : ""; while (!id || db.bookings.some(x => x.id === id)) id = "Q" + crypto.randomInt(10000, 99999);
    const k = { id, status: "new", created: new Date().toISOString(), name, phone, brand, model, year: text(b.year, 4), items, colour: SHOP.seatColours.some(c => c.id === b.colour) ? b.colour : null, note: text(b.note, 400), date, time, minutes: Slots.bookedMinutes(SHOP, items), quote: null };
    db.bookings.push(k); save(); console.log("New request " + id); return send(k, 201);
  }
  if (p === "/api/login" && M === "POST") {
    if (limited("login" + ip, 8, 600e3)) throw new Bad("Too many tries. Wait 10 minutes.", 429);
    const b = await body(req); if (!same(String(b.password || ""), password)) throw new Bad("That password is not right.", 401);
    const t = crypto.randomBytes(24).toString("hex"); sessions.set(t, Date.now() + 7 * 864e5);
    return send({ ok: true }, 200, { "Set-Cookie": `owner=${t}; HttpOnly; SameSite=Strict; Path=/; Max-Age=604800${process.env.HTTPS ? "; Secure" : ""}` });
  }
  if (p === "/api/logout" && M === "POST") { sessions.delete(owner(req)); return send({ ok: true }, 200, { "Set-Cookie": "owner=; HttpOnly; Path=/; Max-Age=0" }); }
  if (p.startsWith("/api/admin/")) {
    owner(req);
    if (p === "/api/admin/bookings" && M === "GET") return send(db);
    if (p === "/api/admin/block" && M === "POST") {
      const b = await body(req); if (!Slots.validDate(String(b.date))) throw new Bad("Choose a date.");
      db.blocked = db.blocked.filter(d => d !== b.date); if (b.on) db.blocked.push(b.date); save(); return send({ ok: true });
    }
    const m = /^\/api\/admin\/bookings\/(Q\d+)$/.exec(p);
    if (m && M === "PATCH") {
      const k = db.bookings.find(x => x.id === m[1]), b = await body(req); if (!k) throw new Bad("Booking not found.", 404);
      if (b.status !== undefined) {
        if (!STATUS.includes(b.status)) throw new Bad("Unknown status.");
        if (k.status === "cancelled" && b.status !== "cancelled" && k.date && !Slots.list(SHOP, k.date, k.items, db.bookings, db.blocked).some(s => s.time === k.time && s.free)) throw new Bad("That slot is no longer free.", 409);
        k.status = b.status;
      }
      if (b.quote !== undefined) { const q = Number(b.quote); if (!(q > 0 && q < 1e7)) throw new Bad("Enter the quote amount."); k.quote = Math.round(q); }
      save(); return send(k);
    }
  }
  throw new Bad("Not found.", 404);
}
const TYPE = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".jpg": "image/jpeg", ".webp": "image/webp", ".png": "image/png", ".svg": "image/svg+xml", ".woff2": "font/woff2" };
http.createServer(async (req, res) => {
  res.setHeader("X-Content-Type-Options", "nosniff"); res.setHeader("X-Frame-Options", "SAMEORIGIN"); res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  try {
    const url = new URL(req.url, "http://x");
    if (url.pathname.startsWith("/api/")) return await api(req, res, url);
    let f = decodeURIComponent(url.pathname); if (f === "/") f = "/index.html"; if (f === "/owner") f = "/owner.html";
    const full = path.normalize(path.join(PUBLIC, f));
    if (!full.startsWith(PUBLIC + path.sep) || !fs.existsSync(full) || !fs.statSync(full).isFile()) { res.writeHead(404, { "Content-Type": "text/plain" }); return res.end("Page not found"); }
    const ext = path.extname(full); res.writeHead(200, { "Content-Type": TYPE[ext] || "application/octet-stream", "Cache-Control": /jpg|webp|woff2/.test(ext) ? "public, max-age=604800" : "no-cache" });
    fs.createReadStream(full).pipe(res);
  } catch (e) {
    if (!e.status) console.error(e);
    if (!res.headersSent) res.writeHead(e.status || (e instanceof URIError ? 400 : 500), { "Content-Type": "application/json" });
    res.end(JSON.stringify({ error: e.status ? e.message : "Something went wrong. Try again." }));
  }
}).listen(PORT, () => {
  console.log(`\n  ${SHOP.name} is running\n\n  Website:       http://localhost:${PORT}\n  Owner screen:  http://localhost:${PORT}/owner\n  Password:      ${process.env.OWNER_PASSWORD ? "set by OWNER_PASSWORD" : "saved in data/owner-password.txt"}\n\n  Keep this window open. Press Ctrl+C to stop.\n`);
});
