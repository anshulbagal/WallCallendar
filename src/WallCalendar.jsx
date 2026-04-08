import { useState, useEffect, useRef } from "react";

/* ─── DATA ──────────────────────────────────────────────────── */
const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];
const DAYS_SHORT = ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];

const MONTH_CONFIG = {
  0:  { img:"https://images.unsplash.com/photo-1517299321609-52687d1bc55a?w=1200&q=85", accent:"#3b82f6", label:"Winter Peaks" },
  1:  { img:"https://images.unsplash.com/photo-1508739773434-c26b3d09e071?w=1200&q=85", accent:"#a78bfa", label:"Frozen Lake" },
  2:  { img:"https://images.unsplash.com/photo-1522748906645-95d8adfd52c7?w=1200&q=85", accent:"#f472b6", label:"Cherry Blossom" },
  3:  { img:"https://images.unsplash.com/photo-1462275646964-a0e3386b89fa?w=1200&q=85", accent:"#34d399", label:"Spring Meadow" },
  4:  { img:"https://images.unsplash.com/photo-1490730141103-6cac27aaab94?w=1200&q=85", accent:"#fbbf24", label:"Golden Hour" },
  5:  { img:"https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1200&q=85", accent:"#f97316", label:"Mountain Summit" },
  6:  { img:"https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1200&q=85", accent:"#06b6d4", label:"Ocean Horizon" },
  7:  { img:"https://images.unsplash.com/photo-1501854140801-50d01698950b?w=1200&q=85", accent:"#10b981", label:"Forest Canopy" },
  8:  { img:"https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=1200&q=85", accent:"#d97706", label:"Autumn Trail" },
  9:  { img:"https://images.unsplash.com/photo-1508739773434-c26b3d09e071?w=1200&q=85", accent:"#ef4444", label:"Harvest Fields" },
  10: { img:"https://images.unsplash.com/photo-1477601263568-180e2c6d046e?w=1200&q=85", accent:"#8b5cf6", label:"Misty Morning" },
  11: { img:"https://images.unsplash.com/photo-1491002052546-bf38f186af56?w=1200&q=85", accent:"#60a5fa", label:"Snow & Silence" },
};

const HOLIDAYS = {
  "1-1":"New Year's Day 🎉","2-14":"Valentine's Day 💝","3-8":"Women's Day 🌸",
  "4-1":"April Fools' 😄","5-1":"Labour Day ✊","6-21":"Summer Solstice ☀️",
  "8-15":"Independence Day 🇮🇳","10-2":"Gandhi Jayanti 🕊️","10-31":"Halloween 🎃",
  "11-1":"All Saints Day 🕯️","12-25":"Christmas 🎄","12-31":"New Year's Eve 🥂",
};

/* ─── HELPERS ──────────────────────────────────────────────── */
const getDays  = (y, m) => new Date(y, m + 1, 0).getDate();
const getFirst = (y, m) => { const d = new Date(y, m, 1).getDay(); return d === 0 ? 6 : d - 1; };
const toNum    = d => d ? d.year * 10000 + d.month * 100 + d.day : 0;
const sameDay  = (a, b) => a && b && a.year === b.year && a.month === b.month && a.day === b.day;

function inRange(date, a, b) {
  if (!a || !b || !date) return false;
  const d = toNum(date), lo = Math.min(toNum(a), toNum(b)), hi = Math.max(toNum(a), toNum(b));
  return d > lo && d < hi;
}
function isRangeStart(date, a, b) {
  if (!a) return false;
  if (!b) return sameDay(date, a);
  return sameDay(date, toNum(a) <= toNum(b) ? a : b);
}
function isRangeEnd(date, a, b) {
  if (!a || !b) return false;
  return sameDay(date, toNum(a) <= toNum(b) ? b : a);
}

/* ─── COMPONENT ────────────────────────────────────────────── */
export default function WallCalendar() {
  const now = new Date();
  const [month, setMonth]           = useState(now.getMonth());
  const [year, setYear]             = useState(now.getFullYear());
  const [rangeA, setRangeA]         = useState(null);
  const [rangeB, setRangeB]         = useState(null);
  const [hover, setHover]           = useState(null);
  const [notes, setNotes]           = useState(() => {
    try { return JSON.parse(localStorage.getItem("wc_notes") || "{}"); } catch { return {}; }
  });
  const [noteText, setNoteText]     = useState("");
  const [noteKey, setNoteKey]       = useState("monthly");
  const [dark, setDark]             = useState(false);
  const [imgLoaded, setImgLoaded]   = useState(false);
  const [animKey, setAnimKey]       = useState(0);
  const [animDir, setAnimDir]       = useState(1);
  const [toast, setToast]           = useState(null);
  const [mobileNotes, setMobileNotes] = useState(false);
  const [savedFlash, setSavedFlash] = useState(0);
  const toastRef = useRef(null);
  const saveRef  = useRef(null);

  const cfg          = MONTH_CONFIG[month];
  const accent       = cfg.accent;
  const daysInMonth  = getDays(year, month);
  const firstDay     = getFirst(year, month);
  const today        = { year: now.getFullYear(), month: now.getMonth(), day: now.getDate() };
  const activeEnd    = rangeB || (rangeA && hover ? hover : null);

  /* persist notes */
  useEffect(() => {
    try { localStorage.setItem("wc_notes", JSON.stringify(notes)); } catch {}
  }, [notes]);

  /* sync textarea with key */
  useEffect(() => { setNoteText(notes[noteKey] || ""); }, [noteKey, notes]);

  /* preload image on month change */
  useEffect(() => {
    setImgLoaded(false);
    const img = new Image();
    img.src = cfg.img;
    img.onload = () => setImgLoaded(true);
  }, [month]);

  function navigate(dir) {
    setAnimDir(dir);
    setAnimKey(k => k + 1);
    setMonth(m => {
      let nm = m + dir;
      if (nm > 11) { setYear(y => y + 1); return 0; }
      if (nm < 0)  { setYear(y => y - 1); return 11; }
      return nm;
    });
    setRangeA(null); setRangeB(null); setHover(null);
    setNoteKey("monthly");
  }

  function showToast(msg) {
    clearTimeout(toastRef.current);
    setToast(msg);
    toastRef.current = setTimeout(() => setToast(null), 2800);
  }

  function handleDayClick(day) {
    const d   = { year, month, day };
    const hol = HOLIDAYS[`${month + 1}-${day}`];
    if (hol) showToast(hol);
    if (!rangeA || (rangeA && rangeB)) {
      setRangeA(d); setRangeB(null);
      setNoteKey(`${year}-${month}-${day}`);
    } else {
      setRangeB(d);
      setNoteKey(`range-${Math.min(toNum(rangeA), toNum(d))}`);
    }
  }

  function saveNote(val) {
    setNoteText(val);
    setNotes(p => ({ ...p, [noteKey]: val }));
  }

  function handleSaveBtn() {
    saveNote(noteText);
    clearTimeout(saveRef.current);
    setSavedFlash(f => f + 1);
    saveRef.current = setTimeout(() => setSavedFlash(0), 2000);
  }

  const noteLabel = (() => {
    if (rangeA && rangeB) {
      const lo = toNum(rangeA) < toNum(rangeB) ? rangeA : rangeB;
      const hi = toNum(rangeA) < toNum(rangeB) ? rangeB : rangeA;
      return `${MONTHS[lo.month]} ${lo.day} – ${hi.day}, ${hi.year}`;
    }
    if (rangeA) return `${MONTHS[rangeA.month]} ${rangeA.day}, ${rangeA.year}`;
    return `${MONTHS[month]} ${year}`;
  })();

  const dayCount = rangeA && activeEnd
    ? Math.abs((new Date(activeEnd.year, activeEnd.month, activeEnd.day)
      - new Date(rangeA.year, rangeA.month, rangeA.day)) / 86400000)
    : 0;

  /* ── COUNTDOWN LOGIC ── */
  const countdown = (() => {
    const todayMs = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();

    // Priority 1: countdown to selected range end date
    if (rangeA && rangeB) {
      const hi = toNum(rangeA) < toNum(rangeB) ? rangeB : rangeA;
      const endMs = new Date(hi.year, hi.month, hi.day).getTime();
      const diff = Math.round((endMs - todayMs) / 86400000);
      if (diff > 0)  return { days: diff, label: `until end of selected range`, emoji: "🎯", type: "range" };
      if (diff === 0) return { days: 0,   label: `Selected range ends today`,    emoji: "🎯", type: "today" };
      if (diff < 0)  return { days: Math.abs(diff), label: `since range ended`,  emoji: "🎯", type: "past" };
    }

    // Priority 2: countdown to single selected date
    if (rangeA && !rangeB) {
      const selMs = new Date(rangeA.year, rangeA.month, rangeA.day).getTime();
      const diff = Math.round((selMs - todayMs) / 86400000);
      if (diff > 0)  return { days: diff, label: `until ${MONTHS[rangeA.month]} ${rangeA.day}`, emoji: "📌", type: "range" };
      if (diff === 0) return { days: 0,   label: `Today is the selected date`,                  emoji: "📌", type: "today" };
      if (diff < 0)  return { days: Math.abs(diff), label: `since ${MONTHS[rangeA.month]} ${rangeA.day}`, emoji: "📌", type: "past" };
    }

    // Priority 3: next upcoming holiday
    const allHolidays = Object.entries(HOLIDAYS).map(([key, name]) => {
      const [m, d] = key.split("-").map(Number);
      let hYear = now.getFullYear();
      let hMs = new Date(hYear, m - 1, d).getTime();
      if (hMs < todayMs) { hYear += 1; hMs = new Date(hYear, m - 1, d).getTime(); }
      return { ms: hMs, name, days: Math.round((hMs - todayMs) / 86400000) };
    });
    allHolidays.sort((a, b) => a.ms - b.ms);
    const next = allHolidays[0];
    if (next.days === 0) return { days: 0,         label: `Today — ${next.name}`,        emoji: "🎉", type: "today" };
    return              { days: next.days,          label: `until ${next.name}`,           emoji: "🎉", type: "holiday" };
  })();

  /* build cells array */
  const cells = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  /* ─── STYLES ─────────────────────────────────────────────── */
  const css = `
    @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,600;0,700;1,300;1,400&family=Outfit:wght@300;400;500;600&display=swap');

    :root {
      --accent  : ${accent};
      --adim    : ${accent}28;
      --t1      : ${dark ? "#e8e4dc" : "#1a1714"};
      --t2      : ${dark ? "#6b6760" : "#9a9088"};
      --t3      : ${dark ? "#44413e" : "#c0b8b0"};
      --bg      : ${dark ? "#0c0c0d" : "#ede9e1"};
      --s1      : ${dark ? "#141416" : "#faf7f2"};
      --s2      : ${dark ? "#1c1c1f" : "#f0ebe3"};
      --border  : ${dark ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.08)"};
      --shadow  : ${dark ? "rgba(0,0,0,0.65)" : "rgba(0,0,0,0.13)"};
    }

    body {
      font-family: 'Outfit', sans-serif;
      background: var(--bg);
      color: var(--t1);
      transition: background 0.5s, color 0.4s;
    }

    /* ── TOPBAR ── */
    .tb {
      position: sticky; top: 0; z-index: 50;
      width: 100%;
      background: var(--s1);
      border-bottom: 1px solid var(--border);
      backdrop-filter: blur(16px);
      display: flex; align-items: center; justify-content: space-between;
      padding: 14px 32px;
    }
    .tb-brand {
      font-family: 'Cormorant Garamond', serif;
      font-size: 22px; font-weight: 700; letter-spacing: 0.03em; color: var(--t1);
    }
    .tb-brand em { color: ${accent}; font-style: normal; }
    .tb-btns { display: flex; gap: 8px; }
    .tb-btn {
      background: var(--s2); border: 1px solid var(--border);
      border-radius: 8px; padding: 7px 16px;
      font-family: 'Outfit', sans-serif; font-size: 11px; font-weight: 500;
      letter-spacing: 0.08em; text-transform: uppercase;
      color: var(--t2); cursor: pointer; transition: all 0.18s;
    }
    .tb-btn:hover  { border-color: ${accent}; color: ${accent}; }
    .tb-btn.active { background: ${accent}18; border-color: ${accent}; color: ${accent}; }

    /* ── LAYOUT ── */
    .layout {
      width: 100%; max-width: 1380px;
      margin: 0 auto;
      padding: 28px 24px 48px;
      display: grid;
      grid-template-columns: 400px 1fr 300px;
      gap: 20px;
      min-height: calc(100vh - 57px);
      align-items: start;
    }

    /* ── IMAGE CARD ── */
    .img-card {
      border-radius: 20px; overflow: hidden; position: relative;
      background: #111;
      box-shadow: 0 30px 80px var(--shadow);
      display: flex; flex-direction: column;
      min-height: 600px;
      position: sticky; top: 77px;
    }
    .spiral {
      position: absolute; top: 0; left: 0; right: 0;
      height: 34px; z-index: 5;
      background: ${dark ? "#1e1e22" : "#d8d3c9"};
      border-bottom: 2px solid ${dark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.1)"};
      display: flex; align-items: center; justify-content: center; gap: 15px;
    }
    .s-hole {
      width: 15px; height: 15px; border-radius: 50%; flex-shrink: 0;
      background: ${dark ? "#0a0a0b" : "#b0aa9e"};
      border: 2px solid ${dark ? "#333" : "#9e9890"};
      box-shadow: inset 0 2px 4px rgba(0,0,0,0.45);
    }
    .h-img {
      flex: 1; width: 100%; object-fit: cover; display: block;
      margin-top: 34px;
      opacity: ${imgLoaded ? 1 : 0};
      transform: scale(${imgLoaded ? "1.04" : "1"});
      transition: opacity 0.85s ease, transform 9s ease;
      min-height: 400px;
    }
    .img-ov {
      position: absolute; inset: 0;
      background: linear-gradient(to bottom, transparent 30%, rgba(0,0,0,0.15) 60%, rgba(0,0,0,0.82) 100%);
      pointer-events: none;
    }
    .p-nav {
      position: absolute; top: 50%; transform: translateY(-50%);
      z-index: 8; width: 42px; height: 42px; border-radius: 50%;
      background: rgba(255,255,255,0.14); backdrop-filter: blur(8px);
      border: 1px solid rgba(255,255,255,0.22);
      display: flex; align-items: center; justify-content: center;
      cursor: pointer; color: #fff; font-size: 20px; transition: all 0.18s;
    }
    .p-nav:hover { background: rgba(255,255,255,0.28); transform: translateY(-50%) scale(1.1); }
    .p-prev { left: 12px; } .p-next { right: 12px; }
    .m-overlay {
      position: absolute; bottom: 0; left: 0; right: 0;
      padding: 36px 28px 28px; z-index: 4;
      background: linear-gradient(to top, ${accent}f2 0%, ${accent}a8 45%, transparent 100%);
    }
    .m-yr { font-size: 11px; font-weight: 300; letter-spacing: 0.28em; text-transform: uppercase; color: rgba(255,255,255,0.7); margin-bottom: 3px; }
    .m-nm { font-family: 'Cormorant Garamond', serif; font-size: 54px; font-weight: 700; color: #fff; line-height: 1; }
    .m-lb { font-size: 11px; color: rgba(255,255,255,0.65); margin-top: 8px; font-style: italic; letter-spacing: 0.07em; }

    /* ── GRID CARD ── */
    .gc {
      background: var(--s1); border-radius: 20px;
      border: 1px solid var(--border);
      box-shadow: 0 8px 40px var(--shadow);
      padding: 28px 26px 22px;
      display: flex; flex-direction: column; gap: 18px;
    }
    .gc-top { display: flex; align-items: center; justify-content: space-between; }
    .gc-title {
      font-family: 'Cormorant Garamond', serif;
      font-size: 28px; font-weight: 600; color: var(--t1);
    }
    .gc-navs { display: flex; gap: 8px; }
    .gnav {
      width: 36px; height: 36px; border-radius: 10px;
      border: 1.5px solid var(--border); background: none;
      display: flex; align-items: center; justify-content: center;
      cursor: pointer; color: var(--t2); font-size: 15px; transition: all 0.18s;
    }
    .gnav:hover { border-color: ${accent}; color: ${accent}; background: ${accent}14; }

    .dh-row {
      display: grid; grid-template-columns: repeat(7,1fr); gap: 3px;
      padding-bottom: 10px; border-bottom: 1px solid var(--border);
    }
    .dh {
      text-align: center; font-size: 10px; font-weight: 600;
      letter-spacing: 0.12em; text-transform: uppercase; color: var(--t3); padding: 3px 0;
    }
    .dh.we { color: ${accent}; }

    @keyframes gridSlideIn {
      from { opacity: 0; transform: translateY(${animDir > 0 ? "-10px" : "10px"}); }
      to   { opacity: 1; transform: translateY(0); }
    }
    .dg {
      display: grid; grid-template-columns: repeat(7,1fr); gap: 3px;
      animation: gridSlideIn 0.3s cubic-bezier(.22,1,.36,1) forwards;
    }

    .dc {
      aspect-ratio: 1; display: flex; align-items: center; justify-content: center;
      border-radius: 10px; cursor: pointer; font-size: 13.5px; font-weight: 400;
      color: var(--t1); position: relative; user-select: none;
      transition: background 0.12s, color 0.12s, transform 0.1s;
    }
    .dc:hover { background: var(--s2); transform: scale(1.12); z-index: 1; }
    .dc.emp  { pointer-events: none; }
    .dc.we   { color: ${accent}; }
    .dc.tod  { font-weight: 700; }
    .dc.tod::before {
      content: ''; position: absolute; inset: 0;
      border-radius: 10px; border: 2px solid ${accent}88;
    }
    .dc.rs {
      background: ${accent} !important; color: #fff !important;
      font-weight: 700; z-index: 2; border-radius: 10px 3px 3px 10px;
    }
    .dc.re {
      background: ${accent} !important; color: #fff !important;
      font-weight: 700; z-index: 2; border-radius: 3px 10px 10px 3px;
    }
    .dc.rs.re { border-radius: 10px !important; }
    .dc.ir    { background: ${accent}22; border-radius: 0; }
    .dc.hol::after {
      content: ''; position: absolute; top: 4px; right: 4px;
      width: 5px; height: 5px; border-radius: 50%; background: #ef4444;
    }
    .dc.hn .nd {
      position: absolute; bottom: 4px; left: 50%; transform: translateX(-50%);
      width: 4px; height: 4px; border-radius: 50%; background: ${accent};
    }

    .rng-bar {
      display: flex; align-items: center; justify-content: space-between;
      padding: 10px 14px;
      background: var(--s2); border-radius: 10px; border: 1px solid var(--border);
    }
    .rng-txt  { font-size: 12px; color: var(--t2); font-style: italic; }
    .rng-cnt  { font-size: 12px; font-weight: 600; color: ${accent}; }
    .rng-clr  {
      background: none; border: none; font-size: 11px; color: var(--t3);
      cursor: pointer; font-family: inherit; padding: 2px 6px;
      border-radius: 4px; transition: color 0.18s;
    }
    .rng-clr:hover { color: #ef4444; }

    /* ── NOTES CARD ── */
    .nc {
      background: var(--s1); border-radius: 20px;
      border: 1px solid var(--border);
      box-shadow: 0 8px 40px var(--shadow);
      padding: 24px 22px;
      display: flex; flex-direction: column; gap: 14px;
      position: sticky; top: 77px;
    }
    .nc-label {
      font-size: 10px; font-weight: 600; letter-spacing: 0.2em;
      text-transform: uppercase; color: var(--t3);
      display: flex; align-items: center; gap: 8px;
    }
    .nc-label-bar { display: block; width: 16px; height: 2px; background: ${accent}; border-radius: 2px; }
    .nc-ctx {
      font-family: 'Cormorant Garamond', serif; font-size: 15px;
      font-style: italic; color: ${accent}; min-height: 20px; line-height: 1.4;
    }
    .nc-ta {
      flex: 1; min-height: 130px; resize: none;
      background: var(--s2); border: 1.5px solid var(--border);
      border-radius: 12px; padding: 12px 14px;
      font-family: 'Outfit', sans-serif; font-size: 13.5px;
      line-height: 1.75; color: var(--t1); outline: none;
      transition: border-color 0.2s, background 0.3s;
    }
    .nc-ta:focus { border-color: ${accent}; }
    .nc-ta::placeholder { color: var(--t3); font-style: italic; }
    .nc-actions { display: flex; align-items: center; justify-content: flex-end; gap: 10px; }
    .nc-clear {
      background: none; border: none; font-size: 11px; color: var(--t3);
      cursor: pointer; font-family: inherit; padding: 2px 6px;
      border-radius: 4px; transition: color 0.18s;
    }
    .nc-clear:hover { color: #ef4444; }
    .nc-save {
      padding: 8px 20px; border-radius: 8px;
      background: ${accent}; border: none; color: #fff;
      font-size: 12px; font-weight: 600; cursor: pointer;
      font-family: inherit; letter-spacing: 0.04em; transition: opacity 0.2s;
    }
    .nc-save:hover { opacity: 0.85; }
    @keyframes fadeOut { 0%{opacity:1} 80%{opacity:1} 100%{opacity:0} }
    .saved-badge {
      font-size: 11px; color: #10b981; font-style: italic;
      animation: fadeOut 2s forwards;
    }

    /* ── MOBILE ── */
    .mob-fab {
      display: none;
      position: fixed; bottom: 24px; right: 20px; z-index: 60;
      width: 54px; height: 54px; border-radius: 50%;
      background: ${accent}; border: none; color: #fff;
      font-size: 22px; cursor: pointer;
      box-shadow: 0 8px 28px ${accent}55;
      align-items: center; justify-content: center; transition: transform 0.2s;
    }
    .mob-fab:hover { transform: scale(1.1); }
    .mob-drawer {
      display: none;
      position: fixed; bottom: 0; left: 0; right: 0; z-index: 70;
      background: var(--s1); border-radius: 20px 20px 0 0;
      padding: 16px 20px 36px;
      box-shadow: 0 -10px 50px rgba(0,0,0,0.25);
      flex-direction: column; gap: 14px;
      max-height: 72vh; overflow-y: auto;
      transform: translateY(100%);
      transition: transform 0.36s cubic-bezier(.22,1,.36,1);
    }
    .mob-drawer.open { transform: translateY(0); }
    .d-handle { width: 40px; height: 4px; border-radius: 2px; background: var(--border); align-self: center; }
    .mob-close {
      padding: 11px; border-radius: 10px; border: 1px solid var(--border);
      background: var(--s2); color: var(--t2); font-size: 13px;
      cursor: pointer; font-family: inherit;
    }

    /* ── TOAST ── */
    .toast {
      position: fixed; bottom: 28px; left: 50%; transform: translateX(-50%);
      background: ${dark ? "#1e1e22" : "#1a1714"}; color: #fff;
      padding: 11px 24px; border-radius: 100px; font-size: 13px; font-weight: 500;
      letter-spacing: 0.03em; z-index: 200; white-space: nowrap;
      box-shadow: 0 8px 40px rgba(0,0,0,0.35);
      border-left: 3px solid ${accent};
      animation: toastIn 0.32s cubic-bezier(.22,1,.36,1);
    }
    @keyframes toastIn {
      from { transform: translateX(-50%) translateY(14px); opacity: 0; }
      to   { transform: translateX(-50%) translateY(0);   opacity: 1; }
    }

    /* ── COUNTDOWN ── */
    .cd-card {
      border-radius: 14px;
      border: 1px solid var(--border);
      background: var(--s2);
      padding: 16px 18px;
      display: flex;
      flex-direction: column;
      gap: 10px;
      overflow: hidden;
      position: relative;
    }
    .cd-card::before {
      content: '';
      position: absolute;
      top: 0; left: 0; right: 0;
      height: 3px;
      background: linear-gradient(to right, ${accent}, ${accent}55);
      border-radius: 14px 14px 0 0;
    }
    .cd-header {
      font-size: 10px; font-weight: 600;
      letter-spacing: 0.18em; text-transform: uppercase;
      color: var(--t3);
      display: flex; align-items: center; gap: 7px;
    }
    .cd-header-bar { display: block; width: 12px; height: 2px; background: ${accent}; border-radius: 2px; }
    .cd-body { display: flex; align-items: center; gap: 14px; }
    .cd-number {
      font-family: 'Cormorant Garamond', serif;
      font-size: 52px;
      font-weight: 700;
      line-height: 1;
      color: ${accent};
      letter-spacing: -0.02em;
      min-width: 70px;
      text-align: center;
      animation: cdPop 0.4s cubic-bezier(.22,1,.36,1);
    }
    @keyframes cdPop {
      from { opacity: 0; transform: scale(0.8) translateY(6px); }
      to   { opacity: 1; transform: scale(1) translateY(0); }
    }
    .cd-right { display: flex; flex-direction: column; gap: 3px; flex: 1; }
    .cd-days-word {
      font-size: 11px; font-weight: 600;
      letter-spacing: 0.1em; text-transform: uppercase;
      color: var(--t2);
    }
    .cd-label {
      font-family: 'Cormorant Garamond', serif;
      font-size: 14px; font-style: italic;
      color: var(--t1); line-height: 1.35;
    }
    .cd-emoji { font-size: 20px; margin-left: auto; opacity: 0.8; }
    .cd-today {
      display: flex; align-items: center; gap: 10px;
      padding: 10px 14px;
      background: ${accent}18; border-radius: 10px;
      border: 1px dashed ${accent}66;
    }
    .cd-today-txt {
      font-family: 'Cormorant Garamond', serif;
      font-size: 15px; font-style: italic; color: ${accent};
    }
    .cd-divider {
      height: 1px; background: var(--border); border-radius: 1px; margin: 2px 0;
    }
    .cd-sub {
      font-size: 11px; color: var(--t3); font-style: italic; text-align: center; letter-spacing: 0.04em;
    }

    /* ── RESPONSIVE ── */
    @media (max-width: 1100px) {
      .layout { grid-template-columns: 360px 1fr; max-width: 820px; }
      .nc { display: none; }
      .mob-fab    { display: flex; }
      .mob-drawer { display: flex; }
    }
    @media (max-width: 760px) {
      .layout {
        grid-template-columns: 1fr;
        max-width: 480px;
        padding: 16px 14px 100px;
        gap: 16px;
      }
      .img-card { position: relative; top: 0; min-height: 240px; }
      .gc { padding: 20px 16px 16px; }
      .m-nm { font-size: 38px; }
      .tb { padding: 12px 16px; }
      .tb-brand { font-size: 18px; }
    }
    @media (max-width: 400px) {
      .dc  { font-size: 12px; }
      .m-nm { font-size: 30px; }
    }
  `;

  /* ─── RENDER ─────────────────────────────────────────────── */
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: css }} />

      {/* TOPBAR */}
      <header className="tb">
        <div className="tb-brand">Wall<em>Cal</em></div>
        <div className="tb-btns">
          <button className="tb-btn" onClick={() => {
            setMonth(now.getMonth()); setYear(now.getFullYear());
            setRangeA(null); setRangeB(null); setNoteKey("monthly");
          }}>Today</button>
          <button className={`tb-btn ${dark ? "active" : ""}`} onClick={() => setDark(d => !d)}>
            {dark ? "☀ Light" : "☾ Dark"}
          </button>
        </div>
      </header>

      {/* LAYOUT */}
      <div className="layout">

        {/* LEFT: IMAGE */}
        <div className="img-card">
          <div className="spiral">
            {Array.from({ length: 16 }).map((_, i) => <div key={i} className="s-hole" />)}
          </div>
          <img src={cfg.img} className="h-img" alt={cfg.label} />
          <div className="img-ov" />
          <button className="p-nav p-prev" onClick={() => navigate(-1)}>‹</button>
          <button className="p-nav p-next" onClick={() => navigate(1)}>›</button>
          <div className="m-overlay">
            <div className="m-yr">{year}</div>
            <div className="m-nm">{MONTHS[month]}</div>
            <div className="m-lb">{cfg.label} &middot; {daysInMonth} days</div>
          </div>
        </div>

        {/* CENTER: GRID */}
        <div className="gc">
          <div className="gc-top">
            <div className="gc-title">{MONTHS[month]} {year}</div>
            <div className="gc-navs">
              <button className="gnav" onClick={() => navigate(-1)}>←</button>
              <button className="gnav" onClick={() => navigate(1)}>→</button>
            </div>
          </div>

          <div className="dh-row">
            {DAYS_SHORT.map((d, i) => (
              <div key={d} className={`dh${i >= 5 ? " we" : ""}`}>{d}</div>
            ))}
          </div>

          <div key={animKey} className="dg">
            {cells.map((day, idx) => {
              if (!day) return <div key={`e${idx}`} className="dc emp" />;
              const dObj = { year, month, day };
              const we   = (firstDay + day - 1) % 7 >= 5;
              const tod  = sameDay(dObj, today);
              const rs   = isRangeStart(dObj, rangeA, activeEnd);
              const re   = isRangeEnd(dObj, rangeA, activeEnd);
              const ir   = inRange(dObj, rangeA, activeEnd);
              const hol  = !!HOLIDAYS[`${month + 1}-${day}`];
              const hn   = !!notes[`${year}-${month}-${day}`];
              let cls = "dc";
              if (we)  cls += " we";
              if (tod) cls += " tod";
              if (rs)  cls += " rs";
              if (re)  cls += " re";
              if (ir)  cls += " ir";
              if (hol) cls += " hol";
              if (hn)  cls += " hn";
              return (
                <div key={day} className={cls}
                  onClick={() => handleDayClick(day)}
                  onMouseEnter={() => rangeA && !rangeB && setHover(dObj)}
                  onMouseLeave={() => setHover(null)}
                  title={HOLIDAYS[`${month + 1}-${day}`] || ""}
                >
                  {day}
                  {hn && <span className="nd" />}
                </div>
              );
            })}
          </div>

          <div className="rng-bar">
            <span className="rng-txt">
              {rangeA && rangeB
                ? `${MONTHS[Math.min(rangeA.month, rangeB.month)]} ${Math.min(rangeA.day, rangeB.day)} → ${Math.max(rangeA.day, rangeB.day)}`
                : rangeA
                ? `Start: ${MONTHS[rangeA.month]} ${rangeA.day} · pick end date`
                : "Click any date to begin selection"}
            </span>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              {dayCount > 0 && (
                <span className="rng-cnt">{dayCount} day{dayCount !== 1 ? "s" : ""}</span>
              )}
              {rangeA && (
                <button className="rng-clr" onClick={() => {
                  setRangeA(null); setRangeB(null); setNoteKey("monthly");
                }}>✕</button>
              )}
            </div>
          </div>
        </div>

        {/* RIGHT: NOTES (desktop) */}
        <div className="nc">
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <span className="nc-label">
              <span className="nc-label-bar" />
              Notes
            </span>
            <button className="nc-clear" onClick={() => saveNote("")}>Clear</button>
          </div>
          <div className="nc-ctx">{noteLabel}</div>
          <textarea
            className="nc-ta"
            value={noteText}
            onChange={e => saveNote(e.target.value)}
            placeholder="Write a memo for this month, day, or range…"
            rows={7}
            onFocus={e  => { e.target.style.borderColor = accent; }}
            onBlur={e   => { e.target.style.borderColor = "var(--border)"; }}
          />
          <div className="nc-actions">
            {savedFlash > 0 && (
              <span key={savedFlash} className="saved-badge">✓ Saved</span>
            )}
            <button className="nc-save" onClick={handleSaveBtn}>Save Note</button>
          </div>

          {/* ── COUNTDOWN ── */}
          <div className="cd-divider" />
          <div className="cd-card">
            <div className="cd-header">
              <span className="cd-header-bar" />
              Countdown
            </div>
            {countdown.type === "today" ? (
              <div className="cd-today">
                <span style={{ fontSize: 22 }}>{countdown.emoji}</span>
                <span className="cd-today-txt">{countdown.label}</span>
              </div>
            ) : (
              <div className="cd-body">
                <div key={countdown.days} className="cd-number">{countdown.days}</div>
                <div className="cd-right">
                  <span className="cd-days-word">{countdown.type === "past" ? "days ago" : "days"}</span>
                  <span className="cd-label">{countdown.label}</span>
                </div>
                <span className="cd-emoji">{countdown.emoji}</span>
              </div>
            )}
            <div className="cd-sub">
              {rangeA ? "Based on your selection" : "Next upcoming holiday"}
            </div>
          </div>
        </div>

      </div>

      {/* MOBILE FAB */}
      <button className="mob-fab" onClick={() => setMobileNotes(v => !v)}>✎</button>

      {/* MOBILE DRAWER */}
      <div className={`mob-drawer${mobileNotes ? " open" : ""}`}>
        <div className="d-handle" />
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <span className="nc-label">
            <span className="nc-label-bar" />
            Notes
          </span>
          <button className="nc-clear" onClick={() => saveNote("")}>Clear</button>
        </div>
        <div className="nc-ctx">{noteLabel}</div>
        <textarea
          className="nc-ta"
          value={noteText}
          onChange={e => saveNote(e.target.value)}
          placeholder="Write a memo for this month, day, or range…"
          rows={5}
          onFocus={e => { e.target.style.borderColor = accent; }}
          onBlur={e  => { e.target.style.borderColor = "var(--border)"; }}
        />
        <div className="nc-actions">
          {savedFlash > 0 && (
            <span key={savedFlash} className="saved-badge">✓ Saved</span>
          )}
          <button className="nc-save" onClick={handleSaveBtn}>Save</button>
        </div>

        {/* ── COUNTDOWN (mobile) ── */}
        <div className="cd-divider" />
        <div className="cd-card">
          <div className="cd-header">
            <span className="cd-header-bar" />
            Countdown
          </div>
          {countdown.type === "today" ? (
            <div className="cd-today">
              <span style={{ fontSize: 22 }}>{countdown.emoji}</span>
              <span className="cd-today-txt">{countdown.label}</span>
            </div>
          ) : (
            <div className="cd-body">
              <div key={countdown.days} className="cd-number">{countdown.days}</div>
              <div className="cd-right">
                <span className="cd-days-word">{countdown.type === "past" ? "days ago" : "days"}</span>
                <span className="cd-label">{countdown.label}</span>
              </div>
              <span className="cd-emoji">{countdown.emoji}</span>
            </div>
          )}
          <div className="cd-sub">
            {rangeA ? "Based on your selection" : "Next upcoming holiday"}
          </div>
        </div>

        <button className="mob-close" onClick={() => setMobileNotes(false)}>✕ Close</button>
      </div>

      {/* TOAST */}
      {toast && <div key={toast} className="toast">{toast}</div>}
    </>
  );
}
