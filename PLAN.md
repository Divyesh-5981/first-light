PLAN
1. Problem Breakdown
Emotional Interpretation:
Students preparing for NEET/JEE/CUET/CAT/UPSC live under crushing pressure — 10-14 hour study days, family expectations, social isolation, fear of failure, and zero mental health support. They don't talk to counselors. They bottle it up. They need something that listens without judgment at 2am when anxiety peaks.

Technical Interpretation:
We need an AI system that reads natural language journal entries + mood signals → runs them through an LLM with a specialized mental wellness prompt → returns structured emotional analysis → visualizes patterns over time → serves personalized, actionable coping strategies in real-time.

2. User Persona
Arjun, 19 — NEET aspirant, 2nd attempt. Studies 12 hrs/day. Feels like he's falling behind. Doesn't talk about stress with parents (they sacrificed too much). Opens his phone at midnight wondering if he's good enough.

Pain points: No outlet, no feedback, no pattern awareness, no coping tools.
What he needs: To be heard, understood, and given a next step — not a lecture.

3. MVP Definition (5 Core Features)
#	Feature	Why It Wins
1	Daily Mood Check-in	Quick 30-second emotional pulse — emoji + slider + 1-liner
2	AI Journal Analysis	Free-write → GPT-4 returns mood label, risk level, coping strategy
3	Stress Pattern Timeline	7-day visual chart of mental score trends
4	AI Empathy Coach Response	Warm, personalized message — not generic advice
5	Daily Mental Score Dashboard	Single number (0-100) that gamifies self-awareness
4. 🌟 WOW FACTOR Feature
"AI Emotional Mirror"

After journal analysis, the AI doesn't just advise — it reflects back the student's own words in a reframed, empowering way. Like a mirror that shows you stronger than you feel.

"You wrote: 'I keep failing mock tests.' What I hear: Someone who keeps showing up despite difficulty. That's not weakness — that's exactly what NEET demands."

This creates an emotional gut-punch moment for judges and real users. It's the difference between a tool and a companion.

5. System Design
Frontend Architecture:

Single-page React app (Vite + React + TypeScript)
4 views: Dashboard → Check-in → Journal → Insights
Component hierarchy: Layout → Pages → Feature Components → UI primitives
State: React Context + useReducer for wellness data, localStorage persistence
AI Flow:

text

User Journal Entry
       ↓
  Prompt Engineering (system prompt: empathetic mental coach)
       ↓
  Google Gemini API / OpenAI GPT-4o
       ↓
  Structured JSON Response:
  { mood, riskLevel, copingStrategy, mirrorReflection, score }
       ↓
  Rendered as: Summary card + Mirror quote + Action steps
Data Model:

TypeScript

WellnessEntry {
  id: string
  date: string
  moodScore: number (1-10)
  moodEmoji: string
  journalText: string
  aiAnalysis: {
    detectedEmotion: string
    riskLevel: 'low' | 'medium' | 'high' | 'critical'
    mentalScore: number (0-100)
    copingStrategies: string[]
    mirrorReflection: string
    motivationalMessage: string
    keyThemes: string[]
  }
}
State Management:

React Context (WellnessContext) — entries, current analysis, loading states
localStorage — persist all entries client-side (no backend needed for demo)
Custom hooks: useWellness(), useAIAnalysis(), useMoodHistory()
6. Folder Structure
text

src/
├── components/
│   ├── ui/           ← shadcn primitives (Button, Card, etc.)
│   ├── layout/       ← Sidebar, Header, Navigation
│   ├── dashboard/    ← MentalScoreCard, MoodRing, StreakBadge
│   ├── journal/      ← JournalEditor, AIResponseCard, MirrorReflection
│   ├── checkin/      ← MoodPicker, SliderInput, QuickCheckin
│   └── insights/     ← StressTimeline, EmotionBreakdown, PatternCards
├── context/
│   └── WellnessContext.tsx
├── hooks/
│   ├── useAIAnalysis.ts
│   ├── useWellness.ts
│   └── useMoodHistory.ts
├── lib/
│   ├── ai.ts         ← Gemini/OpenAI API call + prompt engineering
│   ├── storage.ts    ← localStorage CRUD
│   └── utils.ts
├── types/
│   └── wellness.ts
└── App.tsx
7. Build Plan (3-Hour Breakdown)
Phase	Time	Deliverable
Foundation	0:00–0:20	Types, Context, storage, AI lib, routing
Dashboard	0:20–0:40	Mental score card, mood ring, streak, quick stats
Check-in	0:40–1:00	Mood picker, emoji selector, energy slider
AI Journal	1:00–1:30	Text editor + Gemini API + structured response render
AI Mirror	1:30–1:50	Mirror reflection component, animated reveal
Insights	1:50–2:20	Timeline chart, emotion breakdown, pattern detection
Polish	2:20–2:50	Animations, mobile, empty states, error handling
Demo Prep	2:50–3:00	Seed data, final build, test
ARCHITECTURE
text

React App (Vite + TypeScript + Tailwind)
    ↕
WellnessContext (Global State)
    ↕
AI Layer (Google Gemini API via fetch)
    ↕
localStorage (Persistence)
MVP FEATURES
Daily Mood Check-in (emoji + energy + stress sliders)
AI-Powered Journal Analysis (emotion detection + risk level)
AI Emotional Mirror (reframing negative thoughts)
7-Day Stress Pattern Timeline (recharts)
Daily Mental Score Dashboard (0-100 gamified score)
WOW FEATURE STRATEGY
The AI Emotional Mirror generates a cinematic animated reveal — the student's own words appear, then transform into a reframed empowering version. This creates a genuine emotional response in both users and judges during the demo.

