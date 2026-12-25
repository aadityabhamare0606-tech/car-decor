/* ============================================================
   SHOP SETTINGS: change this one file for every new customer.
   Prices, timings and promises below are SAMPLES. Replace them
   with the shop's real ones before the site goes live.
   ============================================================ */
var SHOP = {
  name: "Aavaran",
  nameLocal: "आवरण",
  tagline: "Car Studio",
  city: "Pune",

  // WhatsApp number with country code, digits only, e.g. "919876543210".
  // While this is empty, WhatsApp opens and asks who to send the message to.
  whatsapp: "917666781544",
  phone: "",                       // shown on the page, e.g. "98765 43210"
  address: "Shop 4, Sai Complex, Baner Road, Pune 411045",
  mapLink: "",                     // paste the Google Maps share link

  colors: { accent: "#1f5eff" },

  // Opening hours and booking rules
  booking: {
    open: "10:00",
    close: "19:00",
    closedDays: [1],               // 0 Sunday, 1 Monday ... 6 Saturday
    slotMinutes: 60,               // a new slot starts every 60 minutes
    bays: 2,                       // how many cars can be worked on together
    daysAhead: 21,                 // how far ahead customers can book
    noticeMinutes: 90              // earliest booking from now
  },

  // Optional questions in the price form. Change false to true to show one again.
  // "time" lets customers book a slot themselves.
  form: { year: false, time: false, note: false },

  // Brands and models, best sellers first. Order follows published sales for
  // August to November 2026. Luxury brands and "old" models are in rough order.
  cars: [
    { brand: "Maruti Suzuki", now: ["Dzire", "Swift", "Wagon R", "Brezza", "Ertiga", "Fronx", "Baleno", "Victoris", "Eeco", "Grand Vitara", "Alto K10", "XL6", "Celerio", "e Vitara", "Jimny", "Invicto", "S-Presso"], old: ["Alto 800", "Vitara Brezza", "Ciaz", "Ignis", "S-Cross", "Ritz", "SX4", "Zen Estilo", "A-Star", "Omni", "Maruti 800", "Gypsy"] },
    { brand: "Tata", now: ["Nexon", "Punch", "Sierra", "Tiago", "Aeris", "Harrier", "Altroz", "Safari", "Curvv", "Tigor"], old: ["Hexa", "Zest", "Bolt", "Indica", "Indigo", "Nano", "Sumo", "Safari Storme", "Aria"] },
    { brand: "Mahindra", now: ["Scorpio N", "Scorpio Classic", "XUV 7XO", "XUV 3XO", "Bolero", "XEV 9e", "XEV 9S", "Thar Roxx", "Thar", "BE 6", "Bolero Neo", "XUV400"], old: ["XUV700", "XUV300", "XUV500", "Scorpio", "Marazzo", "KUV100", "TUV300", "Xylo", "Quanto", "Verito"] },
    { brand: "Hyundai", now: ["Creta", "Venue", "Exter", "Aura", "Grand i10 Nios", "i20", "Alcazar", "Verna", "Ioniq 5"], old: ["Grand i10", "i10", "Santro", "Eon", "Xcent", "Accent", "Elantra", "Tucson", "Kona Electric", "Getz", "Santa Fe"] },
    { brand: "Kia", now: ["Seltos", "Sonet", "Carens Clavis", "Carens", "Syros", "Sorento", "Carnival", "EV6", "EV9"], old: [] },
    { brand: "Toyota", now: ["Innova Hycross", "Innova Crysta", "Urban Cruiser Hyryder", "Fortuner", "Urban Cruiser Taisor", "Rumion", "Glanza", "Ebella", "Hilux", "Camry", "Vellfire", "Land Cruiser"], old: ["Innova", "Etios", "Etios Liva", "Urban Cruiser", "Yaris", "Corolla Altis", "Qualis"] },
    { brand: "MG", now: ["Windsor EV", "Hector", "Comet EV", "Astor", "Majestor", "ZS EV"], old: ["Hector Plus", "Gloster"] },
    { brand: "Honda", now: ["Amaze", "Elevate", "City", "ZR-V"], old: ["Jazz", "WR-V", "Brio", "Civic", "Mobilio", "BR-V", "CR-V", "Accord"] },
    { brand: "Skoda", now: ["Kylaq", "Kushaq", "Slavia", "Kodiaq"], old: ["Rapid", "Octavia", "Superb", "Fabia", "Laura", "Yeti", "Karoq"] },
    { brand: "Renault", now: ["Triber", "Kiger", "Kwid", "Duster"], old: ["Lodgy", "Captur", "Scala", "Pulse", "Fluence"] },
    { brand: "Nissan", now: ["Magnite", "Gravite", "Tekton"], old: ["Kicks", "Terrano", "Sunny", "Micra", "X-Trail", "Evalia"] },
    { brand: "Volkswagen", now: ["Virtus", "Taigun", "Tayron", "Tiguan"], old: ["Polo", "Vento", "Ameo", "Jetta", "Passat", "T-Roc"] },
    { brand: "VinFast", now: ["VF 6", "VF 7", "VF MPV 7"], old: [] },
    { brand: "Citroen", now: ["C3", "e-C3", "Aircross", "Basalt"], old: ["C5 Aircross"] },
    { brand: "Jeep", now: ["Compass", "Meridian", "Wrangler", "Grand Cherokee"], old: [] },
    { brand: "BYD", now: ["Sealion 7", "Atto 3", "Seal", "eMAX 7"], old: ["e6"] },
    { brand: "Mercedes-Benz", now: ["E-Class", "C-Class", "GLC", "GLE", "GLA", "A-Class Limousine", "GLS", "S-Class", "EQS", "EQB"], old: ["B-Class", "CLA", "ML-Class"] },
    { brand: "BMW", now: ["3 Series", "X1", "5 Series", "X5", "2 Series Gran Coupe", "X3", "X7", "7 Series", "iX1", "i4"], old: ["1 Series", "6 Series GT", "3 Series GT", "Z4"] },
    { brand: "Audi", now: ["Q3", "A4", "Q5", "A6", "Q7", "Q8", "e-tron"], old: ["A3", "A8", "TT"] },
    { brand: "Volvo", now: ["XC60", "XC90", "EX40", "EX30"], old: ["XC40", "S60", "S90", "V40"] },
    { brand: "Land Rover", now: ["Defender", "Range Rover Sport", "Range Rover", "Range Rover Velar", "Range Rover Evoque", "Discovery", "Discovery Sport"], old: ["Freelander 2"] },
    { brand: "Ford", now: [], old: ["EcoSport", "Figo", "Endeavour", "Aspire", "Freestyle", "Fiesta", "Ikon", "Classic", "Fusion"] },
    { brand: "Chevrolet", now: [], old: ["Beat", "Spark", "Cruze", "Tavera", "Sail", "Enjoy", "Aveo", "Optra", "Captiva"] },
    { brand: "Datsun", now: [], old: ["redi-GO", "GO", "GO+"] },
    { brand: "Fiat", now: [], old: ["Punto", "Linea", "Avventura", "Palio"] },
    { brand: "Other", now: [], old: [] }
  ],

  // Everything the shop offers. "minutes" is the working time used for slots.
  // "photos" gives an option its own picture: option number (first is 0) and file.
  // An option without a photo is not shown to customers.
  // No prices here: the owner replies with a price on WhatsApp.
  catalogue: [
    { id: "seats", name: "Seat covers", minutes: 180,
      photos: {0: "images/seat-quilt.jpg", 1: "images/seat-rib.jpg", 2: "images/seat-tan.jpg", 3: "https://images.pexels.com/photos/18318575/pexels-photo-18318575.jpeg?auto=compress&cs=tinysrgb&w=700", 4: "https://images.pexels.com/photos/8886308/pexels-photo-8886308.jpeg?auto=compress&cs=tinysrgb&w=700", 5: "https://images.pexels.com/photos/12066301/pexels-photo-12066301.jpeg?auto=compress&cs=tinysrgb&w=700", 6: "https://images.pexels.com/photos/5213023/pexels-photo-5213023.jpeg?auto=compress&cs=tinysrgb&w=700", 7: "images/steering.jpg"},
      options: ["Quilted leatherette", "Ribbed leatherette", "Full leather, tan", "Red sport leather", "Beige leatherette", "Black with yellow line", "White premium", "Steering cover", "Breathable fabric", "Perforated cool seats", "Neck and back cushions", "Seat organiser"] },
    { id: "interior", name: "Floor mats and interior", minutes: 90,
      photos: {0: "images/mats.jpg", 1: "images/mats-after.jpg", 2: "https://images.pexels.com/photos/28055130/pexels-photo-28055130.jpeg?auto=compress&cs=tinysrgb&w=700", 3: "https://images.pexels.com/photos/8886311/pexels-photo-8886311.jpeg?auto=compress&cs=tinysrgb&w=700"},
      options: ["7D luxury mats", "3D moulded mats", "Rubber mats", "Carpet mats", "Boot mat", "Floor lamination", "Door trim", "Sunshades", "Armrest", "Perfume"] },
    { id: "screen", name: "Screens", photos: {0: "images/screen-large.jpg", "1": "images/screen-carplay.jpg"}, minutes: 150,
      options: ["Android touchscreen", "Wireless CarPlay and Android Auto", "Rear seat screens", "Head-up display"] },
    { id: "audio", name: "Speakers and bass", photos: {0: "images/audio-door.jpg"}, minutes: 180,
      options: ["Door speakers", "Subwoofer", "Amplifier", "Door damping"] },
    { id: "lights", name: "Lighting", photos: {0: "images/light-cabin.jpg", "1": "images/light-footwell.jpg", "2": "images/light-lamp.jpg", "5": "images/light-halo.jpg"}, minutes: 120,
      options: ["Ambient cabin lights", "Footwell lights", "LED headlights", "Projector headlights", "Fog lamps", "Daytime running lights"] },
    { id: "safety", name: "Safety and parking", photos: {0: "images/cam-rear.jpg", "1": "images/cam-360.jpg"}, minutes: 120,
      options: ["Reverse camera", "360 camera", "Parking sensors", "Dashcam", "Alarm and central lock", "Tyre pressure monitor"] },
    { id: "paint", name: "Paint and detailing", photos: {0: "images/paint-ceramic.jpg", "1": "images/paint-ppf.jpg", "2": "images/paint-foam.jpg"}, minutes: 480,
      options: ["Ceramic coating", "Paint protection film", "Polish and scratch removal", "Headlight restoration", "Interior deep clean"] },
    { id: "exterior", name: "Exterior styling", photos: {0: "images/wheel-gold.jpg", "7": "images/paint-wrap.jpg"}, minutes: 120,
      options: ["Alloy wheels", "Chrome or blackout trim", "Door visors", "Side steps", "Spoiler", "Mud flaps", "Body cover", "Vinyl wrap"] }
  ],

  // List in "What do you want done?", top to bottom. "max" is how many photos to show.
  groups: [
    { name: "Seat covers", show: ["seats"], max: 4 },
    { name: "Mats", show: ["interior"] },
    { name: "Lights", show: ["lights"] },
    { name: "Screens and sound", show: ["screen", "audio", "safety"] },
    { name: "Paint and wheels", show: ["paint", "exterior"] }
  ],

// Full-screen seat styles. "id" must be unique.
  seatColours: [
    { id: "quilt", name: "Black quilted", text: "Diamond stitch with light piping", image: "images/seat-quilt.jpg", main: "#26272a", side: "#8d8f94" },
    { id: "red",   name: "Full red",      text: "Red leather with black sides",     image: "images/seat-red.jpg",   main: "#d3121f", side: "#17181a" },
    { id: "tan",   name: "Tan ribbed",    text: "Warm tan, stitched in long ribs",  image: "images/seat-tan.jpg",   main: "#9a5418", side: "#5a2c0a" },
    { id: "sport", name: "Yellow line",   text: "Black leather, yellow piping",     image: "images/seat-sport.jpg", main: "#26272a", side: "#ffd400" },
    { id: "cream", name: "Cream",         text: "Light leather for an airy cabin",  image: "images/seat-cream.jpg", main: "#e4d3bd", side: "#b99f84" }
  ],

  // BEFORE AND AFTER: put the shop's real jobs here.
  // Take both photos from the same spot, same zoom, same light.
  // sameCar: true shows a drag slider. false shows two photos side by side.
  work: [
    { title: "Seat covers on a Mahindra Marazzo", before: "images/seatcover-before.jpg", after: "images/seatcover-after.jpg", sameCar: true, ratio: "3/4", add: "seats.8" },
    { title: "3D mats in a VW Virtus", before: "images/mats-before.jpg", after: "images/mats-after.jpg", sameCar: false, ratio: "540/1200", add: "interior.1" },
    { title: "Footwell lights in a Toyota Hycross", before: "images/ambient-before.jpg", after: "images/ambient-after.jpg", sameCar: true, ratio: "4/3", add: "lights.1" },
    { title: "Projector fog lamps on a Toyota Hycross", before: "images/fog-before.jpg", after: "images/fog-after.jpg", sameCar: true, ratio: "4/3", add: "lights.4" },
    { title: "10 inch touchscreen in a Honda City", before: "images/screen-before.jpg", after: "images/screen-after.jpg", sameCar: false, ratio: "2/1", add: "screen.0" },
    { title: "Leather steering wheel on a Maruti XL6", before: "images/steering-before.jpg", after: "images/steering-after.jpg", sameCar: false, ratio: "4/3", add: "seats.7" },
    { title: "Foam wash and polish", before: "images/wash-before.jpg", after: "images/wash-after.jpg", sameCar: true, ratio: "1264/570", add: "paint.2" },
    { title: "Plain seats to full red leather", before: "images/seat-plain.jpg", after: "images/seat-red.jpg", sameCar: false, ratio: "1400/860", add: "seats.3" }
  ],


  // Only keep promises the shop really follows
  whyUs: [
    { topic: "Fit",           us: "Covers cut for your model and variant",            other: "One size stretched over every seat" },
    { topic: "Wiring",        us: "Plug-in connectors, no factory wires cut",         other: "Wires cut and taped behind the dash" },
    { topic: "Price",         us: "Written quote first. Work starts after you agree", other: "Price changes once the car is open" },
    { topic: "Time",          us: "A booked slot, with a finish time",                other: "Leave the car and keep calling" },
    { topic: "After fitting", us: "Free re-check within 30 days",                     other: "You are on your own" }
  ],

  // Add REAL customer reviews only. The section stays hidden while this is empty.
  // Example: { text: "...", name: "...", source: "Google" }
  reviews: [],

  faqs: [
    { q: "How do I get the price?", a: "Pick what you want and send it on WhatsApp. The owner checks your car model and replies with the price. Nothing starts until you agree." },
    { q: "Will this affect my car warranty?", a: "Seat covers and mats do not touch the car's wiring. For screens and lights we use plug-in connectors. Warranty terms differ by brand, so check with your dealer if your car is still covered." },
    { q: "Do covers block the side airbags?", a: "Tell us if your seats have side airbags. Those covers need a special seam on the side so the airbag can open." },
    { q: "Do I need to pay to book a slot?", a: "No. Booking is free, and you can change the time on WhatsApp." }
  ]
};
if (typeof module !== "undefined") module.exports = SHOP;
