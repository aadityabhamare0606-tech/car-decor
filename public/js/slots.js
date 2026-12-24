/* Booking rules shared by the website and the server, so both always agree. */
(function (root, make) {
  if (typeof module !== "undefined") module.exports = make(); else root.Slots = make();
})(this, function () {
  function toMin(t) { var p = t.split(":"); return +p[0] * 60 + +p[1]; }
  function toTime(m) { return String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0"); }
  // Current date and minute in India, whatever timezone the computer uses
  function now() {
    var d = new Date(Date.now() + 330 * 60000);
    return { date: d.toISOString().slice(0, 10), min: d.getUTCHours() * 60 + d.getUTCMinutes() };
  }
  function addDays(date, n) { var d = new Date(date + "T00:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
  function weekday(date) { return new Date(date + "T00:00:00Z").getUTCDay(); }
  function validDate(date) { return /^\d{4}-\d{2}-\d{2}$/.test(date) && !isNaN(new Date(date + "T00:00:00Z")) && new Date(date + "T00:00:00Z").toISOString().slice(0, 10) === date; }
  // an item id is "category.number", for example "seats.0"
  function allItems(shop) { var o = []; shop.catalogue.forEach(function (c) { c.options.forEach(function (n, i) { o.push({ id: c.id + "." + i, name: n, cat: c }); }); }); return o; }
  function pick(shop, items) { return allItems(shop).filter(function (x) { return items.indexOf(x.id) > -1; }); }
  function workMinutes(shop, items) {
    var seen = []; pick(shop, items).forEach(function (x) { if (seen.indexOf(x.cat) < 0) seen.push(x.cat); });
    return seen.reduce(function (a, c) { return a + c.minutes; }, 0);
  }
  function bookedMinutes(shop, items) {
    var b = shop.booking, day = toMin(b.close) - toMin(b.open);
    return Math.min(Math.max(workMinutes(shop, items), b.slotMinutes), day);
  }
  function dayOpen(shop, date, blocked) {
    var t = now().date;
    return validDate(date) && date >= t && date <= addDays(t, shop.booking.daysAhead) &&
      shop.booking.closedDays.indexOf(weekday(date)) < 0 && blocked.indexOf(date) < 0;
  }
  function list(shop, date, items, bookings, blocked) {
    if (!dayOpen(shop, date, blocked)) return [];
    var b = shop.booking, open = toMin(b.open), close = toMin(b.close), need = bookedMinutes(shop, items), n = now(), out = [];
    var busy = bookings.filter(function (k) { return k.date === date && k.time && k.status !== "cancelled"; })
      .map(function (k) { var s = toMin(k.time); return [s, s + k.minutes]; });
    for (var s = open; s + need <= close; s += b.slotMinutes) {
      var free = !(date === n.date && s < n.min + b.noticeMinutes);
      // count cars in the workshop at each moment another car arrives during this job
      var points = [s].concat(busy.map(function (x) { return x[0]; }).filter(function (p) { return p > s && p < s + need; }));
      for (var i = 0; free && i < points.length; i++) {
        var p = points[i];
        if (busy.filter(function (x) { return x[0] <= p && x[1] > p; }).length >= b.bays) free = false;
      }
      out.push({ time: toTime(s), free: free });
    }
    return out;
  }
  return { toMin: toMin, toTime: toTime, now: now, addDays: addDays, weekday: weekday, validDate: validDate, workMinutes: workMinutes, bookedMinutes: bookedMinutes, pick: pick, allItems: allItems, dayOpen: dayOpen, list: list };
});
