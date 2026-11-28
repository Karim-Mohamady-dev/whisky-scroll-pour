# Ember & Oak — Whisky Scroll-Pour

An **original rebuild** from the frames of SmartDuke Technologies Facebook reel 7
("Free tutorial") — a dark amber whisky site that pours as you scroll. No source
code from the seller was used or copied — the layout, copy and all code were
written from scratch from what the reel shows.

## What it is

A near-black brown whisky site with amber/gold accents and an elegant serif
display font, under the invented brand "Ember & Oak":

| # | Bottle | Demo price |
|---|--------|-----------|
| 1 | Highland 12 | $89 |
| 2 | Islay Smoke | $112 |
| 3 | Speyside Gold | $74 |

All bottles and prices are invented examples. Adults only (18+) — demo store,
no real alcohol is sold.

## Key interaction — the scroll-pour

A ~300vh sticky hero section: a large SVG whisky tumbler with one ice sphere
stays fixed while the user scrolls, and its amber fill level rises with real
scroll progress (computed from the section's bounding rect), with a live %
readout and stage labels that switch as it fills: "The first drop" →
"Two fingers" → "The sphere" → "No hurry." The tagline from the reel is kept:
"One sphere. Two fingers. No hurry." — with the hint "Scroll it / It pours".
"Fill the glass" / "Empty the glass" buttons jump the scroll for users who
prefer not to scroll. `prefers-reduced-motion` shows the glass full.

## Features

- React + TypeScript + Vite + Tailwind v4, bilingual EN/AR with full RTL and a
  saved language preference (localStorage key `whisky-scroll-pour-lang`).
- Header with brand, nav (The Pour, Bottles, Tasting, Ritual), language toggle
  and bag with live count.
- Bottles: 3 SVG bottles with distinct label colours. Clicking a bottle reveals
  its tasting notes (nose / palate / finish) and an "Add to bag" button with a
  quantity stepper.
- Tasting-notes section (nose / palate / finish) and a 3-step "How to pour"
  ritual section.
- Bag drawer with quantities, remove, subtotal, and a validated demo checkout
  (name + email validation) returning a demo order number — no payment.
  Bag and language persist in localStorage.
- Footer: newsletter signup with email validation, a responsible-drinking note
  and the demo / adults-only note.
- CSS/SVG visuals only — no external photos. Phosphor icons. No literal
  `{{...}}` placeholders anywhere.

## Run

```bash
npm install
npm run build
npm run preview
```

Local build + verification only. Not pushed to GitHub, not deployed to Vercel.
