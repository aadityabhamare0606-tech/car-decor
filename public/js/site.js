(function () {
  var $ = function (s) { return document.querySelector(s); }, $$ = function (s) { return [].slice.call(document.querySelectorAll(s)); };
  function el(tag, o, kids) { var n = document.createElement(tag); o = o || {}; Object.keys(o).forEach(function (k) { var v = o[k]; if (v == null || v === false) return; if (k === "text") n.textContent = v; else if (k === "css") Object.keys(v).forEach(function (p) { n.style.setProperty(p, v[p]); }); else if (k.slice(0, 2) === "on") n.addEventListener(k.slice(2), v); else n.setAttribute(k, v === true ? "" : v); }); [].concat(kids || []).forEach(function (c) { if (c != null) n.append(c); }); return n; }
  function clock(t) { var p = t.split(":"), h = +p[0]; return (h % 12 || 12) + ":" + p[1] + (h < 12 ? " am" : " pm"); }
  function day(d, o) { return new Date(d + "T00:00:00Z").toLocaleDateString("en-IN", Object.assign({ timeZone: "UTC" }, o || { weekday: "long", day: "numeric", month: "long" })); }
  function hours(m) { var h = m / 60; return h + (h === 1 ? " hour" : " hours"); }
  var still = matchMedia("(prefers-reduced-motion:reduce)").matches || !window.gsap;
  if (still) document.documentElement.classList.add("still");

  /* shop details */
  Object.keys(SHOP.colors).forEach(function (k) { document.documentElement.style.setProperty("--" + k, SHOP.colors[k]); });
  document.title = SHOP.name + " " + SHOP.tagline;
  $$("[data-logo]").forEach(function (n) { n.append(SHOP.name); if (SHOP.nameLocal) n.append(el("span", { text: SHOP.nameLocal, lang: "mr" })); });
  $$("[data-city]").forEach(function (n) { n.textContent = SHOP.city; }); $$("[data-name]").forEach(function (n) { n.textContent = SHOP.name; });
  $("#visit-address").append(SHOP.mapLink ? el("a", { href: SHOP.mapLink, text: SHOP.address }) : SHOP.address, SHOP.phone ? ". Call " + SHOP.phone : "");
  var shut = SHOP.booking.closedDays.map(function (d) { return ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][d]; });
  $("#visit-hours").textContent = "Open " + clock(SHOP.booking.open) + " to " + clock(SHOP.booking.close) + (shut.length ? ", closed on " + shut.join(" and ") : ", every day") + ".";

  /* before and after: one job on the stage, every job in the strip below */
  function compare(box, before, after, alt, start) {
    var range = el("input", { type: "range", min: 0, max: 100, step: .5, value: start, "aria-label": "Compare before and after: " + alt });
    var l = el("span", { class: "tag l", text: "Before" }), r = el("span", { class: "tag r", text: "After" }), i = el("i"), a = el("img", { src: after, alt: alt, draggable: "false" });
    i.innerHTML = '<svg width="26" height="26" viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 8l-6 6 6 6M18 8l6 6-6 6"/></svg>';
    function set(v) { box.style.setProperty("--p", v + "%"); l.style.opacity = v < 14 ? 0 : 1; r.style.opacity = v > 86 ? 0 : 1; }
    range.addEventListener("input", function () { set(+range.value); });
    box.append(a, el("img", { class: "b", src: before, alt: "", draggable: "false" }), range, l, r, el("span", { class: "cut" }, i)); set(start);
  }
  var W = SHOP.work, cur = 0;
  function tall(w) { var r = String(w.ratio || "16/9").split("/"); return +r[0] / +(r[1] || 1) < 1; }
  function defMode(w) { return w.sameCar && !tall(w) ? "slide" : "side"; }
  var mode = defMode(W[0]);
  var stage = el("div", { class: "cv-stage" }), modes = el("div", { class: "cv-modes", role: "group", "aria-label": "How to compare" });
  var infos = W.map(function (w, n) {
    return el("div", { class: "cv-info", hidden: n ? "" : null }, [
      el("p", { class: "cv-count", text: "Job " + (n + 1) + " of " + W.length }),
      el("h3", { text: w.title }), el("p", { class: "cv-text", text: w.text }),
      w.add ? el("button", { class: "pick cv-add", type: "button", "data-pick": w.add, "data-add": w.title, text: "Add this" }) : null]);
  });
  var prev = el("button", { class: "cv-arrow", type: "button", "aria-label": "Previous job" }), next = el("button", { class: "cv-arrow", type: "button", "aria-label": "Next job" });
  prev.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M15 5l-7 7 7 7"/></svg>';
  next.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 5l7 7-7 7"/></svg>';
  prev.classList.add("cv-prev"); next.classList.add("cv-next");
  var strip = el("div", { class: "cv-strip", role: "group", "aria-label": "All jobs" });
  $("#work-list").append(el("div", { class: "cv" }, [el("div", { class: "cv-main" }, [stage, modes].concat(W.length > 1 ? [prev, next] : []))]));
  if (W.length > 1) {
    W.forEach(function (w, n) {
      var b = el("button", { type: "button", "aria-pressed": String(!n) }, [el("span", { class: "cv-thumb" }, [el("img", { src: w.before, alt: "", loading: "lazy" }), el("img", { src: w.after, alt: "", loading: "lazy" })])]); b.setAttribute("aria-label", w.title);
      b.addEventListener("click", function () { go(n); }); strip.append(b);
    });
    $("#work-list").append(strip);
  }
  var MODES = [["slide", "Slide"], ["side", "Side by side"], ["before", "Before"], ["after", "After"]];
  function drawModes() {
    modes.innerHTML = ""; var w = W[cur];
    MODES.forEach(function (m) {
      if (m[0] === "slide" && !w.sameCar) return;
      var b = el("button", { type: "button", "aria-pressed": String(m[0] === mode), text: m[1] });
      b.addEventListener("click", function () { if (mode === m[0]) return; mode = m[0]; drawStage(); drawModes(); });
      modes.append(b);
    });
  }
  function figure(label, src, w) { return el("figure", {}, [el("img", { src: src, alt: w.title + ", " + label.toLowerCase() }), el("figcaption", { text: label })]); }
  function drawStage() {
    var w = W[cur]; stage.innerHTML = ""; stage.className = "cv-stage m-" + mode + (mode === "slide" ? " ba" : "");
    stage.style.setProperty("--r", w.ratio || "16/9"); stage.style.removeProperty("--p");
    if (mode === "slide") compare(stage, w.before, w.after, w.title, 50);
    else if (mode === "side") stage.append(figure("Before", w.before, w), figure("After", w.after, w));
    else stage.append(mode === "before" ? figure("Before", w.before, w) : figure("After", w.after, w));
  }
  function go(n) {
    cur = (n + W.length) % W.length; mode = defMode(W[cur]);
    
    $$(".cv-strip button").forEach(function (b, i) { b.setAttribute("aria-pressed", String(i === cur)); });
    drawStage(); drawModes();
  }
  prev.addEventListener("click", function () { go(cur - 1); }); next.addEventListener("click", function () { go(cur + 1); });
  drawStage(); drawModes();

  /* what the customer has chosen */
  var st = { items: [], colour: SHOP.seatColours[0].id, coloured: "", brand: "", model: "", other: "", year: "", note: "", date: null, time: null };
  try { Object.assign(st, JSON.parse(sessionStorage.getItem("job3") || "{}"), { date: null, time: null }); } catch (e) {}
  var all = Slots.allItems(SHOP), colour = function () { return SHOP.seatColours.find(function (c) { return c.id === st.colour; }) || SHOP.seatColours[0]; };
  function toggle(id, on) { var i = st.items.indexOf(id); if (on === undefined) on = i < 0; if (on && i < 0) st.items.push(id); if (!on && i > -1) st.items.splice(i, 1); st.date = st.time = null; sync(); if ($("#slot").open) days(); }

  SHOP.catalogue.forEach(function (c) {
    var pics = [], rest = [];
    c.options.forEach(function (o, i) {
      var id = c.id + "." + i, src = c.photos && c.photos[i];
      if (src) pics.push(el("button", { class: "item", type: "button", "data-pick": id, "data-item": 1 }, [el("span", { class: "ph" }, [el("img", { src: src, alt: "", loading: "lazy" }), el("span", { class: "ok", "aria-hidden": "true", text: "+" })]), el("b", { text: o })]));
      else rest.push(el("button", { class: "pick", type: "button", "data-pick": id, text: o }));
    });
    var span = pics.length % 4 ? 4 - pics.length % 4 : 4;
    var more = rest.length ? el("div", { class: "more-card", css: { "--span": span } }, [el("div", { class: "more" }, rest)]) : null;
    $("#cat-nav").append(el("a", { href: "#g-" + c.id, text: c.name }));
    $("#cards").append(el("section", { class: "group", id: "g-" + c.id }, [
      el("div", { class: "g-head" }, [el("h3", { text: c.name })]),
      el("div", { class: "g-grid", role: "group", "aria-label": c.name }, pics.concat(more ? [more] : []))]));
  });
  $$("[data-pick]").forEach(function (b) { b.addEventListener("click", function () { toggle(b.dataset.pick); if (!still) gsap.fromTo(b, { scale: .92 }, { scale: 1, duration: .45, ease: "back.out(3)", clearProps: "scale" }); }); });
  SHOP.whyUs.forEach(function (w) { $("#why-list").append(el("li", {}, [el("i", { "aria-hidden": "true" }), el("b", { text: w.us })])); });
  if (SHOP.reviews.length) { $("#reviews").hidden = false; SHOP.reviews.forEach(function (r) { $("#review-list").append(el("blockquote", {}, [r.text, el("cite", { text: r.name + (r.source ? ", " + r.source : "") })])); }); }
  SHOP.faqs.forEach(function (f) { $("#faqs").append(el("details", {}, [el("summary", { text: f.q }), el("p", { text: f.a })])); });

  function radios(box, list, make, choose, now) {
    function paintOn() { nodes.forEach(function (n, i) { var on = list[i].id === now(); n.setAttribute("aria-checked", on); n.tabIndex = on || (!i && !list.some(function (x) { return x.id === now(); })) ? 0 : -1; }); }
    var nodes = list.map(function (it, i) { var n = make(it); n.type = "button"; n.setAttribute("role", "radio"); n.addEventListener("click", function () { choose(it.id); paintOn(); });
      n.addEventListener("keydown", function (e) { var d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return; e.preventDefault(); for (var j = i + d, c = 0; c < nodes.length; j += d, c++) { var t = nodes[(j + nodes.length * 2) % nodes.length]; if (!t.disabled) { t.focus(); t.click(); break; } } }); return n; });
    box.replaceChildren.apply(box, nodes); paintOn();
  }
  /* seat styles: tap a swatch, the photo changes. No scroll tricks. */
  var slides = SHOP.seatColours.map(function (c, i) { var m = el("img", { src: c.image, alt: c.name + " seats", loading: i ? "lazy" : null }); $("#slides").append(m); return m; }), N = slides.length, at = -1;
  function show(n) {
    n = Math.max(0, Math.min(N - 1, n)); slides.forEach(function (m, i) { m.classList.toggle("on", i === n); });
    if (n !== at) { at = n; st.colour = SHOP.seatColours[n].id; sync(); $$("#swatches button").forEach(function (b, i) { b.setAttribute("aria-checked", i === n); b.tabIndex = i === n ? 0 : -1; }); }
  }
  radios($("#swatches"), SHOP.seatColours, function (c) { return el("button", { "aria-label": c.name, css: { "--m": c.main, "--s": c.side } }, [el("span", { class: "dot" }), el("span", { class: "sw-t" }, [el("b", { text: c.name })])]); }, function (id) {
    show(SHOP.seatColours.findIndex(function (c) { return c.id === id; }));
  }, function () { return st.colour; });
  $("#colour-use").addEventListener("click", function () { st.coloured = st.colour; toggle("seats.3", true); $("#catalogue").scrollIntoView(); });

  /* the message */
  var F = { brand: $("#f-brand"), model: $("#f-model"), other: $("#f-other"), year: $("#f-year"), note: $("#f-note") }, OTHER = "Other model";
  F.brand.append(el("option", { value: "", text: "Choose brand" })); SHOP.cars.forEach(function (c) { F.brand.append(el("option", { text: c.brand })); });
  function models() {
    var c = SHOP.cars.find(function (x) { return x.brand === st.brand; }), opts = function (l) { return l.map(function (m) { return el("option", { text: m }); }); };
    F.model.replaceChildren(el("option", { value: "", text: c ? "Choose model" : "Choose brand first" })); F.model.disabled = !c; if (!c) { st.model = ""; return other(); }
    if (c.now.length) F.model.append(el("optgroup", { label: "Most popular first" }, opts(c.now))); if (c.old.length) F.model.append(el("optgroup", { label: c.now.length ? "Older models" : "Models" }, opts(c.old)));
    F.model.append(el("option", { text: OTHER })); if (!c.now.length && !c.old.length) st.model = OTHER;
    F.model.value = st.model; if (F.model.selectedIndex < 0) { st.model = ""; F.model.value = ""; } other();
  }
  function other() { $("#other-wrap").hidden = st.model !== OTHER; }
  if (!SHOP.cars.some(function (c) { return c.brand === st.brand; })) st.brand = "";
  Object.keys(F).forEach(function (k) { if (k !== "model") F[k].value = st[k]; F[k].addEventListener("input", function () { st[k] = F[k].value.trim(); if (k === "brand") { st.model = ""; models(); } if (k === "model") other(); sync(); }); }); models();
  function model() { return st.model === OTHER ? st.other : st.model; }
  [["Hyundai", "Creta"], ["Tata", "Nexon"], ["Maruti Suzuki", "Swift"], ["Tata", "Punch"], ["Hyundai", "Venue"], ["Mahindra", "XUV 3XO"], ["Kia", "Seltos"], ["Maruti Suzuki", "Brezza"]].forEach(function (c) {
    var b = el("button", { type: "button", "aria-pressed": "false", text: (c[0] === "Maruti Suzuki" ? "Maruti" : c[0]) + " " + c[1] });
    b.addEventListener("click", function () {
      st.brand = c[0]; F.brand.value = c[0]; st.model = c[1]; models(); F.model.value = c[1]; sync();
      $$("#hero-cars button").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
      $("#catalogue").scrollIntoView({ behavior: still ? "auto" : "smooth" });
    });
    if ($("#hero-cars")) $("#hero-cars").append(b);
  });
  var ref, used = false; function newRef() { ref = "Q" + (10000 + Math.floor(Math.random() * 90000)); } newRef();
  function car() { return [st.brand === "Other" ? "" : st.brand, model()].filter(Boolean).join(" "); }
  function message() {
    var by = {}, L = ["Hi " + SHOP.name + ", I want a price for my car."]; Slots.pick(SHOP, st.items).forEach(function (x) { (by[x.cat.name] = by[x.cat.name] || []).push(x.name); });
    L.push("", "Car: " + (car() || "...") + (st.year ? ", " + st.year : ""), "");
    Object.keys(by).forEach(function (k) { L.push(k + ": " + by[k].join(", ")); }); if (!st.items.length) L.push("Upgrades: ...");
    if (st.coloured && st.items.some(function (i) { return i.indexOf("seats.") === 0; })) L.push("Seat style: " + SHOP.seatColours.find(function (c) { return c.id === st.coloured; }).name);
    if (st.time) L.push("", "Time I'd like: " + day(st.date) + ", " + clock(st.time));
    if (st.note) L.push("", "Note: " + st.note);
    L.push("", "Please send me the price.", "Request: " + ref); return L.join("\n");
  }
  function sync() {
    if (used) { used = false; newRef(); }
    $$("[data-pick]").forEach(function (b) { b.setAttribute("aria-pressed", st.items.indexOf(b.dataset.pick) > -1); if (b.dataset.item) b.querySelector(".ok").textContent = st.items.indexOf(b.dataset.pick) > -1 ? "✓" : "+"; if (b.dataset.add) { var on = st.items.indexOf(b.dataset.pick) > -1; b.textContent = on ? "Added" : "Add this"; b.setAttribute("aria-label", (on ? "Remove " : "Add ") + b.dataset.add); } }); $("#f-error").textContent = "";
    var got = Slots.pick(SHOP, st.items), c = colour(); $("#colour-name").replaceChildren(el("b", { text: c.name }));
    $("#picked").replaceChildren.apply($("#picked"), got.length ? got.map(function (x) { return el("button", { class: "rm", type: "button", "aria-label": "Remove " + x.name, text: x.name, onclick: function () { toggle(x.id, false); } }); }) : [el("a", { href: "#catalogue", text: "Nothing yet. Choose your upgrades" })]);
    $("#msg").textContent = message(); $("#send").href = "https://wa.me/" + SHOP.whatsapp + "?text=" + encodeURIComponent(message());
    $("#bar-n").textContent = got.length + (got.length === 1 ? " upgrade picked" : " upgrades picked"); $("#bar-t").textContent = got.map(function (x) { return x.name; }).join(", "); bar();
    try { sessionStorage.setItem("job3", JSON.stringify(st)); } catch (e) {}
  }
  var near = false; function bar() { $("#bar").hidden = near || !st.items.length; }
  new IntersectionObserver(function (e) { near = e[0].isIntersecting; bar(); }).observe($("#quote"));

  function fail(m, f) { $("#f-error").textContent = m; if (f) f.focus(); return false; }
  function check() {
    $("#f-error").textContent = "";
    if (!st.items.length) return fail("Choose at least one upgrade first."); if (!st.brand) return fail("Choose your car brand.", F.brand); if (!st.model) return fail("Choose your car model.", F.model); if (!model()) return fail("Type your car model.", F.other); return true;
  }
  var lastSent = "";
  $("#send").addEventListener("click", function (e) {
    if (!check()) return e.preventDefault();
    var m = message(); $("#sent").textContent = "Press send in WhatsApp to finish."; if (m === lastSent) return; lastSent = m; used = true;
    Store.book({ id: ref, brand: st.brand, model: model(), year: st.year, note: st.note, items: st.items.slice(), colour: st.coloured || null, date: st.time ? st.date : null, time: st.time })
      .then(function (k) { $("#sent").textContent = "Request " + k.id + " is ready. Press send in WhatsApp."; })
      .catch(function (x) { lastSent = ""; if (x.status === 409) { st.date = st.time = null; sync(); $("#slot").open = true; days(); } $("#f-error").textContent = x.message; });
  });
  $("#form").addEventListener("submit", function (e) { e.preventDefault(); check(); });

  /* optional time slot */
  var run = 0;
  $("#slot").addEventListener("toggle", function () { if (this.open) days(); else if (st.time) { st.date = st.time = null; sync(); } });
  async function days() {
    var mine = ++run, b = SHOP.booking, list = [], i, s; if (!st.items.length) { $("#f-length").textContent = "Choose your upgrades first, so we know how long the job takes."; $("#f-days").replaceChildren(); $("#f-times").replaceChildren(); return; }
    var work = Slots.workMinutes(SHOP, st.items), full = Slots.toMin(b.close) - Slots.toMin(b.open); $("#f-length").textContent = work > full ? "This job needs about " + hours(work) + ", so the car may stay overnight. Pick a drop-off time." : "This job takes about " + hours(work) + ". Only times that fit are shown.";
    for (i = 0; i <= b.daysAhead; i++) { var d = Slots.addDays(Slots.now().date, i); list.push({ id: d, shut: b.closedDays.indexOf(Slots.weekday(d)) > -1 }); }
    radios($("#f-days"), list, function (d) { return el("button", { class: "day", disabled: d.shut, "aria-label": day(d.id) + (d.shut ? ", closed" : "") }, [day(d.id, { weekday: "short" }), el("b", { text: +d.id.slice(8) }), d.shut ? "Closed" : day(d.id, { month: "short" })]); }, function (d) { st.date = d; st.time = null; sync(); times(); }, function () { return st.date; });
    $("#f-times").replaceChildren(el("p", { text: "Finding free times" }));
    for (i = 0; i < list.length; i++) { if (list[i].shut) continue; try { s = await Store.slots(list[i].id, st.items); } catch (e) { break; } if (mine !== run) return; if (s.some(function (x) { return x.free; })) { $$("#f-days button")[i].click(); return; } }
    $("#f-times").replaceChildren(el("p", { text: "No free time found. Send your list and the owner will suggest one." }));
  }
  async function times() {
    var mine = ++run, box = $("#f-times"), s; try { s = await Store.slots(st.date, st.items); } catch (e) { box.replaceChildren(el("p", { text: e.message })); return; } if (mine !== run) return;
    if (!s.some(function (x) { return x.free; })) return box.replaceChildren(el("p", { text: "This day is full. Try another day." }));
    radios(box, s.map(function (x) { return { id: x.time, free: x.free }; }), function (x) { return el("button", { class: "time", disabled: !x.free, text: clock(x.id) }); }, function (t) { st.time = t; sync(); }, function () { return st.time; });
  }

  function hdr() { $("#header").classList.toggle("on", scrollY > $("#top").offsetHeight - 90); } addEventListener("scroll", hdr, { passive: true }); hdr();
  if (st.coloured && !SHOP.seatColours.some(function (c) { return c.id === st.coloured; })) st.coloured = "";
  sync(); show(0);

  /* motion */
  /* hero: a grey, tired cabin turns to full colour behind a moving line */
  (function () {
    var hx = $("#hx"), wrap = $("#hx-pics"), range = $("#hx-range"), DUR = 7000;
    // laptop photo, name, sharp tall photo for phones (images/phone), colour under the text on phones
    var S = [["images/seat-red.jpg", "Red leather", "red", "#1d0508"], ["images/light-cabin.jpg", "Ambient lights", "cabin", "#040c24"], ["images/seat-tan.jpg", "Tan leather", "tan", "#1c0f06"], ["images/seat-sport.jpg", "Sport line", "sport", "#0c0d12"]];
    function pic(x, cls, i) { return el("picture", {}, [el("source", { media: "(max-width:900px)", srcset: "images/phone/" + x[2] + ".webp" }), el("img", { class: cls, src: x[0], alt: "", decoding: "async", loading: i ? "lazy" : "eager" })]); }
    var pics = S.map(function (x, i) { var d = el("div", { class: "hx-pic" + (i ? "" : " on") }, [pic(x, "dull", i), pic(x, "live", i)]); wrap.append(d); return d; });
    var cur = 0, p = 0, goal = 0, user = false, timer, swept = 0;
    var btns = S.map(function (x, i) { var b = el("button", { type: "button", "aria-label": x[1], title: x[1], css: { "--dur": DUR + "ms" } }, [el("b")]); b.style.backgroundImage = "url(images/phone/" + x[2] + "-s.webp)"; b.onclick = function () { go(i); }; $("#hx-scenes").append(b); return b; });
    function set(v) { p = v; hx.style.setProperty("--p", v.toFixed(2) + "%"); range.value = Math.round(v); }
    function go(i) {
      cur = (i + S.length) % S.length; user = false; hx.style.setProperty("--hc", S[cur][3]);
      pics.forEach(function (d, k) { d.classList.toggle("on", k === cur); });
      btns.forEach(function (b, k) { b.classList.remove("on"); if (k === cur) { void b.offsetWidth; b.classList.add("on"); } });
      if (still) { set(100); return; }
      set(0); goal = 0; swept = performance.now() + 500;
      clearTimeout(timer); timer = setTimeout(function () { go(cur + 1); }, DUR);
    }
    range.addEventListener("input", function () { user = true; goal = +range.value; set(goal); clearTimeout(timer); timer = setTimeout(function () { go(cur + 1); }, DUR); });
    if (matchMedia("(hover:hover) and (pointer:fine)").matches && !still) {
      hx.addEventListener("pointermove", function (e) { if (e.target.closest(".acts,.hx-top,.hx-scenes")) return; var r = hx.getBoundingClientRect(); user = true; goal = Math.min(100, Math.max(0, (e.clientX - r.left) / r.width * 100)); clearTimeout(timer); });
      hx.addEventListener("pointerleave", function () { user = false; clearTimeout(timer); timer = setTimeout(function () { go(cur + 1); }, 2500); });
    }
    go(0);
    if (still) return;
    (function tick(t) {
      if (!user && t > swept) { var k = Math.min(1, (t - swept) / 2200); goal = 100 * (1 - Math.pow(1 - k, 3)) * .72; }   // sweep in, rest at 72%
      if (Math.abs(goal - p) > .05) set(p + (goal - p) * (user ? .14 : .2));
      requestAnimationFrame(tick);
    })(0);
  })();
  if (still) return;
  gsap.registerPlugin(ScrollTrigger);
  addEventListener("load", function () { ScrollTrigger.refresh(); });
})();
