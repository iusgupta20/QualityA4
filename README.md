# Clean Air Helper (`QualityA4`)

> A GenAI-powered, accessible Urban Air Quality Assistant for families and communities facing severe winter smog (Challenge 6).

## Vertical & Goal
- **Vertical:** Urban Public Health, Climate Resilience & Accessibility.
- **Goal:** Help any person—including children, elders, low-literacy users, and low-income families—understand the air today and take **free or low-cost, low-emission actions** first. Every recommendation explains **why** it helps and **what effect** it has.

## Public & Government Data Sources
All guidance is grounded exclusively in public, government, and open datasets (no personal social-media scraping):
- **CPCB National AQI (India):** 6-band AQI scale (Good 0–50, Satisfactory 51–100, Moderate 101–200, Poor 201–300, Very Poor 301–400, Severe 401–500) and PM2.5 linear interpolation breakpoints.
- **WHO 2021 Air Quality Guidelines:** 24-hour PM2.5 guideline (15 µg/m³) and annual guideline (5 µg/m³).
- **CAQM GRAP & NCAP:** Graded Response Action Plan stages (I–IV) and National Clean Air Programme advisories.
- **Ministry of Health & Family Welfare (MoHFW) & State PCBs:** Vulnerable group advisories, indoor smoke reduction, and medical red-flag symptoms.
- **Open-Meteo Geocoding & Air Quality APIs:** Open, no-key live PM2.5 data by city.

## How It Works
1. **Air Today (Location & Fallback):** Search any city via Open-Meteo to get live PM2.5 and CPCB AQI, or use quick city presets or the manual AQI slider/input (works 100% offline).
2. **Optional Camera / Photo Haze Hint:** Downscales the image on-device (`max 320px` canvas) and estimates local haze from luminance contrast and grey/warm scattering—no upload required. If you add an optional Gemini API key in memory, it can also read an AQI display or judge haze with strict JSON validation. Clearly labeled as a **visual hint only, not a measurement**.
3. **Your Home (Profile):** Select vulnerable groups (children, elderly, pregnant, asthma/COPD, heart/diabetes, outdoor workers), commute mode, cooking fuel, heating, budget (`₹0` free-only, low-cost DIY, moderate), and existing purifier.
4. **Action Plan:** Generates morning/daytime/evening routines, indoor air hacks (damp-cloth sealing, wet mopping, Clean Room, DIY Corsi-Rosenthal box-fan filter, HEPA), sustainable alternatives, things to avoid, N95 mask guidance, and medical red flags—every item with **Why** and **What it does**.
5. **Impact & Savings (Indicative):** Compares typical vs. recommended daily PM2.5 exposure (`µg/m³·hr`) and calculates weekly/annual CO2 savings.
6. **Myths vs Facts & Affected Groups:** Debunks common winter smog myths and summarizes protections per vulnerable group.
7. **Ask Helper (9 Indian Languages):** Explains the plan or answers questions in English, Hindi, Gujarati, Marathi, Bengali, Tamil, Telugu, Kannada, and Punjabi. Works offline with a deterministic grounded explainer when no API key is entered, or with an optional in-memory Gemini API key (grounded with structured plan JSON, user text delimited and capped at 400 chars, invented statistics forbidden).

## Assumptions (Indicative Models)
- **Exposure comparison:** Assumes ~70% typical indoor infiltration without sealing, ~80% reduction from a well-fitted N95 outdoors, ~25% reduction from sealing + wet mopping, and ~55% additional indoor reduction from HEPA / DIY box-fan filtration. Labeled as **indicative only**, not a clinical measurement.
- **CO2 savings:** Uses conservative indicative factors (`~0.18 kg/km` car, `~0.06 kg/km` two-wheeler, `~8 kg/week` clean cooking shift, `~3 kg/week` avoided waste burning).

## Engineering, Security & Accessibility
- **Architecture:** Zero-build ES modules (`src/core/` pure logic with no DOM; `src/ui/` thin DOM layer).
- **Security:** Strict Content Security Policy (CSP), `textContent`/`createElement` only (no `innerHTML`), allow-list validation, bounded inputs, API key in memory only, `AbortController` timeouts on all `fetch` calls.
- **Accessibility:** 3 themes (`light`, `dark`, `high-contrast`), 3 text sizes (`normal`, `large`, `xlarge`), calm green brand colour, AQI levels encoded with **colour + symbol + number + text label**, 44px+ touch targets, skip link, landmarks, `aria-live` regions, `prefers-color-scheme`, `prefers-reduced-motion`, print stylesheet, Web Speech API voice input & read-aloud with Stop button.

## How to Run & Test Locally
Requires **Node.js 20+** (for the built-in test runner; zero npm dependencies).

```bash
# Run unit tests
npm test

# Serve locally (any static file server works, e.g. Python or Node)
npx --yes serve .
```

## Deploy to GitHub Pages
1. Push this single-branch repository (`main`) to GitHub.
2. Go to **Settings → Pages → Build and deployment**.
3. Set **Source** to `Deploy from a branch`, select `main` and `/ (root)`, and click **Save**.
4. Your app will be live at `https://<your-username>.github.io/QualityA4/`.

## Where GenAI Was Used
- **In-app feature:** Grounded explanation & Q&A in 9 Indian languages + optional multimodal AQI-screen/haze photo check (with strict JSON schema validation and full offline fallback).
- **Engineering:** Used to scaffold modular pure-logic code, Indic translations, accessibility tokens, and unit tests, followed by automated test verification.
