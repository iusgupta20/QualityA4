# QualityA4 — Deliverables Kit

## 1. Short Note on Where GenAI Was Used
- **In the App:**
  - **Grounded Multilingual Q&A (9 Indian Languages):** An optional Gemini API integration (with zero-key offline fallback) explains the user's personalized Clean Air Plan in plain, short sentences. The prompt grounds the model strictly in structured plan JSON, forbids invented statistics, and wraps user input in `<user_question>` delimiters (max 400 chars).
  - **Optional Vision Haze / AQI Display Hint:** If the user supplies an in-memory API key, downscaled camera photos (`≤320px`) can be checked for AQI monitor digits or outdoor haze, validated against a strict JSON schema, and clearly labeled as a visual hint only.
- **During Development:**
  - Used AI-assisted engineering to synthesize public-health guidance (CPCB, WHO 2021, GRAP, MoHFW) into pure-logic modules, Indic UI translations (`en`, `hi`, `gu`), accessible CSS design tokens, and Node unit tests.

---

## 2. Draft LinkedIn Post

> Winter smog hits hardest on the people who can least afford expensive air purifiers—children, elders, pregnant women, and outdoor workers.
>
> For Challenge 6, I built **Clean Air Helper (`QualityA4`)** — a lightweight, zero-build, accessibility-first Urban Air Quality Assistant grounded in CPCB National AQI, WHO 2021 guidelines, GRAP, MoHFW advisories, and Open-Meteo live data.
>
> What it does:
> - Checks live city PM2.5 / CPCB AQI (with instant offline manual fallback)
> - Builds a personalized Morning / Daytime / Evening plan based on your household, commute, cooking fuel, and budget (`₹0` free actions first!)
> - Explains **why** every action helps and **what effect** it has
> - Includes an indicative Exposure & CO2 Savings calculator, Myths vs Facts, and an on-device camera haze hint
> - Works in English, Hindi, and Gujarati UI, with grounded AI explanations in **9 Indian languages**, voice input, read-aloud, and Light / Dark / High-Contrast themes.
>
> Built with pure ES modules, zero dependencies, strict CSP, and unit-tested with Node's built-in test runner.
>
> Repo: [Add GitHub Link]
> Live Demo: [Add GitHub Pages Link]
> Demo Video: [Add Unlisted YouTube/Loom Link]
>
> #PublicHealth #CleanAir #Accessibility #GenAI #OpenData #CPCB #ClimateAction

---

## 3. Unlisted Demo Video Outline (2–3 Minutes)
1. **0:00–0:25 — Problem & Goal:** Winter smog impacts families without purifiers; introduce Clean Air Helper (`QualityA4`).
2. **0:25–0:55 — Live Air & Accessibility:** Search a city (or use quick preset), show CPCB AQI badge (colour + symbol + number + label + WHO multiple), toggle Dark / High-Contrast theme and Hindi/Gujarati UI.
3. **0:55–1:35 — Personalized Plan & Impact:** Select household profile (children, asthma, biomass cooking, free-only budget) and show tailored Morning/Daytime/Evening plan with "Why" and "What it does", plus Exposure & CO2 calculators.
4. **1:35–2:15 — Voice, Camera & 9-Language Helper:** Demo offline grounded Q&A (and optional Gemini key), Read Aloud + Stop button, and on-device photo haze hint.
5. **2:15–2:30 — Engineering & Deploy:** Show `npm test` passing in Node and GitHub Pages link.
