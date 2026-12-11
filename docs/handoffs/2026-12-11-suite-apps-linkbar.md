# Handoff — Suite Apps-Linkbar (Einbau in andere Apps)

**Datum:** 2026-12-11 (aktualisiert)  
**Referenz-Implementierung:** Pendel (`/Users/nilspocklitz/Desktop/Cursor Projekte/Pendel`) — **fertig live**  
**Zweck:** Dieselbe Nav in **Suno Mastermind** und **Library Desk** nachbauen — jeweils designpassend, gleiche URLs und Verhalten.

**Nicht einbauen auf der NilsP Landing:** Dort sind alle Apps bereits gelistet; eine zusätzliche Apps-Linkbar wäre redundant. Die Landing bleibt nur **Link-Ziel** (Chip „NilsP“).

---

## Verhalten (verbindlich)

1. Footer (oder gleichwertige Legal-/Chrome-Leiste): Chip-Button **„Apps“**.
2. Klick öffnet kleines Modal/`<dialog>`.
3. Inhalt: **vertikale** Liste von Chips.
4. **Fremde Ziele** = klickbare Chips mit Link (`rel="noopener noreferrer"`).
5. **Aktuelle App** = Chip-Optik, aber **kein Link**, ruhigere Farbe, `aria-current="page"`, **ganz unten** in der Liste.
6. Hover/`title` = volle URL (Mouseover zeigt Adresse).
7. Schließen: Button, Escape, Klick auf Backdrop.

---

## URL-Liste (Stand 2026-12-11)

| Label | URL | Notiz |
|-------|-----|--------|
| NilsP | https://dein-song-beginnt-hier.netlify.app/ | Landing — nur als Link, keine Linkbar dort |
| Suno Mastermind | https://suno-mastermind-v2.vercel.app/ | Einbau-Ziel |
| Library Desk | https://library-desk-five.vercel.app/ | Einbau-Ziel |
| Doppelpendel | https://doppelpendel.netlify.app/ | Referenz fertig |

**Pro App-UI:** genau eine Zeile als „current“ (ohne `href`), die anderen drei verlinkt. **Current immer zuletzt.**

Beispiel Mastermind:

1. NilsP  
2. Library Desk  
3. Doppelpendel  
4. *Suno Mastermind* (current)

Beispiel Library Desk:

1. NilsP  
2. Suno Mastermind  
3. Doppelpendel  
4. *Library Desk* (current)

---

## Pendel-Referenz (wo nachschauen)

| Was | Wo |
|-----|-----|
| Markup Modal + Footer-Button | `index.html` — `#appsOpen`, `#appsDialog`, `.apps-chip-row` |
| Chip-Styles | `.suite-chip` (aktiv/Link), `.suite-chip-current` (ruhig) |
| Dialog-Layout | `.apps-dialog`, Spalte `flex-direction: column` |
| JS open/close | `src/main.ts` — `appsDialog.showModal()` / `close()`, Backdrop-Click |

Farben Pendel (nur Referenz): Bronze-Chip `rgba(196,138,74,…)` / Text `#d4a05a`; Current: schwacher Border, `var(--label-tertiary)`.

---

## Einbau-Checkliste

### 1) Suno Mastermind (V2.5)
- Workspace: `…/Mastermind Suno V2.5`
- Anbindung an bestehende `AppFooter` / Chrome — nicht zweites Footer-System.
- Designpassend zum hellen/Apple-Shell-Look: Chip-Farben aus dem dortigen Accent, nicht blind Pendel-CSS kopieren.
- Current: **Suno Mastermind**.

### 2) Library Desk
- Workspace: `…/Library Desk` (Web-UI)
- Footer oder schmale Chrome-Leiste; Electron vs. Web: Linkbar vor allem in der **Web**-Oberfläche, die öffentlich erreichbar ist.
- Current: **Library Desk**.

### Optional (Landing, ohne Linkbar)
- Pendel in `content/apps.json` mit Live-URL + Screens ergänzen — das ist App-Katalog, keine Suite-Linkbar.

---

## Nicht tun

- **Keine Apps-Linkbar auf der NilsP Landing.**
- Keine permanente Chip-Leiste mit allen Apps sichtbar (nur Trigger + Modal).
- Current nicht verlinken / nicht „disabled Link“ vortäuschen.
- Keine „Linkbar“-Beschriftung — Button heißt **Apps**.
- Keine zentralen Microfrontend-Packages nötig: Markup + Styles **pro Repo** kopieren/anpassen (URLs zentral in diesem Handoff pflegen).

---

## Abnahme (je Ziel-App)

- [ ] Apps-Chip im Footer sichtbar
- [ ] Modal: 3 Links + 1 Current unten, untereinander
- [ ] Hover zeigt URL
- [ ] Current ohne Navigation
- [ ] Mobile: Modal nutzbar, kein Layout-Bruch
- [ ] Live-URLs stimmen mit Tabelle oben überein

---

## Nächster Schritt

In Agent-Mode **Mastermind oder Library Desk** (nicht Landing), diesen Handoff als Spec nutzen, Pendel nur als visuelle/HTML-Referenz öffnen.
