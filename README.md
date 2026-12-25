# Sushiman

**See it live: https://sushi-website-main.vercel.app/**

See your table before you book it. A concept sushi restaurant by Daljit Kaur.

It began as a simple landing page. Now you scroll through a nigiri as it comes apart, take plates off a moving 3D belt, sit down at any table to see the view from your seat, and find that table laid with your plates and your name.

**Front end:** React, Vite, Three.js (React Three Fiber), Lenis
**Back end:** Node.js functions on Vercel, PostgreSQL

All the 3D food and furniture is made in code. The menu pictures are taken from the same models. This isn't a real restaurant, and no payment is taken.

## Features
- 3D nigiri, conveyor belt, restaurant, seven tables and a chef
- Day and night light that follows the time you choose
- Table booking: one table can never be booked twice for the same time, even if two people press at the same moment
- Booking code, calendar file and cancelling
- Staff page at `/#/staff` with the day's tables
- Works on phone, tablet and computer, with a simpler page where 3D is off

## Run it
Needs Node.js 20.19 or newer.
```
npm install
npm run dev
```
Open http://localhost:3000. A small local database is created in `.data`, and the terminal shows a staff password for that run. `npm test` checks the booking system.

## Put it online
1. In Vercel, open the project, then **Storage**, and connect a Postgres database. One Neon database can serve several projects, because every table here starts with `sushi_`.
2. In **Settings, Environment Variables**, add `ADMIN_PASSWORD` with at least 12 characters.
3. Redeploy. The tables are created on the first visit.

Without a database the site runs as a preview, and bookings stay in the visitor's browser.
