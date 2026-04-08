# WallCal — Interactive Wall Calendar

A polished, competition-grade interactive wall calendar built with React + Vite.

## 🚀 Run in 3 Commands

```bash
cd wallcal
npm install
npm run dev
```

Then open → **http://localhost:5173**

## ✅ Features

### Core Requirements
- **Wall Calendar Aesthetic** — Spiral binding, per-month hero landscape photo, month name on color-matched gradient
- **Day Range Selector** — Click start → hover preview → click end. Filled accent for start/end, tinted band in-between
- **Integrated Notes** — Context-aware label (Monthly / Single Day / Range). Persists with `localStorage`
- **Fully Responsive**:
  - Desktop (>1100px): 3-column — image | calendar grid | notes panel
  - Tablet (760–1100px): 2-column + floating notes button
  - Mobile (<760px): Stacked vertically + slide-up notes drawer

### Creative Extras
- **Dynamic accent color** — each of the 12 months has its own color that drives every interactive element
- **Ken Burns effect** — hero image slowly zooms in after load
- **Animated grid transitions** — direction-aware slide on month change
- **Light / Dark theme** toggle
- **Holiday markers** — red dot on holiday dates + toast popup
- **"Today" button** — jump back to current month
- **Note dot indicators** — subtle dot under days with saved notes
- **Day count** — shows "X days selected" when range is active

## 📁 Project Structure

```
wallcal/
├── index.html
├── vite.config.js
├── package.json
└── src/
    ├── main.jsx          ← React entry point
    ├── index.css         ← Global reset (fullscreen)
    ├── App.jsx           ← Mounts WallCalendar
    └── WallCalendar.jsx  ← The entire component
```
