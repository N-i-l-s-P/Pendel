# Pendel: Studie-Modus & Orbit-lite (RG-inspiriert)

**Datum:** 2026-10-30  
**Status:** Entwurf — zur Freigabe vor Implementierung  
**Kontext:** Übernahme selektiver Ideen von [Rhythmic Geometry](https://rhythmicgeometry.com/) — Fokus **Verstehen (A)** und **Export ohne Video (C→B)**, nicht Sequencer/Scene-Library.

---

## Ziele

1. **Studie-Modus:** Eigenes UI-Layout mit Fokus auf das **Verhältnis** der beiden Pendelmassen (Orbit-lite).
2. **Langsamer Replay:** Simulationsgeschwindigkeit 1× / 0,5× / 0,25×; Audio und MIDI bleiben an **Simulationszeit** gekoppelt.
3. **Export v1:** Bestehende Downloads (Audio + `pendel-cue.mid`); **kein** Video/WebM.

## Nicht-Ziele (v1)

- Video-/Loop-Capture, Bildexport Orbit
- Meshuggah-/Song-benannte Scene Library, eigener Step-Sequencer (Riff)
- MusicXML, zweite App-URL
- Vollständige RG-Feature-Parität (Study-Timeline, Cell Sequencer, Voices)

---

## Produkt & UX

### Modi

| Modus | Zweck |
|-------|--------|
| **Spiel** | Aktuelles Erlebnis: Bundles, Mixer, Flugkugel, Aufnahme |
| **Studie** | Pendel + Orbit-lite; reduzierte Sidebar; Slowdown-Regler |

Umschaltung in der **Transportleiste** (`Spiel` | `Studie`). Letzter Modus in `localStorage` (`pendel-app-mode`).

### Studie-Layout

- **Pendel-Canvas:** weiterhin sichtbar (oben oder primär).
- **Orbit-Canvas:** darunter, volle Breite; zwei Kreise (Bob 1 / Bob 2).
- **Orbit-lite:** Punkt pro Masse auf Phase **θ₁** bzw. **θ₂** (0…2π); optionale Linie zwischen den Punkten; kurzer Phasen-Trail (~2 s Sim-Zeit).
- **Sidebar Studie:** Start/Pause/Stop, Aufnahme, **Tempo/Slowdown** (1× / 0,5× / 0,25×), ggf. „Orbit-Trail“; **kein** Bundle-Picker; **Flugkugel** bleibt aktiv; Mixer **kompakt** (Master/Reverb oder vordefiniertes Preset).

### Moduswechsel

- Während **Lauf:** zuerst pausieren oder Wechsel nur bei Pause (Implementierung: Wechsel bei `!running || paused` — kein harter Stop nötig).
- Orbit-Trail bei Moduswechsel oder Reset leeren.

### Slowdown

- `timeScale ∈ {1, 0.5, 0.25}` skaliert **nur** `dt_sim = dt_wall * timeScale` in Physik, Events, Renderer, Orbit.
- Wanduhr läuft normal; Nutzer erlebt „Zeitlupe“ der Simulation.

---

## Architektur

### Neue / erweiterte Module

| Modul | Verantwortung |
|-------|----------------|
| `src/app-mode.ts` | Typ `AppMode`, `timeScale`, Parse/Persist |
| `src/orbit-renderer.ts` | Zweiter Canvas: θ₁/θ₂ → Kreispositionen, Trail, `resize`, `clear`, `draw` |
| `main.ts` (Loop) | `simClock` akkumulieren; Modus-abhängiges Layout-Flag; Orbit-Update |
| `index.html` + CSS | Orbit-Canvas, `data-mode="play-only"` / `studie-only`, Transport-Toggle |

### Datenfluss

```
requestAnimationFrame
  → dt_wall
  → dt_sim = dt_wall * timeScale
  → simulation.step(dt_sim) …
  → PendulumRenderer.draw(state)
  → OrbitRenderer.draw(state.theta1, state.theta2)   (Canvas in Spiel per CSS ausgeblendet; Draw nur in Studie, Trail bei Moduswechsel leeren)
  → audioEngine … (Events mit Tone.now() für Trigger, MIDI mit simClock)
  → simClock += dt_sim (während running && !paused)
```

### Audio & MIDI

- **Live-Audio:** Weiter `Tone.now()` für `triggerAttackRelease` — akzeptabel, solange Event-Rate an Physik-Schritten hängt (weniger Events bei kleinerem dt pro Frame bei Slowdown — **Achtung:** bei Slowdown gleiche Substeps pro Frame → Events langsamer in Wandzeit = korrekt).
- **MIDI / `CueCapture`:** Zeitstempel **`simClock`** beim Event (nicht Wandzeit), damit `.mid`-Tempo dem Slowdown entspricht wenn Export bei 120 BPM mappt.
- **Prüfpunkt Implementierung:** Bestehendes `CueCapture` auf Sim-Zeit umstellen; Regression: 1× unverändert gegenüber heute (simClock ≈ wall time wenn timeScale=1).

### Orbit-Geometrie

- Kreis 1 (blau): Winkel = θ₁, Radius R, Mittelpunkt links oder oben-links.
- Kreis 2 (rosa): Winkel = θ₂, Mittelpunkt rechts oder oben-rechts.
- Position: `(cx + R*sin(θ), cy + R*cos(θ))` — 0° = unten (Gleichgewicht), konsistent mit Pendel-Geometrie `x=l·sinθ`, `y=l·cosθ` und Canvas `cy + y`.
- Unit-Test: feste θ → erwartete Pixel (mit festem R).

---

## Fehlerbehandlung & Edge Cases

| Fall | Verhalten |
|------|-----------|
| Moduswechsel während Pause | Layout tauschen, Simulation-State behalten |
| `timeScale` live ändern | Sofort wirksam; optional `audioEngine.resetTriggers()` |
| Sehr kleines Viewport | Orbit unter Pendel, min-Höhe Orbit ~120px |
| Stop | `simClock` reset; Orbit-Trail clear; wie bisher Simulation reset |

---

## Tests

1. **`tests/orbit-phase.mjs`** — reine θ→(x,y)-Funktion (exportiert aus `orbit-renderer` oder kleines `orbit-math.ts`).
2. **`tests/sim-clock.mjs`** (optional) — Mock: zwei Steps mit timeScale 0.5 → simClock delta.
3. **Manuell:** Studie, 0,5×, 30 s — weniger Crossings pro Wandminute, MIDI kürzer in Wall-Time bei gleicher Sim-Dauer; Orbit halb so schnell.

---

## Implementierungsphasen

### Phase 1 — Sim-Zeit

- `simClock`, `timeScale` in Game-Loop
- `CueCapture` / MIDI auf Sim-Zeit
- Slowdown-Regler nur in UI (noch ohne Orbit)

### Phase 2 — Studie + Orbit

- Modus-Toggle, CSS, Orbit-Renderer, reduzierte Sidebar

### Phase 3 — Polish

- localStorage Modus, Mobile, Kurztext in Studie, Cache-Buster

---

## Dateien (voraussichtlich)

| Datei | Änderung |
|-------|----------|
| `src/app-mode.ts` | neu |
| `src/orbit-renderer.ts` oder `src/orbit-math.ts` + Renderer | neu |
| `src/main.ts` | Loop, Modus, simClock |
| `src/audio/midi.ts` | CueCapture-Zeitbasis |
| `index.html` | Canvas, Toggle, data-mode |
| `tests/orbit-phase.mjs` | neu |

---

## Referenz: Rhythmic Geometry (Abgrenzung)

| RG | Pendel v1 |
|----|-----------|
| Orbit / Study / Riff | Nur **Orbit-lite** in Studie |
| Scene Library (Meshuggah-Riffs) | — |
| Loop Capture Video | — |
| Slowdown zum Verstehen | **timeScale** + Sim-Zeit-MIDI |

---

## Freigabe

Nach Freigabe dieser Spec: **writing-plans** → `docs/superpowers/plans/2026-10-30-pendel-studie-orbit.md`
