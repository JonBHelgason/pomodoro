# SproutFlow — Cozy ADHD Focus Terrarium (PWA)

A guilt-free, installable Progressive Web App (PWA) designed for ADHD brains and low-motivation days. Built with Vite, React, TypeScript, Tailwind CSS, and the Web Audio API.

## Features
- **Hybrid Focus Timer:**
  - **5-Min "Just Start" Ignition:** Beat task paralysis with a tiny 5-minute commitment, then seamlessly roll into Flowmodoro or a full Pomodoro once momentum kicks in.
  - **Classic Pomodoro:** Customizable work/break durations plus a **+5 min** button when hyperfocus arrives.
  - **Flowmodoro:** Count up freely with zero jarring cutoff and earn a proportional break (`work ÷ 5`, customizable).
- **Zero-Guilt Cozy Terrarium & Greenhouse:**
  - 8 handcrafted animated SVG botanical species that grow live while you focus.
  - Even a 5-minute start or early stop saves a cute **Baby Sprout**—nothing ever withers or resets broken streaks.
  - Offline `localStorage` persistence with **1-click JSON Export / Import**.
- **Anti-Paralysis Workspace:**
  - **One Thing Right Now** single active focus + tiny micro-step checkboxes.
  - **Brain Dump Parking Lot** to park distracting thoughts in 1 click and review them on breaks.
- **Full ADHD Sensory Kit:**
  - Offline Web Audio soundscape mixer (**Warm Brown Noise**, **Greenhouse Rain**, **Cozy Lo-Fi Hum**, **Hearth Crackle**) + gentle singing-bowl chimes.
  - Glanceable visual progress ring, **Document Picture-in-Picture (PiP)** floating mini-timer, and optional browser notifications.
  - Warm Botanical Greenhouse dark-first theme with light mode toggle.

## Local Development
```bash
npm install
npm run dev
```

## Deploy to GitHub Pages
1. Push this repository to GitHub (branch `main`).
2. In your GitHub repo, go to **Settings → Pages → Build and deployment → Source** and select **GitHub Actions**.
3. The included `.github/workflows/deploy.yml` builds and publishes the PWA automatically. Relative paths (`./`) are configured so it works under any repository name or custom domain.
