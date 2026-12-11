# Handoff — Pendel (Doppelpendel) Stand

**Datum:** 2026-12-11  
**Workspace:** `/Users/nilspocklitz/Desktop/Cursor Projekte/Pendel`  
**GitHub:** https://github.com/N-i-l-s-P/Pendel (`main`)  
**Live:** https://doppelpendel.netlify.app  
**Letzter Push:** `60824c0` — Impressum, Datenschutz, Apps-Linkbar

---

## Stack & Deploy

- Statische App: `index.html` + `src/main.ts` → `tsc` → `dist/main.js`
- Dev: `npm start` → http://localhost:5180
- Netlify: Team **NilsP**, Site **doppelpendel**, Git-CD auf `main`
- `netlify.toml`: `command = npm run build`, `publish = "."`
- Cache-Bust: `?v=` am Script in `index.html` bei JS-/UI-Änderungen erhöhen

---

## Features (aktuell)

| Thema | Stand |
|-------|--------|
| Audio-Bundles | 6 Bundles, klappbarer Picker, Beschreibungen, Close-on-Select |
| Simulationsgeschwindigkeit | Eigener klappbarer Bereich, 0,25× / 0,5× / 1× / **2×**, Default 1× geschlossen |
| Quadrant-Akkorde (Extended) | Positives θ₂-Wrapping; Trigger nur bei Wechsel **und** ≥5 s Cooldown; zufällige Dreiklänge |
| Drag/Fling | Kugeln greifen (Stop/Pause Einzklick; Play: **Doppelklick** fängt); ω aus Wisch |
| Winkel-Skala | 0° = unten; Gradzahlen dezent bronze |
| Legal | Modal Impressum + Datenschutz (Daten wie NilsP) |
| Suite-Nav | Footer-Chip **Apps** → Modal (siehe Extra-Handoff) |
| Sidebar | Volle Viewport-Höhe; Aufnahmen unten |

---

## Wichtige Dateien

- `index.html` — UI/CSS, Dialoge
- `src/main.ts` — Simulation, Renderer, Audio-Wiring, Drag, Legal/Apps
- `src/app-mode.ts` — TimeScale / wallToSimDt
- `src/audio/physics-events.ts` — `quadrantIndex()`, Extended Events
- `src/audio/bundle/extended.ts` — Quadrant-Akkorde
- Specs: `docs/superpowers/specs/2026-12-11-pendel-drag-fling-design.md`, `…/2026-10-30-pendel-studie-orbit-design.md`

---

## Offen / später

- Studie-Modus Phase 2 (Orbit) — Spec vorhanden, nicht implementiert
- Suite-Linkbar in **Suno Mastermind** und **Library Desk** einbauen (nicht Landing — dort schon App-Liste) → `docs/handoffs/2026-12-11-suite-apps-linkbar.md`
- Pendel in NilsP `content/apps.json` ergänzen (URL + Screens)
- Optional: Handoff/Commit der `.cursor/rules` (lokal untracked)

---

## Hinweise für den nächsten Agenten

- UI-Sprache Deutsch; NilsP-Palette (Bronze `#c48a4a`, Studio-Dunkel)
- `dist/main.js` mitcommitten (Pages/Netlify nutzt Repo-Inhalt; Build auf Netlify läuft zusätzlich)
- Kein Force-Push; nur pushen wenn Nutzer es will
- Canary-/Compact-User-Rules beachten
