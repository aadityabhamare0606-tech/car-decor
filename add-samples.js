/* Adds sample bookings (6 around today plus a year of finished jobs) around today's date so the owner screen has something to show.
   Run: node add-samples.js   (or double-click ADD-SAMPLE-BOOKINGS.bat), then restart the website.
   Running it again replaces the old samples. Real bookings are never touched.
   To remove the samples: node add-samples.js remove */
const fs = require("fs"), path = require("path");
const SHOP = require("./public/shop-settings.js"), Slots = require("./public/js/slots.js");
const DATA = process.env.DATA_DIR || path.join(__dirname, "data"), DB = path.join(DATA, "bookings.json");
fs.mkdirSync(DATA, { recursive: true });
const db = fs.existsSync(DB) ? JSON.parse(fs.readFileSync(DB, "utf8")) : { bookings: [], blocked: [] };
db.bookings = db.bookings.filter(b => !b.sample);

if (process.argv[2] !== "remove") {
  const today = Slots.now().date, open = d => !SHOP.booking.closedDays.includes(Slots.weekday(d));
  const ahead = n => { let d = today, k = 0; while (k < n) { d = Slots.addDays(d, 1); if (open(d)) k++; } return d; };
  const back = n => { let d = Slots.addDays(today, -n); while (!open(d)) d = Slots.addDays(d, -1); return d; };
  const made = (days) => new Date(Date.now() - days * 864e5).toISOString();
  const S = [
    { id: "Q90101", status: "received", name: "Rohan Kulkarni", phone: "9876500101", brand: "Hyundai", model: "Creta", year: "2023", items: ["seats.0", "interior.0"], colour: "quilt", note: "", date: today, time: "10:00", quote: 18500, created: made(3) },
    { id: "Q90102", status: "confirmed", name: "Sneha Patil", phone: "9876500102", brand: "Tata", model: "Nexon", year: "2024", items: ["screen.0", "safety.0"], colour: null, note: "Wants the screen with a 360 camera later.", date: today, time: "13:00", quote: 16900, created: made(2) },
    { id: "Q90103", status: "new", name: "Amit Deshmukh", phone: "9876500103", brand: "Maruti Suzuki", model: "Swift", year: "2021", items: ["lights.2", "lights.4"], colour: null, note: "", date: ahead(1), time: "11:00", quote: null, created: made(0.2) },
    { id: "Q90104", status: "new", name: "Priya Joshi", phone: "9876500104", brand: "Mahindra", model: "XUV700", year: "2022", items: ["paint.0"], colour: null, note: "Budget around 25k.", date: ahead(3), time: "10:00", quote: 24000, created: made(1) },
    { id: "Q90105", status: "ready", name: "Kunal Shah", phone: "9876500105", brand: "Kia", model: "Seltos", year: "2023", items: ["audio.0", "audio.1"], colour: null, note: "", date: today, time: "15:00", quote: 21500, created: made(4) },
    { id: "Q90106", status: "done", name: "Neha Gokhale", phone: "9876500106", brand: "Honda", model: "City", year: "2020", items: ["seats.4", "seats.7"], colour: "cream", note: "", date: back(2), time: "12:00", quote: 14200, created: made(6) }
  ];
  // a year of finished jobs, so the week, month and year views have history to show
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, pickOne = a => a[Math.floor(rnd() * a.length)];
  const CARS = [["Hyundai", "Creta"], ["Tata", "Nexon"], ["Maruti Suzuki", "Swift"], ["Tata", "Punch"], ["Hyundai", "Venue"], ["Kia", "Seltos"], ["Mahindra", "Scorpio N"], ["Maruti Suzuki", "Brezza"], ["Honda", "City"], ["Toyota", "Innova Crysta"], ["Maruti Suzuki", "Baleno"], ["Mahindra", "Thar"]];
  const NAMES = ["Rahul", "Sagar", "Pooja", "Vikram", "Aditi", "Nikhil", "Sanket", "Meera", "Omkar", "Tejas", "Shruti", "Yash", "Ankita", "Prasad"];
  const JOBS = [[["seats.0"], 9500], [["seats.2", "seats.7"], 16500], [["interior.0"], 4200], [["interior.1", "interior.4"], 5600], [["screen.0"], 13500], [["screen.0", "safety.0"], 16900], [["lights.2"], 6800], [["lights.0", "lights.1"], 5200], [["audio.0", "audio.1"], 19800], [["paint.0"], 22000], [["paint.2"], 3500], [["paint.1"], 48000], [["safety.3"], 4500], [["exterior.2", "exterior.5"], 2400]];
  const TIMES = ["10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00"];
  let n = 0;
  for (let d = Slots.addDays(today, -330); d < Slots.addDays(today, -1); d = Slots.addDays(d, 1)) {
    if (!open(d)) continue;
    const busy = d >= Slots.addDays(today, -45) ? .55 : .3;   // busier lately
    if (rnd() > busy) continue;
    const j = pickOne(JOBS), c = pickOne(CARS), cancelled = rnd() < .07, price = Math.round(j[1] * (0.85 + rnd() * .3) / 100) * 100;
    S.push({ id: "Q9" + String(2000 + n++).padStart(4, "0"), status: cancelled ? "cancelled" : "done", name: pickOne(NAMES), phone: "98765" + String(10000 + Math.floor(rnd() * 89999)), brand: c[0], model: c[1], year: String(2018 + Math.floor(rnd() * 7)), items: j[0], colour: null, note: "", date: d, time: pickOne(TIMES), quote: price, created: new Date(Date.parse(d + "T04:00:00Z") - 3 * 864e5).toISOString() });
  }
  S.forEach(b => db.bookings.push(Object.assign({ sample: true, minutes: Slots.bookedMinutes(SHOP, b.items) }, b)));
}
const t = DB + ".tmp"; fs.writeFileSync(t, JSON.stringify(db, null, 2)); fs.renameSync(t, DB);
console.log(process.argv[2] === "remove" ? "Sample bookings removed." : "Added sample bookings. Restart the website to see them.");
