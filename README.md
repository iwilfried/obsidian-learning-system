# Obsidian als lernendes System

> **Wie ein KI-Workflow mit jeder Nutzung besser wird — und wie die `claude.md` das Gehirn hinter dem System ist.**

Eine interaktive Webseite, die erklärt, wie **Claude Code**, **Notebook LM** und **Obsidian** zu einem sich selbst verbessernden KI-Recherche-System kombiniert werden. Das System lernt durch bloße Nutzung: Je mehr Recherchen durchgeführt werden, desto präziser werden die Ausgaben.

🌐 **Live-Demo:** [obsidianls-fwefngrk.manus.space](https://obsidianls-fwefngrk.manus.space)

---

## Inhalt

- [Über das Projekt](#über-das-projekt)
- [Der Workflow](#der-workflow)
- [Features der Webseite](#features-der-webseite)
- [Tech Stack](#tech-stack)
- [Lokale Entwicklung](#lokale-entwicklung)
- [Projektstruktur](#projektstruktur)

---

## Über das Projekt

Dieses Projekt visualisiert einen KI-Workflow, der vier Tools zu einem kohärenten, sich selbst verbessernden System verbindet:

| Tool | Rolle |
|---|---|
| **Claude Code** | Zentrale Steuereinheit — führt alle Skills aus, liest den Vault, schreibt die `claude.md` |
| **Skill Creator** | Erstellt und kombiniert wiederverwendbare Skills zu einem einzigen Slash-Befehl |
| **Notebook LM** | KI-Analyse auf Google-Infrastruktur — verarbeitet bis zu 50 Quellen ohne eigene Token-Kosten |
| **Obsidian** | Persistenter Wissensspeicher mit Backlinks, Graph-Ansicht und Markdown-nativer Speicherung |

Der entscheidende Mechanismus ist eine **positive Rückkopplungsschleife**: Mehr Nutzung → mehr Vault-Dateien → mehr Kontext → präzisere `claude.md` → bessere Ergebnisse beim nächsten Durchlauf.

---

## Der Workflow

```
YouTube-URL / PDF
       │
       ▼
  Claude Code  ──────►  Notebook LM (Google-Infrastruktur)
       │                        │
       │                        ▼
       │               Analyse & Ergebnis
       │                (Infografik, Podcast,
       │                 Mindmap, Slide-Deck)
       │
       ▼
  Obsidian Vault
  (Markdown-Dateien)
       │
       ▼
  claude.md  ◄──── Claude Code liest Vault & verfeinert Profil
       │
       ▼
  Bessere Ausgaben beim nächsten Durchlauf
```

**Einrichtungszeit:** unter 30 Minuten — keine tiefen technischen Kenntnisse erforderlich.

---

## Features der Webseite

### Interaktive Sektionen

- **Wie es funktioniert** — 4-Schritt-Übersicht mit Scroll-Reveal-Animationen
- **Der Obsidian Vault** — klickbarer Wissensgraph mit animierten Knoten
- **Die `claude.md`** — Tab-Ansicht mit drei Beispielinhalten (Arbeitsstil, Konventionen, Präferenzen)
- **Der Lernkreislauf** — automatisch animierter 4-Phasen-Kreislauf
- **Wachstum über Zeit** — Fortschrittsbalken für den zeitlichen Lerneffekt (1 Woche bis 1 Jahr)
- **Tools & Rollen** — Übersicht aller vier Bausteine

### Einrichtungs-Checkliste

Eine interaktive Accordion-Checkliste mit **16 Schritten in 4 Phasen**:

- Phase 1 — Obsidian einrichten
- Phase 2 — Claude Code konfigurieren
- Phase 3 — `claude.md` anlegen
- Phase 4 — Skill Creator & Notebook LM

Der Fortschritt wird im `localStorage` gespeichert und bleibt nach dem Neuladen erhalten.

### UX-Details

- Aktive Navigation mit Intersection Observer (aktuell sichtbarer Abschnitt wird hervorgehoben)
- Mobiles Hamburger-Menü mit Backdrop-Overlay und Auto-Close beim Scrollen
- Smooth-Scroll-Navigation ohne Seiten-Reload (kein Hash-Routing)
- Animiertes Partikel-Netzwerk im Hero-Bereich (Canvas)

---

## Tech Stack

| Kategorie | Technologie |
|---|---|
| Framework | React 19 |
| Sprache | TypeScript |
| Styling | Tailwind CSS 4 |
| Build-Tool | Vite 7 |
| Animation | Framer Motion |
| Komponenten | shadcn/ui + Radix UI |
| Routing | Wouter |

---

## Lokale Entwicklung

### Voraussetzungen

- Node.js 18+
- pnpm

### Installation

```bash
# Repository klonen
git clone https://github.com/iwilfried/obsidian-learning-system.git
cd obsidian-learning-system

# Abhängigkeiten installieren
pnpm install

# Entwicklungsserver starten
pnpm dev
```

Die Anwendung ist dann unter `http://localhost:3000` erreichbar.

### Weitere Befehle

```bash
pnpm build      # Produktions-Build erstellen
pnpm preview    # Produktions-Build lokal vorschauen
pnpm check      # TypeScript-Fehler prüfen
pnpm format     # Code formatieren
```

---

## Projektstruktur

```
obsidian-learning-system/
├── client/
│   ├── src/
│   │   ├── pages/
│   │   │   └── Home.tsx          # Gesamte Webseite (alle Sektionen)
│   │   ├── components/
│   │   │   └── ui/               # shadcn/ui Komponenten
│   │   ├── contexts/
│   │   │   └── ThemeContext.tsx  # Dark Theme Provider
│   │   └── index.css             # Globales Styling & CSS-Variablen
│   └── index.html                # HTML-Einstiegspunkt (Google Fonts)
├── server/
│   └── index.ts                  # Express-Server (Static Serving)
└── shared/
    └── const.ts                  # Gemeinsame Konstanten
```

---

## Design

**Obsidian Crystal Dark Theme** — inspiriert von poliertem Obsidian-Vulkanglas:

- **Hintergrund:** Tiefes Dunkelblau (`#0f172a`)
- **Akzente:** Cyan (`#38bdf8`) und Smaragdgrün (`#34d399`)
- **Typografie:** Space Grotesk (Überschriften) + Inter (Fließtext)
- **Stil:** Glassmorphism-Karten, subtile Glow-Effekte, animiertes Partikel-Netzwerk

---

## Hintergrund

Dieses Projekt entstand aus dem Transkript eines YouTube-Videos, das den Claude Code + Notebook LM + Obsidian Workflow vorstellt. Der gesamte Prozess — von der PDF-Übersetzung über die Workflow-Visualisierung bis zur interaktiven Webseite — wurde mit Manus (einem autonomen KI-Agenten) durchgeführt und demonstriert damit gleichzeitig den beschriebenen Workflow in der Praxis.

---

## Lizenz

MIT © [Wilfried Ifland](https://github.com/iwilfried)
