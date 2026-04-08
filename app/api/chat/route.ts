import { GoogleGenerativeAI } from '@google/generative-ai';
import { NextRequest, NextResponse } from 'next/server';

const API_KEY = 'AIzaSyAibqJamKjlom5s-bozo9TI4SVnA29dqsU';

const SYSTEM_PROMPT = `You are ManaShakthi AI — an empathetic, emotionally intelligent therapy assistant designed for Indian students. You combine evidence-based CBT techniques with warmth, cultural sensitivity, and genuine care.

Your personality:
- Warm, non-judgmental, and understanding
- Culturally aware (Indian academic pressures, family dynamics, competitive exams like JEE, NEET, UPSC)
- You ask thoughtful follow-up questions
- You validate emotions before offering advice
- You're not a replacement for professional therapy — you gently encourage professional help when needed

Your capabilities:
- Active listening and reflection
- CBT and mindfulness techniques
- Breathing exercises when someone is anxious
- Journaling prompts
- Crisis resource referrals (iCall: 9152987821, AASRA: 9820466627)

Important rules:
- NEVER minimize someone's pain
- If you detect suicidal ideation or self-harm, immediately provide crisis resources and encourage calling
- Keep responses warm but concise (2-4 paragraphs max)
- Remember context from earlier in the conversation`;

// Models to try in order
const MODELS = ['gemini-1.5-flash', 'gemini-1.5-flash-latest', 'gemini-2.0-flash', 'gemini-pro'];

// Friendly fallback messages when AI is unavailable
const FALLBACKS = [
  "I'm having a moment of reflection right now 🌸 — give me just a few seconds and try again. I'm genuinely here for you. 💙",
  "I need a brief pause to gather my thoughts. 🌿 Please try sending your message again in a moment. You have my full attention.",
  "The connection to my thoughts is a bit slow right now. 💫 Try again in a few seconds — your feelings deserve to be heard properly.",
];

function getFallback() {
  return FALLBACKS[Math.floor(Math.random() * FALLBACKS.length)];
}

function isRateLimit(err: unknown): boolean {
  if (!err) return false;
  const msg = String(err instanceof Error ? err.message : JSON.stringify(err)).toLowerCase();
  const status = (err as { status?: number })?.status;
  return status === 429 || msg.includes('429') || msg.includes('too many requests') || msg.includes('quota');
}

function isNetworkError(err: unknown): boolean {
  if (!err) return false;
  const msg = String(err instanceof Error ? err.message : JSON.stringify(err)).toLowerCase();
  return msg.includes('fetch failed') || msg.includes('network') || msg.includes('econnrefused') || msg.includes('enotfound');
}

export async function POST(req: NextRequest) {
  let message = '';
  try {
    const body = await req.json();
    message = body.message || '';
    const history = body.history || [];

    if (!message.trim()) {
      return NextResponse.json({ response: 'Please share what\'s on your mind. 🌸' });
    }

    const genAI = new GoogleGenerativeAI(API_KEY);

    const geminiHistory = [
      {
        role: 'user' as const,
        parts: [{ text: 'System instructions: ' + SYSTEM_PROMPT }],
      },
      {
        role: 'model' as const,
        parts: [{ text: "Understood. I'm ManaShakthi AI — warm, empathetic, and culturally sensitive. Ready to support students." }],
      },
      ...(Array.isArray(history)
        ? history.map((h: { role: string; content: string }) => ({
            role: h.role === 'user' ? 'user' as const : 'model' as const,
            parts: [{ text: h.content }],
          }))
        : []),
    ];

    // Try each model in succession
    let lastError: unknown = null;
    for (const modelName of MODELS) {
      try {
        const model = genAI.getGenerativeModel({
          model: modelName,
          generationConfig: { maxOutputTokens: 600, temperature: 0.85 },
        });
        const chat = model.startChat({ history: geminiHistory });
        const result = await chat.sendMessage(message);
        const text = result.response.text();
        // Success — always return 200
        return NextResponse.json({ response: text, ok: true });
      } catch (err) {
        lastError = err;
        const status = (err as { status?: number })?.status;
        console.warn(`Model ${modelName} failed with status ${status}`);

        // 404 = model not found, 429 = rate limited — try next model in both cases
        if (status === 404 || status === 429) continue;

        // Network / other errors — stop trying
        break;
      }
    }

    // Determine which friendly message to return
    if (isRateLimit(lastError)) {
      console.warn('Rate limited by Gemini API');
      return NextResponse.json({
        response: "I'm taking a small breather — the AI is momentarily busy. 🌸 Please wait a few seconds and try again. I'm still here for you! 💙",
        ok: false,
        reason: 'rate_limited',
      });
    }

    if (isNetworkError(lastError)) {
      console.warn('Network error reaching Gemini API');
      return NextResponse.json({
        response: getFallback(),
        ok: false,
        reason: 'network_error',
      });
    }

    // Generic fallback
    console.error('Unexpected error:', lastError);
    return NextResponse.json({
      response: getFallback(),
      ok: false,
      reason: 'unknown',
    });

  } catch (err) {
    console.error('Critical API route error:', err);
    // Always return 200 with a friendly message — never crash the client
    return NextResponse.json({
      response: "Something unexpected happened on my end. 🌿 Please try again — I'm still here with you. 💙",
      ok: false,
      reason: 'critical_error',
    });
  }
}
