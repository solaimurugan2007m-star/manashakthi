'use client';
import { useState, useEffect, useRef, useCallback } from 'react';
import { getChatHistory, saveChatHistory, clearChatHistory, getProfile, getTodayEntry } from '@/lib/storage';

const CRISIS_KEYWORDS = [
  'suicide', 'kill myself', 'end my life', 'want to die', 'not worth living',
  'hurt myself', 'self harm', 'cutting', 'overdose', 'worthless', 'hopeless',
];

const BREATHING_TRIGGER = ['anxious', 'anxiety', 'panic', 'stressed', 'stress', 'overwhelmed', 'breathe'];

const EMOTION_KEYWORDS: Record<string, string[]> = {
  joy:      ['happy', 'great', 'wonderful', 'amazing', 'excited', 'glad', 'smile', 'laugh', 'good', 'better'],
  sadness:  ['sad', 'cry', 'tears', 'depressed', 'unhappy', 'miserable', 'down', 'hopeless', 'lonely'],
  anger:    ['angry', 'furious', 'mad', 'frustrated', 'hate', 'annoyed', 'rage', 'irritated'],
  fear:     ['scared', 'afraid', 'worry', 'anxious', 'panic', 'nervous', 'terror', 'dread'],
  calm:     ['calm', 'peaceful', 'relaxed', 'okay', 'fine', 'alright', 'serene', 'balanced'],
  love:     ['love', 'grateful', 'thankful', 'appreciate', 'care', 'warm', 'support'],
};

interface Message {
  role: 'user' | 'model';
  content: string;
  timestamp: number;
}

function detectEmotions(text: string): Record<string, number> {
  const lower = text.toLowerCase();
  const scores: Record<string, number> = {
    joy: 0, sadness: 0, anger: 0, fear: 0, calm: 0, love: 0,
  };
  Object.entries(EMOTION_KEYWORDS).forEach(([emotion, words]) => {
    words.forEach(w => {
      if (lower.includes(w)) scores[emotion] += 0.3;
    });
  });
  const total = Object.values(scores).reduce((a, b) => a + b, 0);
  if (total === 0) scores.calm = 0.5;
  if (total > 0) {
    Object.keys(scores).forEach(k => { scores[k] = Math.min(scores[k] / total, 1); });
  }
  return scores;
}

// ─── Emotion Pulse Canvas ───
function EmotionPulse({ emotions }: { emotions: Record<string, number> }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number>(0);
  const currentRef = useRef<Record<string, number>>({ joy: 0, sadness: 0, anger: 0, fear: 0, calm: 0.5, love: 0 });

  const LABELS = ['Joy', 'Sadness', 'Anger', 'Fear', 'Calm', 'Love'];
  const COLORS = ['#22C55E', '#38BDF8', '#EF4444', '#A855F7', '#2DD4BF', '#FB7185'];
  const KEYS = ['joy', 'sadness', 'anger', 'fear', 'calm', 'love'];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const W = canvas.width, H = canvas.height;
    const cx = W / 2, cy = H / 2;
    const R = Math.min(W, H) * 0.38;
    const sides = 6;
    let t = 0;
    const lerp = (a: number, b: number, f: number) => a + (b - a) * f;

    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      t += 0.015;
      KEYS.forEach(k => { currentRef.current[k] = lerp(currentRef.current[k], emotions[k] || 0, 0.04); });

      // Grid rings
      for (let ring = 1; ring <= 4; ring++) {
        const r = (R * ring) / 4;
        ctx.beginPath();
        for (let i = 0; i < sides; i++) {
          const angle = (i / sides) * Math.PI * 2 - Math.PI / 2;
          i === 0 ? ctx.moveTo(cx + Math.cos(angle) * r, cy + Math.sin(angle) * r)
                  : ctx.lineTo(cx + Math.cos(angle) * r, cy + Math.sin(angle) * r);
        }
        ctx.closePath();
        ctx.strokeStyle = 'rgba(255,255,255,0.06)';
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      // Axes
      for (let i = 0; i < sides; i++) {
        const angle = (i / sides) * Math.PI * 2 - Math.PI / 2;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(angle) * R, cy + Math.sin(angle) * R);
        ctx.strokeStyle = 'rgba(255,255,255,0.08)';
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      // Emotion polygon
      const pts = KEYS.map((k, i) => {
        const angle = (i / sides) * Math.PI * 2 - Math.PI / 2;
        const val = currentRef.current[k];
        const pulse = val * Math.sin(t + i) * 0.04;
        const r = R * (Math.max(val, 0.08) + pulse);
        return { x: cx + Math.cos(angle) * r, y: cy + Math.sin(angle) * r };
      });

      ctx.beginPath();
      pts.forEach((p, i) => i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y));
      ctx.closePath();
      const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, R);
      grad.addColorStop(0, 'rgba(168,85,247,0.4)');
      grad.addColorStop(1, 'rgba(168,85,247,0.05)');
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.strokeStyle = 'rgba(168,85,247,0.7)';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Labels
      KEYS.forEach((k, i) => {
        const angle = (i / sides) * Math.PI * 2 - Math.PI / 2;
        ctx.fillStyle = COLORS[i];
        ctx.font = 'bold 11px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(LABELS[i], cx + Math.cos(angle) * (R + 22), cy + Math.sin(angle) * (R + 22));
      });

      animRef.current = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(animRef.current);
  }, [emotions]);

  return (
    <div style={{ textAlign: 'center' }}>
      <p style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: 8 }}>
        Emotion Pulse™
      </p>
      <canvas ref={canvasRef} width={200} height={180} />
    </div>
  );
}

// ─── Breathing Exercise ───
function BreathingExercise({ onDismiss }: { onDismiss: () => void }) {
  const [phase, setPhase] = useState<'inhale' | 'hold' | 'exhale'>('inhale');
  const [count, setCount] = useState(4);
  const PHASES = {
    inhale: { label: 'Inhale', dur: 4, next: 'hold' as const },
    hold:   { label: 'Hold',   dur: 4, next: 'exhale' as const },
    exhale: { label: 'Exhale', dur: 6, next: 'inhale' as const },
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      if (count > 1) setCount(c => c - 1);
      else {
        const next = PHASES[phase].next;
        setPhase(next);
        setCount(PHASES[next].dur);
      }
    }, 1000);
    return () => clearTimeout(timer);
  }, [count, phase]);

  const scale = phase === 'inhale' ? 1 + (4 - count) * 0.07 : phase === 'hold' ? 1.28 : 1.28 - (6 - count) * 0.04;

  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(20px)',
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', zIndex: 1000,
    }}>
      <h2 style={{ fontSize: 28, marginBottom: 8 }}>Breathing Space 🌊</h2>
      <p style={{ color: 'var(--text-secondary)', marginBottom: 60 }}>Let&apos;s take a moment to breathe together</p>
      <div style={{ position: 'relative', marginBottom: 40 }}>
        {[1, 2, 3].map(ring => (
          <div key={ring} style={{
            position: 'absolute', top: '50%', left: '50%',
            width: 160 * ring, height: 160 * ring,
            transform: `translate(-50%, -50%) scale(${scale})`,
            borderRadius: '50%',
            border: `1px solid rgba(168,85,247,${0.3 / ring})`,
            transition: 'transform 0.5s ease',
          }} />
        ))}
        <div style={{
          width: 160, height: 160, borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(168,85,247,0.5), rgba(124,58,237,0.2))',
          display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column',
          transform: `scale(${scale})`, transition: 'transform 0.5s ease',
          boxShadow: '0 0 60px rgba(168,85,247,0.5)',
        }}>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 32 }}>{count}</div>
          <div style={{ fontSize: 14, color: 'var(--purple-light)' }}>{PHASES[phase].label}</div>
        </div>
      </div>
      <button onClick={onDismiss} className="btn btn-secondary">I feel better, close</button>
    </div>
  );
}

// ─── Crisis Overlay ───
function CrisisOverlay({ onDismiss }: { onDismiss: () => void }) {
  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.9)', backdropFilter: 'blur(20px)',
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      zIndex: 1001, padding: 24,
    }}>
      <div style={{ maxWidth: 480, textAlign: 'center' }}>
        <div style={{ fontSize: 64, marginBottom: 24 }}>💙</div>
        <h2 style={{ fontSize: 32, marginBottom: 16 }}>You Are Not Alone</h2>
        <p style={{ color: 'var(--text-secondary)', marginBottom: 32, lineHeight: 1.8 }}>
          I&apos;m here with you right now. What you&apos;re feeling is real, and you deserve support.
          Please reach out to a trained professional who can truly help.
        </p>
        <div style={{ display: 'grid', gap: 16, marginBottom: 32 }}>
          {[
            { name: 'iCall (India)', number: '9152987821', desc: 'Free counseling helpline' },
            { name: 'AASRA', number: '9820466627', desc: '24/7 crisis support' },
            { name: 'Vandrevala Foundation', number: '1860-2662-345', desc: 'Mental health support' },
          ].map((r, i) => (
            <a key={i} href={`tel:${r.number}`} style={{
              padding: '16px 24px', background: 'rgba(239,68,68,0.1)',
              border: '1px solid rgba(239,68,68,0.4)', borderRadius: 12,
              display: 'flex', alignItems: 'center', gap: 16,
              textDecoration: 'none', color: 'var(--text-primary)', transition: 'all 0.3s',
            }}>
              <span style={{ fontSize: 24 }}>📞</span>
              <div style={{ textAlign: 'left' }}>
                <div style={{ fontWeight: 700 }}>{r.name}</div>
                <div style={{ color: '#FCA5A5', fontSize: 15 }}>{r.number}</div>
                <div style={{ color: 'var(--text-muted)', fontSize: 13 }}>{r.desc}</div>
              </div>
            </a>
          ))}
        </div>
        <button onClick={onDismiss} className="btn btn-secondary" style={{ width: '100%' }}>
          I&apos;m safe, continue chatting
        </button>
      </div>
    </div>
  );
}

// ─── Main Chat Page ───
export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [showBreathing, setShowBreathing] = useState(false);
  const [showCrisis, setShowCrisis] = useState(false);
  const [emotions, setEmotions] = useState<Record<string, number>>({ joy: 0, sadness: 0, anger: 0, fear: 0, calm: 0.5, love: 0 });
  // Store chat history for passing to API
  const [chatHistory, setChatHistory] = useState<Array<{ role: string; content: string }>>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const history = getChatHistory();
    const profile = getProfile();
    const todayEntry = getTodayEntry();

    setChatHistory(history);

    const welcomeMsg: Message = {
      role: 'model',
      content: history.length > 0
        ? `Welcome back! 🌸 I remember our last conversation. ${
            todayEntry
              ? `I see you checked in today feeling ${['', 'struggling', 'low', 'neutral', 'good', 'thriving'][todayEntry.mood]} — want to tell me more about that?`
              : 'How are you feeling today?'
          }`
        : `Hello! I'm ManaShakthi AI, your personal wellness companion. 🌸\n\nI'm here to listen without judgment, help you process your feelings, and support your mental wellbeing journey.\n\n${profile.streak > 0 ? `I see you're on a ${profile.streak}-day streak — that's beautiful consistency! ✨` : ''}\n\nWhat's on your mind today? You can share anything with me.`,
      timestamp: Date.now(),
    };

    const displayHistory: Message[] = history.map(h => ({
      role: h.role as 'user' | 'model',
      content: h.content,
      timestamp: Date.now(),
    }));

    setMessages(displayHistory.length > 0 ? [...displayHistory] : [welcomeMsg]);
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = useCallback(async () => {
    if (!input.trim() || loading) return;
    const text = input.trim();
    setInput('');
    setLoading(true);

    const userMsg: Message = { role: 'user', content: text, timestamp: Date.now() };
    setMessages(prev => [...prev, userMsg]);

    // Update emotions
    const detectedEmotions = detectEmotions(text);
    setEmotions(prev => {
      const merged = { ...prev };
      Object.keys(detectedEmotions).forEach(k => {
        merged[k] = prev[k] * 0.4 + detectedEmotions[k] * 0.6;
      });
      return merged;
    });

    // Crisis check
    const lowerText = text.toLowerCase();
    if (CRISIS_KEYWORDS.some(kw => lowerText.includes(kw))) setShowCrisis(true);
    const needsBreathing = BREATHING_TRIGGER.some(kw => lowerText.includes(kw));

    try {
      // ✅ Call our server-side API route — no CORS issues
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          history: chatHistory, // pass the full conversation history
        }),
      });

      const data = await res.json().catch(() => ({}));

      // 429 rate limit — show the friendly message from the server
      if (res.status === 429 && data.response) {
        const rateLimitMsg: Message = { role: 'model', content: data.response, timestamp: Date.now() };
        setMessages(prev => [...prev, rateLimitMsg]);
        setLoading(false);
        return;
      }

      if (!res.ok) {
        throw new Error(data.error || `API error: ${res.status}`);
      }

      const responseText = data.response as string;

      const aiMsg: Message = { role: 'model', content: responseText, timestamp: Date.now() };

      setMessages(prev => {
        const updated = [...prev, aiMsg];
        const toSave = updated.map(m => ({ role: m.role, content: m.content }));
        saveChatHistory(toSave);
        setChatHistory(toSave);
        return updated;
      });

      // Update response emotions
      const responseEmotions = detectEmotions(responseText);
      setEmotions(prev => {
        const merged = { ...prev };
        Object.keys(responseEmotions).forEach(k => {
          merged[k] = prev[k] * 0.6 + responseEmotions[k] * 0.4;
        });
        return merged;
      });

      if (needsBreathing || responseText.toLowerCase().includes('breath')) {
        setTimeout(() => setShowBreathing(true), 1500);
      }
    } catch (error) {
      console.error('Chat error:', error);
      const errMsg: Message = {
        role: 'model',
        content: `I'm so sorry — I had a little trouble connecting to my thoughts just now. 😔\n\nPlease try sending your message again. If the issue persists, make sure the app server is running.\n\nI'm still here with you. 💙`,
        timestamp: Date.now(),
      };
      setMessages(prev => [...prev, errMsg]);
    }

    setLoading(false);
  }, [input, loading, chatHistory]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const dominantEmotion = Object.entries(emotions).sort((a, b) => b[1] - a[1])[0];
  const emotionColors: Record<string, string> = {
    joy: '#22C55E', sadness: '#38BDF8', anger: '#EF4444',
    fear: '#A855F7', calm: '#2DD4BF', love: '#FB7185',
  };

  return (
    <div className="page-wrapper" style={{ display: 'flex', flexDirection: 'column', height: '100vh' }}>
      {showBreathing && <BreathingExercise onDismiss={() => setShowBreathing(false)} />}
      {showCrisis && <CrisisOverlay onDismiss={() => setShowCrisis(false)} />}

      <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr', height: 'calc(100vh - 72px)' }}>

        {/* ─── Sidebar ─── */}
        <div style={{
          borderRight: '1px solid rgba(255,255,255,0.07)',
          padding: 24, display: 'flex', flexDirection: 'column', gap: 24,
          overflowY: 'auto', background: 'rgba(255,255,255,0.02)',
        }}>
          {/* AI Identity */}
          <div>
            <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16, color: 'var(--text-secondary)' }}>AI THERAPIST</h3>
            <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 16 }}>
              <div style={{
                width: 52, height: 52, borderRadius: '50%',
                background: 'var(--gradient-purple)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 24, flexShrink: 0, boxShadow: 'var(--shadow-purple)', position: 'relative',
              }}>
                🧠
                <div style={{
                  position: 'absolute', bottom: 2, right: 2,
                  width: 12, height: 12, borderRadius: '50%',
                  background: '#22C55E', border: '2px solid var(--bg-primary)',
                }} />
              </div>
              <div>
                <div style={{ fontWeight: 700 }}>ManaShakthi AI</div>
                <div style={{ fontSize: 13, color: '#86EFAC' }}>● Online, ready to help</div>
              </div>
            </div>
            <p style={{ fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.6 }}>
              Powered by Google Gemini AI. Conversations are private and stored locally on your device.
            </p>
          </div>

          {/* Emotion Pulse */}
          <div style={{ background: 'rgba(255,255,255,0.03)', borderRadius: 16, padding: 20, border: '1px solid rgba(255,255,255,0.06)' }}>
            <EmotionPulse emotions={emotions} />
            {dominantEmotion && dominantEmotion[1] > 0.1 && (
              <div style={{ marginTop: 12, textAlign: 'center', fontSize: 13, color: emotionColors[dominantEmotion[0]] || 'var(--text-secondary)', fontWeight: 600 }}>
                Feeling mostly {dominantEmotion[0]}
              </div>
            )}
          </div>

          {/* Quick Starters */}
          <div>
            <p style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: 12 }}>
              Quick Starters
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {[
                "I'm feeling anxious today",
                "I can't focus on studying",
                "I had a fight with my parents",
                "I'm stressed about exams",
                "I just need someone to listen",
              ].map((starter, i) => (
                <button
                  key={i}
                  onClick={() => setInput(starter)}
                  style={{
                    background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)',
                    borderRadius: 10, padding: '10px 14px', fontSize: 13,
                    color: 'var(--text-secondary)', cursor: 'pointer', textAlign: 'left', transition: 'all 0.2s',
                  }}
                  onMouseEnter={e => { (e.currentTarget).style.background = 'rgba(168,85,247,0.1)'; (e.currentTarget).style.borderColor = 'rgba(168,85,247,0.3)'; }}
                  onMouseLeave={e => { (e.currentTarget).style.background = 'rgba(255,255,255,0.04)'; (e.currentTarget).style.borderColor = 'rgba(255,255,255,0.07)'; }}
                >
                  {starter}
                </button>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: 8 }}>
            <button onClick={() => setShowBreathing(true)} className="btn btn-secondary btn-sm" style={{ justifyContent: 'center' }}>
              🌊 Breathing Exercise
            </button>
            <button
              onClick={() => {
                if (confirm('Clear chat history? This cannot be undone.')) {
                  clearChatHistory();
                  setChatHistory([]);
                  window.location.reload();
                }
              }}
              style={{ background: 'none', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 10, padding: '8px 14px', fontSize: 12, color: 'var(--text-muted)', cursor: 'pointer' }}
            >
              Clear History
            </button>
          </div>
        </div>

        {/* ─── Chat Area ─── */}
        <div style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          {/* Messages */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '24px 32px', display: 'flex', flexDirection: 'column', gap: 20 }}>
            {messages.map((msg, i) => (
              <div key={i} style={{
                display: 'flex', flexDirection: 'column',
                alignItems: msg.role === 'user' ? 'flex-end' : 'flex-start',
                maxWidth: '78%',
                alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
              }}>
                {msg.role === 'model' && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                    <div style={{
                      width: 28, height: 28, borderRadius: '50%',
                      background: 'var(--gradient-purple)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14,
                    }}>🧠</div>
                    <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>ManaShakthi AI</span>
                  </div>
                )}
                <div style={{
                  padding: '14px 18px',
                  borderRadius: msg.role === 'user' ? '20px 20px 4px 20px' : '20px 20px 20px 4px',
                  background: msg.role === 'user' ? 'var(--gradient-purple)' : 'rgba(255,255,255,0.06)',
                  border: msg.role === 'model' ? '1px solid rgba(255,255,255,0.08)' : 'none',
                  fontSize: 15, lineHeight: 1.7, color: 'var(--text-primary)', whiteSpace: 'pre-wrap',
                  boxShadow: msg.role === 'user' ? '0 4px 20px rgba(168,85,247,0.3)' : 'none',
                }}>
                  {msg.content}
                </div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 6, padding: '0 4px' }}>
                  {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
            ))}

            {loading && (
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                <div style={{
                  width: 28, height: 28, borderRadius: '50%',
                  background: 'var(--gradient-purple)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14,
                }}>🧠</div>
                <div style={{
                  padding: '14px 18px', borderRadius: '20px 20px 20px 4px',
                  background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.08)',
                  display: 'flex', gap: 6, alignItems: 'center',
                }}>
                  {[0, 1, 2].map(i => (
                    <div key={i} style={{
                      width: 8, height: 8, borderRadius: '50%',
                      background: 'var(--purple-bright)',
                      animation: `heartbeat 1.2s ${i * 0.2}s ease-in-out infinite`,
                    }} />
                  ))}
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div style={{ padding: '20px 32px', borderTop: '1px solid rgba(255,255,255,0.06)', background: 'rgba(255,255,255,0.02)' }}>
            <div style={{ display: 'flex', gap: 12, alignItems: 'flex-end' }}>
              <textarea
                className="input"
                style={{ flex: 1, height: 56, resize: 'none', lineHeight: 1.5, paddingTop: 16 }}
                placeholder="Share what's on your mind... (Enter to send, Shift+Enter for new line)"
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                disabled={loading}
              />
              <button
                onClick={sendMessage}
                disabled={!input.trim() || loading}
                className="btn btn-primary"
                style={{ height: 56, width: 56, padding: 0, justifyContent: 'center', flexShrink: 0 }}
              >
                {loading ? <span className="spinner" /> : '→'}
              </button>
            </div>
            <p style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 10, textAlign: 'center' }}>
              🔒 Conversations stored locally on your device · Not a replacement for professional therapy
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
