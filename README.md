# First Light 🌅

> A calm companion for the long exam night — an AI mental-wellness tracker for NEET, JEE, CUET, CAT & UPSC aspirants.

First Light is a privacy-first web app that listens without judgment. Students check in with their mood, free-write a journal entry, and receive a warm, structured AI reflection — including coping strategies, a daily mental score, and an **AI Emotional Mirror** that reframes their own words into strength. All data stays in the browser.

---

## Table of Contents

- [Why First Light](#why-first-light)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
- [Usage](#usage)
- [Available Scripts](#available-scripts)
- [Project Structure](#project-structure)
- [Data & Privacy](#data--privacy)
- [Testing](#testing)
- [Building for Production](#building-for-production)
- [Important Disclaimer](#important-disclaimer)
- [Contributing](#contributing)
- [License](#license)

---

## Why First Light

Students preparing for high-stakes Indian competitive exams often face crushing pressure: long study days, family expectations, isolation, and fear of failure — frequently with no outlet for the stress. First Light gives them a place to be heard at 2am, understand their emotional patterns over time, and get one steady next step instead of a lecture.

## Features

- **Daily Mood Check-in** — A 30-second emotional pulse: mood emoji, energy slider, and stress slider.
- **AI Journal Analysis** — Free-write an entry and receive structured analysis: detected emotion, risk level, key themes, and stress factors.
- **AI Emotional Mirror** — The signature feature. The AI quotes the student's own words and reframes them into something empowering.
- **Daily Mental Score** — A single 0–100 score that gamifies self-awareness, shown on a dashboard ring.
- **Stress Pattern Insights** — Charts of mental-score and mood trends over time (powered by Recharts).
- **History View** — Browse, review, and delete past entries.
- **Guided Mindfulness Panel** — A built-in breathing/grounding aid for high-stress moments.
- **Demo Mode** — Fully usable with thoughtful canned analysis when no API key is provided.

## Tech Stack

| Area | Technology |
|------|------------|
| Framework | [React 19](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/) |
| Build Tool | [Vite 7](https://vite.dev/) |
| Styling | [Tailwind CSS 4](https://tailwindcss.com/) |
| Animation | [Framer Motion](https://www.framer.com/motion/) |
| Charts | [Recharts](https://recharts.org/) |
| Icons | [Lucide React](https://lucide.dev/) |
| AI | [Google Gemini 1.5 Flash](https://ai.google.dev/) |
| State | React Context + `useReducer` |
| Persistence | Browser `localStorage` |
| Testing | [Vitest](https://vitest.dev/) + [Testing Library](https://testing-library.com/) |

## Getting Started

### Prerequisites

- **Node.js 18+** (Node 20 LTS recommended)
- **npm** (ships with Node)

### Installation

```bash
# Clone the repository
git clone <your-repo-url>
cd ai-student-wellness-tracker

# Install dependencies
npm install
```

### Run the development server

```bash
npm run dev
```

Then open the local URL printed in your terminal (typically `http://localhost:5173`).

## Usage

First Light works out of the box in **Demo Mode** — no setup required. To enable live AI reflections, connect your own free Google Gemini API key:

1. Open [aistudio.google.com](https://aistudio.google.com).
2. Sign in with your Google account.
3. Choose **Get API key** → **Create API key**.
4. In the app, open the API-key modal and paste your key.

The key is stored **only in your browser** (`localStorage`) and is sent directly to Google's API from your device. The free tier covers roughly 1,500 requests per day on Gemini 1.5 Flash.

> If a live request fails, the app gracefully falls back to demo analysis so a check-in is never lost.

## Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start the Vite development server |
| `npm run build` | Build the production bundle |
| `npm run preview` | Preview the production build locally |
| `npm test` | Run the test suite once |
| `npm run test:watch` | Run tests in watch mode |
| `npm run coverage` | Run tests with a coverage report |

## Project Structure

```
src/
├── components/
│   ├── checkin/      # Mood check-in flow
│   ├── dashboard/    # Mental score ring, exam pressure card
│   ├── history/      # Past entries
│   ├── insights/     # Trend charts & pattern detection
│   ├── journal/      # Journal editor + AI response & mirror
│   ├── layout/       # Sidebar, mobile nav
│   ├── modals/       # API key modal
│   └── ui/           # Shared primitives (header, toast, panels)
├── context/
│   └── WellnessContext.tsx   # Global state, check-in flow, persistence
├── lib/
│   ├── ai.ts         # Gemini call, prompt engineering, demo analysis
│   ├── storage.ts    # localStorage CRUD
│   ├── seedData.ts   # Sample data for demos
│   └── utils.ts      # Helpers
├── types/
│   └── wellness.ts   # Shared TypeScript types
├── App.tsx           # View routing
└── main.tsx          # Entry point
```

## Data & Privacy

- **No backend.** All wellness entries live in your browser's `localStorage`.
- **No accounts, no tracking.** Nothing is uploaded to a First Light server — there isn't one.
- **Your key, your call.** The Gemini API key is stored locally and used only for analysis requests you initiate. Journal text is sent to Google only when you submit a check-in with a key connected.
- Clearing your browser storage permanently deletes your entries.

## Testing

The project uses Vitest with React Testing Library and jsdom.

```bash
npm test            # run once
npm run test:watch  # watch mode
npm run coverage    # with coverage
```

## Building for Production

```bash
npm run build
```

The output is written to `dist/`. This project uses `vite-plugin-singlefile`, so the build is bundled into a single self-contained HTML file that can be hosted on any static host or opened directly. Preview it with:

```bash
npm run preview
```

## Important Disclaimer

First Light is a self-reflection and wellness tool. **It is not a substitute for professional mental-health care, diagnosis, or treatment.** The AI responses are supportive in nature and may not be accurate.

If you or someone you know is in crisis or experiencing thoughts of self-harm, please reach out to a qualified professional or a helpline immediately. In India, you can contact **Tele-MANAS at 14416** (national mental health helpline) or **KIRAN at 1800-599-0019**. If there is immediate danger, call your local emergency number.

## Contributing

Contributions are welcome. To propose a change:

1. Fork the repository and create a feature branch.
2. Make your changes and ensure `npm test` and `npm run build` pass.
3. Open a pull request describing what changed and why.

## License

No license file is currently included in this repository. If you intend to share or open-source this project, consider adding a `LICENSE` file (for example, the [MIT License](https://choosealicense.com/licenses/mit/)) to clarify how others may use it.
