# HDPE Product Page v2 — Full Page
Vanilla HTML · CSS · JavaScript — no frameworks, no npm required.

## Folder Structure (from scratch)

```
hdpe-product-page/
├── index.html          ← Full page HTML (13 sections)
├── styles.css          ← All styles + responsive breakpoints
├── script.js           ← All JavaScript interactions
├── assets/             ← Product & application images
│   ├── product-1.jpg   ← Hero carousel: HDPE pipe installation
│   ├── product-2.jpg   ← Hero carousel: coil pipe close-up
│   ├── product-3.jpg   ← Hero carousel: fusion joint
│   ├── product-4.jpg   ← Hero carousel: large coil
│   ├── app-1.jpg       ← Applications: Polymer Manufacturing
│   ├── app-2.jpg       ← Applications: Polymer Manufacturing (2)
│   ├── app-3.jpg       ← Applications: Municipal Water
│   ├── app-4.jpg       ← Applications: Industrial Process
│   ├── app-5.jpg       ← Applications: Agricultural Irrigation
│   ├── process-1.jpg   ← Process section: raw material / sizing / packaging
│   └── process-2.jpg   ← Process section: extrusion / testing
└── README.md
```

> **No images?** SVG placeholders are auto-generated for every missing image.
> You can add real photos at any time — just drop them in `assets/`.

---

## Setup (absolute zero → running)

```bash
# 1. Create the folder
mkdir hdpe-product-page
cd hdpe-product-page
mkdir assets

# 2. Copy the 3 source files here:
#    index.html, styles.css, script.js

# 3. (Optional) add your real product photos to assets/

# 4. Open in browser
open index.html
# — or use a local server:
python3 -m http.server 8080   # then visit http://localhost:8080
npx serve .                   # Node alternative
```

---

## Responsive Breakpoints

| Viewport  | Horizontal pad | Vertical pad |
|-----------|---------------|-------------|
| ≥ 1440px  | 100px | 100px |
| ≤ 1200px  | 80px  | 80px  |
| ≤ 1080px  | 60px  | 80px  |
| ≤ 800px   | 48px  | 80px  |
| ≤ 480px   | 16px  | 48px  |

Max content width: **1240px** on all sections.

---

## Sections

| # | Section |
|---|---------|
| 1 | Top navigation (sticky-aware) + breadcrumb |
| 2 | Hero: headline, features, pricing card, image carousel with zoom |
| 3 | Technical Specifications table |
| 4 | Built to Last — 6 feature cards |
| 5 | FAQ accordion (4 items + email capture) |
| 6 | Applications horizontal scroll carousel |
| 7 | Manufacturing process stepper (5 steps) |
| 8 | Testimonials (2-col) |
| 9 | Product portfolio (3-col cards) |
| 10 | "Didn't find what you're looking for?" CTA |
| 11 | Resources & Downloads |
| 12 | Dark CTA band with contact details |
| 13 | Footer (4-col) |

---

## Key Features

- **Sticky bar** — appears on scroll down, hides on scroll up
- **Carousel** — arrows, thumbnails, autoplay, touch/swipe, keyboard nav
- **Zoom lens** — mouse-tracking magnified preview on carousel hover
- **Process stepper** — click any step tab to switch the content panel
- **Applications drag-scroll** — drag or use arrow buttons to scroll
- **Quote modal** — triggered from 7 different buttons across the page
- **Datasheet modal** — triggered from specs section, sticky bar, resources
- **FAQ accordion** — native `<details>` with animated +/× icon
- **Toast notifications** — appear after form submissions
- **Accessibility** — ARIA roles, focus traps, keyboard nav, reduced-motion
