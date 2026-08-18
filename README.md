# 🏎️ BMW M3 GTR — Cinematic Web Experience

An immersive, scroll-driven interactive web experience built to showcase the iconic **BMW M3 GTR**. Powered by **Next.js**, **React**, **HTML5 Canvas**, and **GSAP ScrollTrigger**, this application provides a 60fps frame-scrubbing showcase with dynamic HUD overlays, camera transitions, particle effects, and adaptive mobile rendering.

🌐 **Live Demo:** [https://relaxed-nasturtium-3abd55.netlify.app](https://relaxed-nasturtium-3abd55.netlify.app)

---

## ✨ Features

- **🎬 Dual-Sequence Canvas Engine**:
  - **Auto-Loop Sequence (225 Frames)**: Smooth continuous loop on initial hero state.
  - **Scroll-Driven Scrubbing (240 Frames)**: Ultra-responsive 360-degree model walkthrough synced with scroll velocity.
  - **Smooth Blending**: Dynamic crossfading between auto-loop and user scroll gestures.
- **⚡ GSAP & ScrollTrigger Magic**:
  - Pinned canvas viewport with custom scroll physics.
  - Staggered entrance animations, progressive telemetry HUD counters, and section overlays.
  - Smooth programmatic navigation scrolling between vehicle design, performance, and engineering specs.
- **📱 Adaptive Device Architecture**:
  - Mobile-first canvas optimization with high-DPI scaling (`devicePixelRatio`).
  - Dynamic neon ambient lighting gradients and atmospheric floating particle system.
  - Touch-optimized gesture handling and responsive HUD layouts.
- **🏎️ Futuristic UI / Telemetry HUD**:
  - Real-time sequence/frame tracker.
  - High-performance specifications display (Top speed, G-force acceleration, 0-100 km/h).
  - Custom neon cursor and corner accents.

---

## 🛠️ Tech Stack

- **Framework:** [Next.js](https://nextjs.org/) (App Router, Static Export ready)
- **UI Library:** [React](https://react.dev/)
- **Language:** [TypeScript](https://www.typescriptlang.org/)
- **Animations:** [GSAP (GreenSock Animation Platform)](https://greensock.com/gsap/) + [ScrollTrigger](https://greensock.com/scrolltrigger/) + [ScrollToPlugin](https://greensock.com/scrolltoplugin/)
- **Rendering:** HTML5 2D Canvas with Image Preloading & Buffering
- **Styling:** Vanilla CSS with custom design tokens & neon glow effects

---

## 🚀 Getting Started

### Prerequisites

Ensure you have [Node.js](https://nodejs.org/) (version 18 or higher) and [npm](https://www.npmjs.com/) installed.

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/Ratnesh919/BMW-M3-GTR.git
   cd BMW-M3-GTR
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Run the development server:
   ```bash
   npm run dev
   ```

4. Open your browser and navigate to:
   ```
   http://localhost:3000
   ```

---

## 📦 Building for Production

To create an optimized production build or static export:

```bash
npm run build
```

The exported static files will be generated in the `out/` directory, ready to be hosted on GitHub Pages, Vercel, Netlify, Cloudflare Pages, or any static web server.

---

## 📂 Project Structure

```
bmw-m3-gtr/
├── public/
│   └── frames/
│       ├── seq1/           # Hero auto-loop frame assets (001-225)
│       └── seq2/           # Scroll-scrub frame assets (001-240)
├── src/
│   └── app/
│       ├── globals.css     # Design tokens, typography, HUD & animations
│       ├── layout.tsx      # Root layout & metadata
│       └── page.tsx        # Canvas engine, GSAP ScrollTrigger & UI
├── next.config.ts          # Next.js configuration (Static export mode)
├── package.json            # Project scripts and dependencies
└── tsconfig.json           # TypeScript configuration
```

---

## 👤 Author

**Ratnesh Kumar Singh**

- GitHub: [@Ratnesh919](https://github.com/Ratnesh919)
- Email: [kumarsinghratnesh3@gmail.com](mailto:kumarsinghratnesh3@gmail.com)

---

## 📄 License

This project is created for showcase and educational purposes.
