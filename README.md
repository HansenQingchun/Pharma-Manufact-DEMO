# Pharma RTRT Console (DEMO)

> Real Time Release Testing console for continuous pharmaceutical manufacturing · **8 days → 4 min release**

An interactive demo of a **Real Time Release Testing (RTRT)** console for pharmaceutical continuous manufacturing. It visualizes how Process Analytical Technology (PAT) sensor data and a "golden batch" model can replace lengthy end-of-line lab testing — compressing batch release from days to minutes.

![Overview](screenshot-overview.png)

> ⚕️ Demonstration prototype with simulated data. Not for clinical or GxP production use.

## ✨ Features

The console is organized into four tabs:

- **Overview** — KPI cards, batch status, mode comparison (traditional vs. RTRT), and headline "8 days → 4 min release" narrative.
- **PAT** — Process Analytical Technology live view: sensor table, real-time waveforms, and process line diagram.
- **RTRT** — Real Time Release decision view: decision tree, AI recommendation panel, and release reasoning.
- **Library** — Golden Batch library: golden-batch cards, detail view, batch chart, and radar fingerprint comparison.

Also includes a presenter mode with a narration bar for guided walkthroughs, deep-linkable tabs (`#tab=pat`, `#tab=rtrt`, `#tab=library`), and a live clock.

## 🖼️ Screenshots

| PAT | RTRT | Library |
|-----|------|---------|
| ![PAT](screenshot-pat.png) | ![RTRT](screenshot-rtrt.png) | ![Library](screenshot-library.png) |

## 🧩 Tech Stack

- [Next.js 14](https://nextjs.org) (App Router, static export)
- React 18 + TypeScript
- Tailwind CSS + [Radix UI](https://www.radix-ui.com) primitives
- [Recharts](https://recharts.org) for data visualization
- [lucide-react](https://lucide.dev) icons

## 🚀 Getting Started

```bash
npm install
npm run dev      # http://localhost:3000
```

Build a static export (pure HTML/CSS/JS, no Node server required):

```bash
npm run build    # output: ./out
```

## 🌐 Deployment

The app is configured for **static export** (`output: "export"` in `next.config.mjs`) and can be hosted on any static host (Azure Storage Static Website, GitHub Pages, Vercel, etc.). A sample `deploy.ps1` is included for Azure Storage `$web` hosting.

## 🗂️ Project Structure

```
app/                 # Next.js App Router (layout, page, global styles)
components/
├── overview/        # OverviewTab, KPICards, BatchStatusCards, ModeCompareBar
├── pat/             # PATTab, SensorTable, SensorWaveform, LineDiagram
├── rtrt/            # RTRTTab, DecisionTree, AIRecommendPanel
├── library/         # LibraryTab, GoldenBatch*, RadarFingerprint
├── shared/          # SideNav, NarrationBar, PresenterButton, LiveClock
└── ui/              # Radix-based primitives (button, card, tabs, ...)
lib/                 # mock-data, rtrt-data, golden-batch, ai-recommender, store
```
