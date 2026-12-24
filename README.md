# Aavaran Car Studio

A car decor website. Customers see before and after, pick upgrades, and send the list on WhatsApp. The owner replies with the price.

## Open it

Double-click `START-WEBSITE.bat`.

- Website: http://localhost:3000
- Owner screen: http://localhost:3000/owner
- Owner password: created on first start in `data/owner-password.txt`

On your PC it needs Node.js 18 or newer, with no other installs. Without Node.js, `public/index.html` opens in demo mode, where bookings stay in that one browser.

## Set it up for a new shop

1. Copy the whole folder, without `data`.
2. Edit `public/shop-settings.js`: name, WhatsApp number, address, hours, catalogue, job times and promises.
3. Replace the pictures in `public/images`, keeping the same file names. For before/after pairs, shoot both photos from the same spot.
4. Update the description near the top of `public/index.html`, and draw a new `public/images/icon.svg`.

The catalogue, job times, hours and "why us" promises are samples. Confirm every one with the shop. Add only real customer reviews.

## Slot rules

- A job blocks its full working time, so 3 hours of work can't be booked at 6 pm.
- `bays` is how many cars can be worked on together. When all are busy, the time closes.
- Jobs longer than one day block the whole first day. The owner should close the next day if needed.
- New requests hold their slot. Cancelling one opens it again.

## Put it online (GitHub and Netlify)

`netlify.toml` and `netlify/functions/api.mjs` are for the online version. Bookings are kept in Netlify Blobs, not in a file. `server.js` is only for running it on your own PC.

1. In Netlify: Add new project, Import from GitHub, choose this repo, Deploy. All settings are read from `netlify.toml`.
2. Project configuration, Environment variables: add `OWNER_PASSWORD` with your own strong password.
3. Deploys, Trigger deploy. The owner screen is at `/owner`.

After that, every push to `main` goes live by itself. Changing `OWNER_PASSWORD` signs everybody out after the next deploy.

`data/` (bookings and password on this PC) is never sent to GitHub. Bookings on the PC and bookings online are separate.

## Put in the shop's own photos

1. Before and after: take both photos from the same spot, same zoom, same light. Save them in `public/images` and edit `work` in `shop-settings.js`.
2. Products: each option can have its own picture, under `photos` in `shop-settings.js`.
3. Seat styles: edit `seatColours`.
4. Opening screen: the car is `public/images/hero/car.webp` (`car-m.webp` on phones). The moving wall uses the photos in `public/images/wall`. Replace a photo with the same file name to change it. The number plate shows the shop name from the settings.
5. The price form asks only for car brand and model. Year, time slot and note can be switched on again under `form` in `public/shop-settings.js`.

## Credits

Photos: Pexels licence, free for commercial use. IDs: 4639907 (opening screen car, edited), 6969040, 6873191 and 6873074 (foam and clean, the same car), 10054684, 18198200, 8886310, 5507145, 9635580, 7343052, 15223424, 31574010, 8886311, 34193456, 20653991, 9604953, 5135281, 15394304, 6873190, 11500967, 4062452, 14667462, 14231701, 20051468, 6872591, 9648649, 10126665, 6872163. They are samples: do not present them as the shop's customers.
Animation: GSAP, standard no charge licence. Fonts: Instrument Sans and Anek Devanagari, SIL Open Font License. The distance map was made with Depth Anything V2 Small (Apache 2.0).
