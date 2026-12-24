(function () {
  var $ = function (s) { return document.querySelector(s); };
  function el(tag, o, kids) { var n = document.createElement(tag); o = o || {}; Object.keys(o).forEach(function (k) { if (k === "text") n.textContent = o[k]; else if (k.slice(0, 2) === "on") n.addEventListener(k.slice(2), o[k]); else if (o[k] != null && o[k] !== false) n.setAttribute(k, o[k]); }); [].concat(kids || []).forEach(function (c) { if (c != null) n.append(c); }); return n; }
  function fill(node, kids) { node.replaceChildren.apply(node, kids); }
  var rupee = function (n) { return "₹" + Math.round(n).toLocaleString("en-IN"); };
  var short = function (n) { return n >= 1e5 ? "₹" + (n / 1e5).toFixed(n >= 1e6 ? 0 : 1).replace(/\.0$/, "") + "L" : n >= 1000 ? "₹" + Math.round(n / 1000) + "k" : "₹" + n; };
  function clock(t) { var p = t.split(":"), h = +p[0]; return (h % 12 || 12) + ":" + p[1] + (h < 12 ? " am" : " pm"); }
  function fmt(d, o) { o.timeZone = "UTC"; return new Date(d + "T00:00:00Z").toLocaleDateString("en-IN", o); }
  function day(d) { return fmt(d, { weekday: "short", day: "numeric", month: "short" }); }
  Object.keys(SHOP.colors).forEach(function (k) { document.documentElement.style.setProperty("--" + k, SHOP.colors[k]); });
  var logo = $("[data-logo]"); logo.append(SHOP.name); if (SHOP.nameLocal) logo.append(el("span", { text: SHOP.nameLocal, lang: "mr" }));

  var STEPS = ["new", "confirmed", "received", "ready", "done"];
  var LABEL = { new: "New request", confirmed: "Confirmed", received: "In workshop", ready: "Ready", done: "Completed", cancelled: "Cancelled" };
  var NEXT = { new: ["confirmed", "Confirm"], confirmed: ["received", "Car received"], received: ["ready", "Car is ready"], ready: ["done", "Mark completed"] };
  var TABS = { all: ["All", function () { return true; }], new: ["New", function (b) { return b.status === "new"; }], active: ["In progress", function (b) { return ["confirmed", "received", "ready"].indexOf(b.status) > -1; }], done: ["Completed", function (b) { return b.status === "done"; }], cancelled: ["Cancelled", function (b) { return b.status === "cancelled"; }] };
  var today = function () { return Slots.now().date; };
  var state = { mode: "week", at: today(), tab: "all", q: "", metric: "money" };
  try { var saved = JSON.parse(localStorage.getItem("owner-view")); if (saved && saved.mode) { state.mode = saved.mode; state.metric = saved.metric || "money"; } } catch (e) {}
  var data = { bookings: [], blocked: [] };
  var when = function (b) { return b.date || (b.created || "").slice(0, 10); };
  function names(b) { return Slots.pick(SHOP, b.items).map(function (x) { return x.name; }); }

  /* periods */
  var add = Slots.addDays, MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  function ymd(y, m, d) { return new Date(Date.UTC(y, m, d)).toISOString().slice(0, 10); }
  function range() {
    var a = state.at, y = +a.slice(0, 4), m = +a.slice(5, 7) - 1;
    if (state.mode === "day") return [a, a];
    if (state.mode === "week") { var s = add(a, -((Slots.weekday(a) + 6) % 7)); return [s, add(s, 6)]; }
    if (state.mode === "month") return [ymd(y, m, 1), ymd(y, m + 1, 0)];
    return [ymd(y, 0, 1), ymd(y, 11, 31)];
  }
  function label(r) {
    if (state.mode === "day") return fmt(r[0], { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    if (state.mode === "week") { var same = r[0].slice(5, 7) === r[1].slice(5, 7); return fmt(r[0], same ? { day: "numeric" } : { day: "numeric", month: "short" }) + " – " + fmt(r[1], { day: "numeric", month: "short", year: "numeric" }); }
    if (state.mode === "month") return fmt(r[0], { month: "long", year: "numeric" });
    return r[0].slice(0, 4);
  }
  function move(n) {
    var a = state.at, y = +a.slice(0, 4), m = +a.slice(5, 7) - 1;
    state.at = state.mode === "day" ? add(a, n) : state.mode === "week" ? add(a, 7 * n) : state.mode === "month" ? ymd(y, m + n, 1) : ymd(y + n, 0, 1);
    draw();
  }
  function buckets(r) {
    var out = [];
    if (state.mode === "day") { for (var h = Slots.toMin(SHOP.booking.open) / 60; h < Slots.toMin(SHOP.booking.close) / 60; h++) out.push({ key: h, label: (h % 12 || 12) + (h < 12 ? "a" : "p"), test: (function (h) { return function (b) { return b.time && +b.time.slice(0, 2) === h; }; })(h) }); return out; }
    if (state.mode === "year") { MON.forEach(function (n, i) { var k = r[0].slice(0, 4) + "-" + String(i + 1).padStart(2, "0"); out.push({ key: k, label: n, now: today().slice(0, 7) === k, go: k + "-01", test: function (b) { return when(b).slice(0, 7) === k; } }); }); return out; }
    for (var d = r[0]; d <= r[1]; d = add(d, 1)) (function (d) { out.push({ key: d, label: state.mode === "week" ? fmt(d, { weekday: "short" }) : String(+d.slice(8)), sub: state.mode === "week" ? String(+d.slice(8)) : "", now: d === today(), go: d, test: function (b) { return when(b) === d; } }); })(d);
    return out;
  }

  /* messages */
  function message(b) {
    var hi = "Hi" + (b.name ? " " + b.name : "") + ", this is " + SHOP.name + " " + SHOP.tagline + ". ", car = b.brand + " " + b.model, slot = b.time ? day(b.date) + " at " + clock(b.time) : "", list = names(b).join(", ");
    return { new: hi + "We got your request " + b.id + " for your " + car + " (" + list + ")." + (b.quote ? " Your price is " + rupee(b.quote) + ". Reply YES to go ahead." : " We'll send your price soon."),
      confirmed: hi + "Your booking " + b.id + " is confirmed" + (slot ? " for " + slot : "") + "." + (b.quote ? " Agreed price: " + rupee(b.quote) + "." : ""),
      received: hi + "We've received your " + car + " and started work. We'll message you when it's ready.",
      ready: hi + "Your " + car + " is ready. You can collect it until " + clock(SHOP.booking.close) + "." + (b.quote ? " Amount: " + rupee(b.quote) + "." : ""),
      done: hi + "Thank you for choosing us. If anything needs adjusting, just reply here.", cancelled: hi + "Your booking " + b.id + " is cancelled. Reply here if you'd like another time." }[b.status];
  }
  function whatsapp(b) {
    $("#wa-open").href = "https://wa.me/" + (b.phone ? "91" + b.phone : "") + "?text=" + encodeURIComponent(message(b));
    $("#wa-to").textContent = b.phone ? "To " + (b.name || "customer") + ", +91 " + b.phone : "No number saved. Pick the chat for request " + b.id + " in WhatsApp.";
    $("#wa-text").textContent = message(b); $("#wa-preview").showModal();
  }
  async function act(fn) { $("#app-error").textContent = ""; try { await fn(); await load(); } catch (e) { if (e.status === 401) return signIn(); $("#app-error").textContent = e.message; } }

  /* booking card */
  function steps(b) {
    if (b.status === "cancelled") return null;
    var at = STEPS.indexOf(b.status);
    return el("ol", { class: "o-steps", "aria-label": "Progress: " + LABEL[b.status] }, STEPS.map(function (s, i) { return el("li", { class: i < at ? "done" : i === at ? "now" : "", text: { new: "Request", confirmed: "Confirmed", received: "Workshop", ready: "Ready", done: "Done" }[s] }); }));
  }
  function job(b) {
    var next = NEXT[b.status], col = b.colour && SHOP.seatColours.find(function (c) { return c.id === b.colour; }), canEdit = b.status === "new" || b.status === "confirmed";
    var quote = el("input", { inputmode: "numeric", "aria-label": "Price in rupees for " + b.id, placeholder: "Price", value: b.quote || "" });
    return el("article", { class: "o-job s-" + b.status, id: "job-" + b.id }, [
      el("div", { class: "o-time" }, b.time ? [el("b", { text: clock(b.time) }), el("span", { text: "to " + clock(Slots.toTime(Slots.toMin(b.time) + b.minutes)) })] : [el("b", { text: "No slot" }), el("span", { text: "Ask on WhatsApp" })]),
      el("div", { class: "o-body" }, [
        el("div", { class: "o-row" }, [el("h3", { text: b.brand + " " + b.model + (b.year ? " " + b.year : "") }), el("span", { class: "o-pill " + b.status, text: LABEL[b.status] }), el("span", { class: "o-id", text: b.id })]),
        el("ul", { class: "o-items" }, names(b).map(function (n) { return el("li", { text: n }); }).concat(col ? [el("li", { class: "col" }, [el("i", { style: "background:linear-gradient(135deg," + col.main + " 55%," + col.side + " 55%)" }), col.name])] : [])),
        b.note ? el("p", { class: "o-note", text: b.note }) : null,
        el("p", { class: "o-contact" }, b.phone ? [el("span", { text: b.name || "Customer" }), el("a", { href: "tel:+91" + b.phone, text: "+91 " + b.phone })] : [el("span", { text: "No number. Find " + b.id + " in WhatsApp." })]),
        steps(b),
        el("div", { class: "o-act" }, [
          canEdit
            ? el("form", { class: "o-price", onsubmit: function (e) { e.preventDefault(); var q = +quote.value.replace(/[^\d.]/g, ""); if (!q) { $("#app-error").textContent = "Enter the price first."; quote.focus(); return; } act(function () { return Store.update(b.id, { quote: q }); }); } }, [el("span", { class: "cur", text: "₹" }), quote, el("button", { class: "o-save", text: b.quote ? "Update" : "Save" })])
            : el("p", { class: "o-amount" }, [el("span", { text: "Price " }), b.quote ? rupee(b.quote) : "not set"]),
          el("div", { class: "o-btns" }, [
            canEdit ? el("button", { class: "o-cancel", type: "button", text: "Cancel", onclick: function (e) { var t = e.currentTarget; if (!t.dataset.sure) { t.dataset.sure = 1; t.textContent = "Tap again"; setTimeout(function () { delete t.dataset.sure; t.textContent = "Cancel"; }, 4000); return; } act(function () { return Store.update(b.id, { status: "cancelled" }); }); } }) : null,
            el("button", { class: "btn wa small", type: "button", text: "WhatsApp", onclick: function () { whatsapp(b); } }),
            next ? el("button", { class: "btn red small", type: "button", text: next[1], onclick: function () { act(function () { return Store.update(b.id, { status: next[0] }); }); } }) : null
          ])
        ])
      ])
    ]);
  }

  /* drawing */
  function draw() {
    try { localStorage.setItem("owner-view", JSON.stringify({ mode: state.mode, metric: state.metric })); } catch (e) {}
    var r = range(), inR = function (b) { var d = when(b); return d >= r[0] && d <= r[1]; };
    var P = data.bookings.filter(inR), live = P.filter(function (b) { return b.status !== "cancelled"; });
    var q = state.q.toLowerCase(), match = function (b) { return !q || [b.brand, b.model, b.name, b.id, b.phone].concat(names(b)).join(" ").toLowerCase().indexOf(q) > -1; };

    fill($("#mode"), [["day", "Day"], ["week", "Week"], ["month", "Month"], ["year", "Year"]].map(function (m) { return el("button", { type: "button", "aria-pressed": state.mode === m[0], text: m[1], onclick: function () { state.mode = m[0]; draw(); } }); }));
    $("#range").textContent = label(r);
    $("#now").hidden = r[0] <= today() && today() <= r[1];

    /* totals */
    var value = live.reduce(function (a, b) { return a + (b.quote || 0); }, 0), earned = P.filter(function (b) { return b.status === "done"; }).reduce(function (a, b) { return a + (b.quote || 0); }, 0);
    var priced = live.filter(function (b) { return b.quote; }).length, done = P.filter(function (b) { return b.status === "done"; }).length, cancel = P.length - live.length;
    fill($("#sum"), [
      ["Cars", String(live.length), cancel ? cancel + " cancelled" : "booked in this period"],
      ["Completed", String(done), live.length ? Math.round(done / live.length * 100) + "% of cars" : "no cars yet"],
      ["Booked value", rupee(value), rupee(earned) + " from completed"],
      ["Average job", priced ? rupee(value / priced) : "–", priced + " priced jobs"]
    ].map(function (s) { return el("div", { class: "o-sum-item" }, [el("span", { text: s[0] }), el("b", { text: s[1] }), el("small", { text: s[2] })]); }));

    /* chart */
    var B = buckets(r), money = state.metric === "money";
    var vals = B.map(function (k) { var l = live.filter(k.test); return { n: l.length, v: l.reduce(function (a, b) { return a + (b.quote || 0); }, 0) }; });
    var max = Math.max.apply(null, vals.map(function (x) { return money ? x.v : x.n; }).concat([1]));
    $("#chart-title").textContent = (money ? "Booked value" : "Cars") + " by " + { day: "hour", week: "day", month: "date", year: "month" }[state.mode];
    fill($("#metric"), [["money", "Value"], ["cars", "Cars"]].map(function (m) { return el("button", { type: "button", "aria-pressed": state.metric === m[0], text: m[1], onclick: function () { state.metric = m[0]; draw(); } }); }));
    var chart = $("#chart"); chart.className = "o-chart m-" + state.mode;
    fill(chart, B.map(function (k, i) {
      var x = vals[i], v = money ? x.v : x.n, tip = (money ? rupee(x.v) : x.n + (x.n === 1 ? " car" : " cars")) + (money && x.n ? ", " + x.n + (x.n === 1 ? " car" : " cars") : "");
      var col = el(k.go ? "button" : "div", { class: "o-col" + (k.now ? " now" : "") + (v ? "" : " zero"), type: k.go ? "button" : null, title: k.label + ": " + tip, "aria-label": k.label + (k.sub ? " " + k.sub : "") + ": " + tip, onclick: k.go ? function () { state.mode = state.mode === "year" ? "month" : "day"; state.at = k.go; draw(); } : null }, [
        el("span", { class: "o-val", text: v ? (money ? short(x.v) : String(x.n)) : "" }),
        el("span", { class: "o-track" }, [el("i", { style: "height:" + (v ? Math.max(4, v / max * 100) : 0) + "%" })]),
        el("span", { class: "o-lab" }, [k.label, k.sub ? el("small", { text: k.sub }) : null])
      ]);
      return col;
    }));

    /* list */
    fill($("#filter"), Object.keys(TABS).map(function (k) { return el("button", { type: "button", "aria-pressed": state.tab === k, onclick: function () { state.tab = k; draw(); } }, [TABS[k][0], el("span", { text: String(P.filter(TABS[k][1]).length) })]); }));
    var L = P.filter(TABS[state.tab][1]).filter(match).sort(function (a, b) { return (when(a) + (a.time || "99") + a.created).localeCompare(when(b) + (b.time || "99") + b.created); });
    if (state.mode === "year" || state.mode === "month") L.reverse();
    var groups = [], seen = {};
    L.forEach(function (b) { var d = when(b); if (!seen[d]) { seen[d] = { d: d, items: [] }; groups.push(seen[d]); } seen[d].items.push(b); });
    fill($("#list"), groups.length ? groups.map(function (g) {
      return el("section", { class: "o-day" }, [el("h2", { class: "o-day-h" + (g.d === today() ? " now" : "") }, [fmt(g.d, { weekday: "long", day: "numeric", month: "long" }), g.d === today() ? el("em", { text: "Today" }) : null, el("span", { text: g.items.length + (g.items.length === 1 ? " car" : " cars") })])].concat(g.items.map(job)));
    }) : [el("div", { class: "o-empty" }, [el("b", { text: q ? "Nothing matches \"" + state.q + "\"" : "No bookings " + (state.mode === "day" ? "on this day" : "in this " + state.mode) }), el("span", { text: q ? "Try a car name or request number." : "Use the arrows to look at another " + state.mode + "." })])]);

    /* needs reply: any new request, whatever the date */
    var T = data.bookings.filter(function (b) { return b.status === "new" || (b.status === "confirmed" && !b.quote); }).sort(function (a, b) { return a.created.localeCompare(b.created); });
    $("#todo-n").textContent = T.length || "";
    fill($("#todo"), T.length ? [el("ul", { class: "o-todo" }, T.map(function (b) {
      return el("li", {}, [el("button", { type: "button", onclick: function () { state.mode = "day"; state.at = when(b); state.tab = "all"; state.q = ""; $("#q").value = ""; draw(); var n = document.getElementById("job-" + b.id); if (n) { n.scrollIntoView({ behavior: "smooth", block: "center" }); n.classList.add("flash"); setTimeout(function () { n.classList.remove("flash"); }, 1600); } } }, [
        el("b", { text: b.brand + " " + b.model }), el("span", { text: (b.quote ? "Waiting for confirm" : "Needs a price") + ", " + (b.time ? day(b.date) : "no slot") })])]);
    }))] : [el("p", { class: "hint", text: "All caught up." })]);

    fill($("#blocked"), data.blocked.filter(function (d) { return d >= today(); }).sort().map(function (d) { return el("button", { class: "o-chip", type: "button", title: "Open this day again", onclick: function () { act(function () { return Store.block(d, false); }); } }, [day(d), el("span", { "aria-hidden": "true", text: "×" })]); }));
  }

  async function load() { var d = await Store.all(); data = d; $("#login").hidden = true; $("#app").hidden = false; var demo = await Store.isDemo(); $("#demo").hidden = !demo; $("#out").hidden = demo; draw(); }
  function signIn() { $("#app").hidden = true; $("#out").hidden = true; $("#login").hidden = false; $("#pw").focus(); }
  $("#login").addEventListener("submit", async function (e) { e.preventDefault(); $("#login-error").textContent = ""; try { await Store.login($("#pw").value); $("#pw").value = ""; await load(); } catch (x) { $("#login-error").textContent = x.message; } });
  $("#out").addEventListener("click", async function () { try { await Store.logout(); } catch (e) {} signIn(); });
  $("#block").addEventListener("submit", function (e) { e.preventDefault(); act(function () { return Store.block($("#block-date").value, true); }); });
  $("#q").addEventListener("input", function (e) { state.q = e.target.value.trim(); draw(); });
  $("#prev").onclick = function () { move(-1); }; $("#next").onclick = function () { move(1); }; $("#now").onclick = function () { state.at = today(); draw(); };
  $("#block-date").min = today();
  function start() { load().catch(function (e) { if (e.status === 401) signIn(); else { $("#app").hidden = false; $("#app-error").textContent = e.message; } }); }
  start();
  setInterval(function () { if (!$("#app").hidden && !document.hidden && !$("#app").contains(document.activeElement)) load().catch(function () {}); }, 30000);
})();
