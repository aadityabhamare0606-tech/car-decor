/* Talks to the server. If there is no server (page opened by double-click, or
   hosted as plain files) it runs in demo mode and saves in this browser only. */
(function () {
  var KEY = "carstudio-demo", demo = location.protocol === "file:", memory = null;
  function read() { if (memory) return memory; try { memory = JSON.parse(localStorage.getItem(KEY)); } catch (e) {} return (memory = memory || { bookings: [], blocked: [] }); }
  function write(d) { memory = d; try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {} }
  async function call(path, opt) {
    var r, body;
    try { r = await fetch(path, opt && opt.body ? Object.assign({ headers: { "Content-Type": "application/json" } }, opt, { body: JSON.stringify(opt.body) }) : opt); body = await r.json(); }
    catch (e) { var f = new Error("Could not reach the shop. Check your internet and try again."); f.network = true; throw f; }
    if (!r.ok) { var err = new Error(body.error || "Something went wrong. Try again."); err.status = r.status; throw err; }
    return body;
  }
  var ready = demo ? Promise.resolve() : fetch("api/health").then(function (r) { return r.ok ? r.json() : null; }).then(function (j) { demo = !(j && j.ok); }).catch(function () { demo = true; });
  function viaDemo() { return ready.then(function () { return demo; }); }
  window.Store = {
    isDemo: viaDemo,
    slots: async function (date, items) {
      if (await viaDemo()) { var d = read(); return Slots.list(SHOP, date, items, d.bookings, d.blocked); }
      return (await call("api/slots?date=" + date + "&items=" + items.join(","))).slots;
    },
    book: async function (b) {
      if (!(await viaDemo())) return call("api/bookings", { method: "POST", body: b });
      var d = read();
      if (b.date && !Slots.list(SHOP, b.date, b.items, d.bookings, d.blocked).some(function (s) { return s.time === b.time && s.free; })) { var e = new Error("That time was just taken. Pick another one."); e.status = 409; throw e; }
      var k = Object.assign({}, b, { id: b.id, status: "new", minutes: Slots.bookedMinutes(SHOP, b.items), created: new Date().toISOString(), quote: null });
      d.bookings.push(k); write(d); return k;
    },
    login: function (p) { return call("api/login", { method: "POST", body: { password: p } }); },
    logout: function () { return call("api/logout", { method: "POST", body: {} }); },
    all: async function () { return (await viaDemo()) ? read() : call("api/admin/bookings"); },
    update: async function (id, change) {
      if (!(await viaDemo())) return call("api/admin/bookings/" + encodeURIComponent(id), { method: "PATCH", body: change });
      var d = read(); Object.assign(d.bookings.find(function (b) { return b.id === id; }), change); write(d);
    },
    block: async function (date, on) {
      if (!(await viaDemo())) return call("api/admin/block", { method: "POST", body: { date: date, on: on } });
      var d = read(); d.blocked = d.blocked.filter(function (x) { return x !== date; }); if (on) d.blocked.push(date); write(d);
    }
  };
})();
