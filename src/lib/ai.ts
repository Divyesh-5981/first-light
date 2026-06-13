import type { AIAnalysis, EmotionType, RiskLevel, CheckInData } from '../types/wellness';

const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent';

const EMOTIONS = new Set<EmotionType>([
  'calm', 'motivated', 'anxious', 'stressed', 'burned_out',
  'confused', 'hopeful', 'overwhelmed', 'self_doubt', 'determined',
]);
const RISK_LEVELS = new Set<RiskLevel>(['low', 'medium', 'high', 'critical']);

const SYSTEM_PROMPT = `You are MindMap — an empathetic AI mental wellness companion specifically designed for Indian students preparing for high-stakes competitive exams (NEET, JEE, CUET, CAT, UPSC).

Your role is to:
1. Analyze journal entries and mood data with deep emotional intelligence
2. Detect psychological states: stress, burnout, self-doubt, anxiety, confusion, or positive states like determination and hope
3. Identify specific exam-related stressors (mock test performance, time pressure, comparison, fear of failure, family expectations)
4. Provide warm, non-judgmental, culturally aware responses
5. Offer concrete, actionable coping strategies tailored to exam preparation context
6. Create a powerful "mirror reflection" that reframes the student's own words in an empowering way

CRITICAL: Your mirror reflection must quote or paraphrase the student's actual words, then reframe them powerfully. Make it emotionally resonant.

Respond ONLY with valid JSON matching this exact schema:
{
  "detectedEmotion": one of ["calm", "motivated", "anxious", "stressed", "burned_out", "confused", "hopeful", "overwhelmed", "self_doubt", "determined"],
  "riskLevel": one of ["low", "medium", "high", "critical"],
  "mentalScore": integer 0-100 (higher = better mental wellness),
  "summary": "2-3 sentence warm, empathetic summary of the student's current emotional state",
  "copingStrategies": array of exactly 4 specific, actionable strategies (strings, each 1-2 sentences),
  "mirrorReflection": "A powerful 2-3 sentence reflection that quotes the student's own words/feelings and reframes them into strength. Start with 'What I hear you saying is...' or 'Behind your words, I see...' or 'You wrote about...'",
  "motivationalMessage": "One powerful, specific, culturally resonant motivational message (2-3 sentences). Reference their specific exam if mentioned.",
  "keyThemes": array of 3-5 string keywords (e.g. ["mock test anxiety", "time pressure", "self-comparison"]),
  "stressFactors": array of 2-4 identified stress triggers
}

Score guidelines:
- 75-100: Calm, motivated, determined, hopeful
- 50-74: Mild anxiety or stress but manageable
- 25-49: High stress, overwhelm, or self-doubt
- 0-24: Burnout, critical anxiety, needs urgent support

Be warm, specific, and genuinely helpful. Never be generic or dismissive.`;

export async function analyzeWellness(
  data: CheckInData,
  apiKey: string
): Promise<AIAnalysis> {
  const userPrompt = `Please analyze this student's mental wellness data:

Exam Preparing For: ${data.examFocus || 'Competitive exam'}
Current Mood Score: ${data.moodScore}/10 (${data.moodEmoji})
Energy Level: ${data.energyLevel}/10
Stress Level: ${data.stressLevel}/10

Journal Entry:
"${data.journalText || 'No journal entry provided.'}"

Provide a deep, empathetic analysis and return the JSON response.`;

  const response = await fetch(`${GEMINI_API_URL}?key=${apiKey}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [
        {
          role: 'user',
          parts: [{ text: `${SYSTEM_PROMPT}\n\n${userPrompt}` }],
        },
      ],
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 1024,
        responseMimeType: 'application/json',
      },
    }),
  });

  if (!response.ok) {
    const body: unknown = await response.json().catch(() => ({}));
    const message =
      typeof body === 'object' && body !== null && 'error' in body &&
      typeof (body as { error?: { message?: unknown } }).error?.message === 'string'
        ? (body as { error: { message: string } }).error.message
        : `API error: ${response.status}`;
    throw new Error(message);
  }

  const result = await response.json();
  const text = result?.candidates?.[0]?.content?.parts?.[0]?.text;

  if (!text) throw new Error('No response from AI. Please check your API key.');

  const parsed = JSON.parse(text) as Partial<AIAnalysis>;

  // Validate and sanitize — never trust the shape or enum values the model returns.
  return {
    detectedEmotion: EMOTIONS.has(parsed.detectedEmotion as EmotionType) ? parsed.detectedEmotion as EmotionType : 'stressed',
    riskLevel: RISK_LEVELS.has(parsed.riskLevel as RiskLevel) ? parsed.riskLevel as RiskLevel : 'medium',
    mentalScore: Math.min(100, Math.max(0, Number(parsed.mentalScore) || 50)),
    summary: parsed.summary ?? '',
    copingStrategies: Array.isArray(parsed.copingStrategies) ? parsed.copingStrategies.slice(0, 4) : [],
    mirrorReflection: parsed.mirrorReflection ?? '',
    motivationalMessage: parsed.motivationalMessage ?? '',
    keyThemes: Array.isArray(parsed.keyThemes) ? parsed.keyThemes : [],
    stressFactors: Array.isArray(parsed.stressFactors) ? parsed.stressFactors : [],
  };
}

// Demo analysis for when no API key is provided
export function getDemoAnalysis(data: CheckInData): AIAnalysis {
  const score = data.moodScore * 5 + (10 - data.stressLevel) * 3 + data.energyLevel * 2;
  const mentalScore = Math.min(100, Math.max(10, score));

  const isHighStress = data.stressLevel >= 7;
  const isLowMood = data.moodScore <= 4;

  if (isHighStress && isLowMood) {
    return {
      detectedEmotion: 'overwhelmed',
      riskLevel: 'high',
      mentalScore,
      summary: "You're carrying a heavy load right now, and that takes real courage to acknowledge. The combination of high stress and low mood signals that your mind needs care just as much as your preparation does.",
      copingStrategies: [
        "Try the 5-4-3-2-1 grounding technique: name 5 things you see, 4 you can touch, 3 you hear, 2 you smell, 1 you taste. Do this right now.",
        "Take a 20-minute break from studying. A short walk outside can reset your cortisol levels better than pushing through.",
        "Write down 3 things you DO understand well about your exam subject. Your brain tends to hide what you know when stressed.",
        "Set a micro-goal: study for just 25 minutes, then reward yourself. Small wins rebuild confidence.",
      ],
      mirrorReflection: "Behind your current struggle, I see someone who cares deeply — about their future, their family's hopes, their own potential. That level of caring is not weakness. It is the same fire that, when channeled, will carry you through this exam.",
      motivationalMessage: `Every topper you admire had days exactly like this. The difference isn't that they never felt overwhelmed — it's that they chose to show up anyway. You showing up here, being honest about how you feel, is step one. Step two starts now.`,
      keyThemes: ['exam pressure', 'mental fatigue', 'stress overload'],
      stressFactors: ['study pressure', 'low energy reserves', 'mood disruption'],
    };
  }

  if (data.moodScore >= 7) {
    return {
      detectedEmotion: 'motivated',
      riskLevel: 'low',
      mentalScore,
      summary: "You're in a genuinely good space today — your mood and energy are aligned. This is the kind of day to lean into deep work and tackle the harder concepts you've been putting off.",
      copingStrategies: [
        "Channel this momentum into your weakest subject — high-energy days are perfect for tackling difficult material.",
        "Do a quick 10-minute review of your progress. Seeing how far you've come will amplify your motivation.",
        "Share your positive energy with a study group or friend — collective motivation compounds.",
        "Plan tomorrow's schedule today while you're feeling clear-headed. Future-you will thank you.",
      ],
      mirrorReflection: "What I hear in your energy today is someone who has been doing the work, and it's showing. The good days aren't luck — they're the compound interest of every hard day you pushed through.",
      motivationalMessage: "You're in the zone. This is what consistent effort feels like from the inside. Trust the process, stay present, and remember: the student who wins isn't the one who never struggles — it's the one who keeps going.",
      keyThemes: ['positive momentum', 'high motivation', 'good energy'],
      stressFactors: [],
    };
  }

  return {
    detectedEmotion: 'anxious',
    riskLevel: 'medium',
    mentalScore,
    summary: "There's a mix of determination and anxiety in your current state — which is completely normal for someone taking their preparation seriously. The anxiety you feel is evidence that this matters to you.",
    copingStrategies: [
      "Practice box breathing for 4 minutes: inhale 4 counts, hold 4, exhale 4, hold 4. This directly calms your nervous system.",
      "Break today's study plan into 3 specific, small tasks. Completion creates momentum.",
      "Remind yourself: anxiety and readiness feel similar. The nervousness you feel is your body preparing, not warning.",
      "Limit comparison with peers. Your journey is not their journey. Focus on your own 1% daily improvement.",
    ],
    mirrorReflection: "You are showing up on a day when it would have been easy not to. That quiet resilience — logging in, reflecting, seeking support — is not small. It's actually the defining trait of students who make it.",
    motivationalMessage: "The gap between where you are and where you want to be is not empty space — it's filled with the work you're already doing. Keep your head down, trust your preparation, and let the results be a pleasant surprise.",
    keyThemes: ['exam anxiety', 'performance concern', 'study pressure'],
    stressFactors: ['uncertainty about results', 'preparation timeline'],
  };
}
