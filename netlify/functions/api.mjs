/* The online version of server.js. Same rules and answers, but bookings are kept in Netlify Blobs.
   The owner password is the OWNER_PASSWORD environment variable in Netlify. It is never in the code. */
import crypto from "node:crypto";
import { getStore } from "@netlify/blobs";
import SHOP from "../../public/shop-settings.js";
import Slots from "../../public/js/slots.js";

const KEY = "bookings", STATUS = ["new", "confirmed", "received", "ready", "done", "cancelled"], WEEK = 7 * 864e5;
class Bad extends Error { constructor(m, s = 400) { super(m); this.status = s; } }
const store = () => getStore({ name: "car-decor", consistency: "strong" });
const sha = v => crypto.createHash("sha256").update(v).digest();
const same = (a, b) => crypto.timingSafeEqual(sha(a), sha(b));
const text = (v, n) => String(v == null ? "" : v).replace(/[\u0000-\u001f]+/g, " ").trim().slice(0, n);
const items = v => { const a = Array.isArray(v) ? v : String(v || "").split(","); return Slots.allItems(SHOP).map(x => x.id).filter(id => a.includes(id)); };
const send = (o, s = 200, h = {}) => new Response(JSON.stringify(o), { status: s, headers: { "Content-Type": "application/json", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", ...h } });

async function read() { const r = await store().getWithMetadata(KEY, { type: "json" }); return { db: r ? r.data : { bookings: [], blocked: [] }, etag: r && r.etag }; }
/* Saves only if nobody else saved in between. Otherwise reads again and repeats, so two customers can't take one slot. */
async function change(fn, check) {
  for (let i = 0; i < 8; i++) {
    const { db, etag } = await read(), out = fn(db);
    const r = await store().setJSON(KEY, db, etag ? { onlyIfMatch: etag } : { onlyIfNew: true });
    if (r.modified && (!check || check((await read()).db, out))) return out;
    await new Promise(ok => setTimeout(ok, 40 + Math.random() * 120 * (i + 1)));
  }
  throw new Bad("The shop is busy right now. Try again.", 503);
}
async function secret() {
  let v = await store().get("secret"); if (v) return v;
  await store().set("secret", crypto.randomBytes(32).toString("hex"), { onlyIfNew: true }); return store().get("secret");
}
async function limited(kind, ip, max, ms) {
  const k = "limit/" + kind + "/" + crypto.createHmac("sha256", await secret()).update(String(ip)).digest("hex").slice(0, 24), t = Date.now();
  const a = ((await store().get(k, { type: "json" })) || []).filter(x => t - x < ms); a.push(t); await store().setJSON(k, a.slice(-max - 1)); return a.length > max;
}
const password = () => (Netlify.env.get("OWNER_PASSWORD") || "").trim();
async function sign(until) { return crypto.createHmac("sha256", await secret()).update(until + "." + sha(password()).toString("hex")).digest("hex"); }
async function owner(req) {
  const m = /(?:^|; )owner=(\d{13})\.([a-f0-9]{64})/.exec(req.headers.get("cookie") || "");
  if (!m || !password() || +m[1] < Date.now() || !same(m[2], await sign(m[1]))) throw new Bad("Sign in first.", 401);
}
async function body(req) {
  if (!/^application\/json/.test(req.headers.get("content-type") || "")) throw new Bad("Send JSON.", 415);
  const s = await req.text(); if (s.length > 20000) throw new Bad("Too much data.", 413);
  try { const j = JSON.parse(s); if (j && typeof j === "object") return j; } catch {} throw new Bad("Could not read that request.");
}

async function api(req, context) {
  const url = new URL(req.url), p = url.pathname, M = req.method, ip = context.ip;
  if (p === "/api/health") return send({ ok: true });
  if (p === "/api/slots" && M === "GET") { const { db } = await read(); return send({ slots: Slots.list(SHOP, url.searchParams.get("date") || "", items(url.searchParams.get("items")), db.bookings, db.blocked) }); }
  if (p === "/api/bookings" && M === "POST") {
    const b = await body(req), it = items(b.items), phone = text(b.phone, 20).replace(/\D/g, "").slice(-10), name = text(b.name, 60), brand = text(b.brand, 40), model = text(b.model, 60);
    if (!it.length) throw new Bad("Choose at least one upgrade.");
    if (!brand || !model) throw new Bad("Tell us your car brand and model.");
    if (phone && !/^[6-9]\d{9}$/.test(phone)) throw new Bad("Enter a 10-digit mobile number.");
    if (await limited("book", ip, 20, 3600e3)) throw new Bad("Too many requests. Try again later.", 429);
    const date = b.date ? text(b.date, 10) : null, time = date ? text(b.time, 5) : null;
    const k = await change(db => {
      if (date && !Slots.list(SHOP, date, it, db.bookings, db.blocked).some(s => s.time === time && s.free)) throw new Bad("That time was just taken. Pick another one.", 409);
      let id = /^Q\d{5}$/.test(b.id) ? b.id : ""; while (!id || db.bookings.some(x => x.id === id)) id = "Q" + crypto.randomInt(10000, 99999);
      const n = { id, status: "new", created: new Date().toISOString(), name, phone, brand, model, year: text(b.year, 4), items: it, colour: SHOP.seatColours.some(c => c.id === b.colour) ? b.colour : null, note: text(b.note, 400), date, time, minutes: Slots.bookedMinutes(SHOP, it), quote: null };
      db.bookings.push(n); return n;
    }, (db, n) => db.bookings.some(x => x.id === n.id && x.created === n.created));
    return send(k, 201);
  }
  if (p === "/api/login" && M === "POST") {
    const b = await body(req);
    if (!password()) throw new Bad("The owner password is not set yet. Add OWNER_PASSWORD in Netlify, then deploy again.", 503);
    if (await limited("login", ip, 8, 600e3)) throw new Bad("Too many tries. Wait 10 minutes.", 429);
    if (!same(String(b.password || ""), password())) throw new Bad("That password is not right.", 401);
    const until = String(Date.now() + WEEK);
    return send({ ok: true }, 200, { "Set-Cookie": `owner=${until}.${await sign(until)}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=604800` });
  }
  if (p === "/api/logout" && M === "POST") return send({ ok: true }, 200, { "Set-Cookie": "owner=; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=0" });
  if (p.startsWith("/api/admin/")) {
    await owner(req);
    if (p === "/api/admin/bookings" && M === "GET") return send((await read()).db);
    if (p === "/api/admin/block" && M === "POST") {
      const b = await body(req), d = String(b.date); if (!Slots.validDate(d)) throw new Bad("Choose a date.");
      await change(db => { db.blocked = db.blocked.filter(x => x !== d); if (b.on) db.blocked.push(d); }); return send({ ok: true });
    }
    const m = /^\/api\/admin\/bookings\/(Q\d+)$/.exec(p);
    if (m && M === "PATCH") {
      const b = await body(req);
      return send(await change(db => {
        const k = db.bookings.find(x => x.id === m[1]); if (!k) throw new Bad("Booking not found.", 404);
        if (b.status !== undefined) {
          if (!STATUS.includes(b.status)) throw new Bad("Unknown status.");
          if (k.status === "cancelled" && b.status !== "cancelled" && k.date && !Slots.list(SHOP, k.date, k.items, db.bookings, db.blocked).some(s => s.time === k.time && s.free)) throw new Bad("That slot is no longer free.", 409);
          k.status = b.status;
        }
        if (b.quote !== undefined) { const q = Number(b.quote); if (!(q > 0 && q < 1e7)) throw new Bad("Enter the quote amount."); k.quote = Math.round(q); }
        return k;
      }));
    }
  }
  throw new Bad("Not found.", 404);
}
export default async (req, context) => {
  try { return await api(req, context); }
  catch (e) { if (!e.status) console.error(e); return send({ error: e.status ? e.message : "Something went wrong. Try again." }, e.status || 500); }
};
export const config = { path: "/api/*" };
