'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { saveMoodEntry, getProfile, saveProfile, updateStreak, calculateSoulScore, getMoodEntries, getTodayEntry } from '@/lib/storage';

const MOODS = [
  { emoji: '😔', label: 'Struggling', color: '#EF4444', desc: 'Having a really tough time' },
  { emoji: '😟', label: 'Low', color: '#F97316', desc: 'Feeling down or worried' },
  { emoji: '😐', label: 'Neutral', color: '#FBBF24', desc: 'Just getting through the day' },
  { emoji: '😊', label: 'Good', color: '#A3E635', desc: 'Feeling pretty decent' },
  { emoji: '🌟', label: 'Thriving', color: '#22C55E', desc: 'On top of the world!' },
];

const GRATITUDE_PROMPTS = [
  'One thing that made you smile today…',
  'Something you\'re proud of recently…',
  'A person who made a difference for you…',
  'A small joy you noticed today…',
  'Something you\'re looking forward to…',
];

function SliderInput({ value, onChange, min = 1, max = 5, color = 'var(--purple-bright)' }: {
  value: number; onChange: (v: number) => void; min?: number; max?: number; color?: string;
}) {
  return (
    <div style={{ position: 'relative', paddingBottom: 8 }}>
      <input
        type="range" min={min} max={max} value={value}
        onChange={e => onChange(Number(e.target.value))}
        style={{
          width: '100%', height: 6, appearance: 'none',
          background: `linear-gradient(to right, ${color} 0%, ${color} ${((value - min) / (max - min)) * 100}%, rgba(255,255,255,0.1) ${((value - min) / (max - min)) * 100}%)`,
          borderRadius: 3, outline: 'none', cursor: 'pointer',
          WebkitAppearance: 'none',
        }}
      />
      <style>{`
        input[type=range]::-webkit-slider-thumb {
          -webkit-appearance: none;
          width: 22px; height: 22px;
          border-radius: 50%;
          background: ${color};
          box-shadow: 0 0 12px ${color}80;
          cursor: pointer;
          border: 2px solid white;
        }
      `}</style>
    </div>
  );
}

export default function CheckinPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [mood, setMood] = useState<number | null>(null);
  const [sleep, setSleep] = useState(3);
  const [energy, setEnergy] = useState(3);
  const [gratitude, setGratitude] = useState('');
  const [notes, setNotes] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [profile, setProfile] = useState(getProfile());
  const [alreadyCheckedIn, setAlreadyCheckedIn] = useState(false);
  const [promptIdx] = useState(Math.floor(Math.random() * GRATITUDE_PROMPTS.length));

  useEffect(() => {
    const todayEntry = getTodayEntry();
    if (todayEntry) {
      setAlreadyCheckedIn(true);
      setMood(todayEntry.mood - 1);
      setSleep(todayEntry.sleep);
      setEnergy(todayEntry.energy);
    }
    setProfile(getProfile());
  }, []);

  const totalSteps = 4;

  function handleSubmit() {
    if (mood === null) return;
    const today = new Date().toISOString().slice(0, 10);
    const entry = {
      date: today,
      mood: mood + 1,
      sleep,
      energy,
      gratitude,
      notes,
      timestamp: Date.now(),
    };
    saveMoodEntry(entry);
    const updatedProfile = updateStreak(profile);
    const allEntries = getMoodEntries();
    const newSoul = calculateSoulScore([...allEntries, entry], updatedProfile);
    const finalProfile = { ...updatedProfile, soulScore: newSoul };
    saveProfile(finalProfile);
    setProfile(finalProfile);
    setSubmitted(true);
  }

  if (submitted) {
    return (
      <div className="page-wrapper" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh' }}>
        <div style={{ textAlign: 'center', maxWidth: 480, padding: '0 24px' }}>
          <div style={{ fontSize: 80, marginBottom: 24, animation: 'heartbeat 1s ease-in-out 3' }}>🎉</div>
          <h1 style={{ fontSize: 'clamp(32px, 5vw, 48px)', marginBottom: 16 }}>
            Check-in <span className="gradient-text">Complete!</span>
          </h1>
          <div className="glass-card" style={{ padding: 32, marginBottom: 32 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
              <div>
                <div style={{ fontSize: 36, fontFamily: 'var(--font-display)', color: 'var(--purple-bright)' }}>
                  🔥 {profile.streak}
                </div>
                <div style={{ color: 'var(--text-muted)', fontSize: 13, marginTop: 4 }}>Day Streak</div>
              </div>
              <div>
                <div style={{ fontSize: 36, fontFamily: 'var(--font-display)', color: 'var(--gold)' }}>
                  {profile.soulScore}
                </div>
                <div style={{ color: 'var(--text-muted)', fontSize: 13, marginTop: 4 }}>Soul Score™</div>
              </div>
            </div>
          </div>
          <p style={{ color: 'var(--text-secondary)', marginBottom: 32, lineHeight: 1.7 }}>
            {mood !== null && mood < 2
              ? "I hear you — tough days are part of the journey. Would you like to talk to your AI therapist?"
              : "Amazing! Your consistency is building something beautiful. Keep going! 🌸"}
          </p>
          <div style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap' }}>
            {mood !== null && mood < 2 && (
              <button onClick={() => router.push('/chat')} className="btn btn-primary">
                Talk to AI Therapist 🤖
              </button>
            )}
            <button onClick={() => router.push('/dashboard')} className="btn btn-secondary">
              View Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (alreadyCheckedIn) {
    return (
      <div className="page-wrapper" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh' }}>
        <div style={{ textAlign: 'center', maxWidth: 480, padding: '0 24px' }}>
          <div style={{ fontSize: 80, marginBottom: 24 }}>✅</div>
          <h1 style={{ fontSize: 40, marginBottom: 16 }}>Already Checked In <span className="gradient-text">Today!</span></h1>
          <p style={{ color: 'var(--text-secondary)', marginBottom: 32 }}>
            You&apos;ve already completed today&apos;s check-in. Your streak is safe at 🔥 {profile.streak} days!
          </p>
          <div style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap' }}>
            <button onClick={() => router.push('/dashboard')} className="btn btn-primary">Go to Dashboard</button>
            <button onClick={() => router.push('/chat')} className="btn btn-secondary">Chat with AI</button>
          </div>
          <button
            onClick={() => setAlreadyCheckedIn(false)}
            style={{ marginTop: 16, color: 'var(--text-muted)', background: 'none', border: 'none', cursor: 'pointer', fontSize: 14 }}
          >
            Update today&apos;s entry anyway →
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="page-wrapper" style={{ position: 'relative', overflow: 'hidden' }}>
      <div className="orb orb-purple" style={{ width: 500, height: 500, top: -100, left: -100, opacity: 0.3 }} />
      <div className="orb orb-teal" style={{ width: 300, height: 300, bottom: 100, right: -50, opacity: 0.2 }} />

      <div className="container" style={{ maxWidth: 640, paddingTop: 120, paddingBottom: 80 }}>

        {/* Header */}
        <div style={{ marginBottom: 40 }}>
          <div className="badge badge-purple" style={{ marginBottom: 16 }}>
            Day {profile.totalCheckins + 1} · Streak 🔥 {profile.streak}
          </div>
          <h1 style={{ fontSize: 'clamp(32px, 5vw, 52px)', marginBottom: 8 }}>
            Daily <span className="gradient-text">Check-in</span>
          </h1>
          <p style={{ color: 'var(--text-secondary)' }}>
            Take 2 minutes to check in with yourself. You deserve this.
          </p>
        </div>

        {/* Progress bar */}
        <div style={{ marginBottom: 40 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
            {['Mood', 'Body', 'Gratitude', 'Notes'].map((label, i) => (
              <span key={i} style={{
                fontSize: 12, fontWeight: 600,
                color: i <= step ? 'var(--purple-bright)' : 'var(--text-muted)',
                textTransform: 'uppercase', letterSpacing: '0.5px',
              }}>{label}</span>
            ))}
          </div>
          <div style={{ height: 4, background: 'rgba(255,255,255,0.08)', borderRadius: 2, overflow: 'hidden' }}>
            <div style={{
              height: '100%',
              width: `${((step + 1) / totalSteps) * 100}%`,
              background: 'var(--gradient-purple)',
              borderRadius: 2,
              transition: 'width 0.4s ease',
            }} />
          </div>
        </div>

        {/* Step 0: Mood */}
        {step === 0 && (
          <div className="glass-card" style={{ padding: 40 }}>
            <h2 style={{ fontSize: 28, marginBottom: 8, fontFamily: 'var(--font-body)', fontWeight: 700 }}>
              How are you feeling right now? 💭
            </h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: 40, fontSize: 15 }}>
              Be honest — this is your safe space.
            </p>
            <div style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap', marginBottom: 40 }}>
              {MOODS.map((m, i) => (
                <button
                  key={i}
                  onClick={() => setMood(i)}
                  style={{
                    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8,
                    padding: '20px 16px', borderRadius: 20, cursor: 'pointer',
                    background: mood === i ? `${m.color}20` : 'rgba(255,255,255,0.04)',
                    border: mood === i ? `2px solid ${m.color}` : '2px solid rgba(255,255,255,0.08)',
                    transition: 'all 0.3s',
                    transform: mood === i ? 'scale(1.08)' : 'scale(1)',
                    flex: '1 1 80px',
                  }}
                >
                  <span style={{ fontSize: 40 }}>{m.emoji}</span>
                  <span style={{ color: mood === i ? m.color : 'var(--text-secondary)', fontSize: 13, fontWeight: 600 }}>
                    {m.label}
                  </span>
                  <span style={{ color: 'var(--text-muted)', fontSize: 11, textAlign: 'center' }}>
                    {m.desc}
                  </span>
                </button>
              ))}
            </div>
            <button
              onClick={() => mood !== null && setStep(1)}
              disabled={mood === null}
              className="btn btn-primary"
              style={{ width: '100%', opacity: mood === null ? 0.5 : 1 }}
            >
              Continue →
            </button>
          </div>
        )}

        {/* Step 1: Body */}
        {step === 1 && (
          <div className="glass-card" style={{ padding: 40 }}>
            <h2 style={{ fontSize: 28, marginBottom: 8, fontFamily: 'var(--font-body)', fontWeight: 700 }}>
              How&apos;s your body doing? 💪
            </h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: 40, fontSize: 15 }}>
              Body and mind are deeply connected.
            </p>

            <div style={{ marginBottom: 36 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <span style={{ fontWeight: 600 }}>Sleep Quality 🌙</span>
                <span style={{ color: 'var(--teal)', fontWeight: 700, fontSize: 18 }}>
                  {['Poor', 'Fair', 'OK', 'Good', 'Amazing'][sleep - 1]}
                </span>
              </div>
              <SliderInput value={sleep} onChange={setSleep} color="var(--teal)" />
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)', fontSize: 12, marginTop: 8 }}>
                <span>Barely slept</span><span>Slept like a baby</span>
              </div>
            </div>

            <div style={{ marginBottom: 40 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <span style={{ fontWeight: 600 }}>Energy Level ⚡</span>
                <span style={{ color: 'var(--gold)', fontWeight: 700, fontSize: 18 }}>
                  {['Exhausted', 'Tired', 'Moderate', 'Energized', 'Supercharged'][energy - 1]}
                </span>
              </div>
              <SliderInput value={energy} onChange={setEnergy} color="var(--gold)" />
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)', fontSize: 12, marginTop: 8 }}>
                <span>No energy</span><span>Full of life</span>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 12 }}>
              <button onClick={() => setStep(0)} className="btn btn-secondary" style={{ flex: 1 }}>← Back</button>
              <button onClick={() => setStep(2)} className="btn btn-primary" style={{ flex: 2 }}>Continue →</button>
            </div>
          </div>
        )}

        {/* Step 2: Gratitude */}
        {step === 2 && (
          <div className="glass-card" style={{ padding: 40 }}>
            <h2 style={{ fontSize: 28, marginBottom: 8, fontFamily: 'var(--font-body)', fontWeight: 700 }}>
              Gratitude Moment 🙏
            </h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: 32, fontSize: 15 }}>
              Research shows gratitude rewires your brain toward positivity.
            </p>
            <div style={{
              background: 'rgba(168,85,247,0.08)',
              border: '1px solid rgba(168,85,247,0.2)',
              borderRadius: 12, padding: '16px 20px',
              marginBottom: 20, fontSize: 15,
              color: 'var(--purple-light)',
              fontStyle: 'italic',
            }}>
              💭 {GRATITUDE_PROMPTS[promptIdx]}
            </div>
            <textarea
              className="input"
              style={{ height: 140, marginBottom: 32 }}
              placeholder="Write freely, even a sentence counts..."
              value={gratitude}
              onChange={e => setGratitude(e.target.value)}
            />
            <div style={{ display: 'flex', gap: 12 }}>
              <button onClick={() => setStep(1)} className="btn btn-secondary" style={{ flex: 1 }}>← Back</button>
              <button onClick={() => setStep(3)} className="btn btn-primary" style={{ flex: 2 }}>Continue →</button>
            </div>
          </div>
        )}

        {/* Step 3: Notes */}
        {step === 3 && (
          <div className="glass-card" style={{ padding: 40 }}>
            <h2 style={{ fontSize: 28, marginBottom: 8, fontFamily: 'var(--font-body)', fontWeight: 700 }}>
              Anything else? 💬
            </h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: 32, fontSize: 15 }}>
              Free space to vent, celebrate, or just think out loud.
            </p>
            <textarea
              className="input"
              style={{ height: 160, marginBottom: 32 }}
              placeholder="What&apos;s on your mind today? (optional)"
              value={notes}
              onChange={e => setNotes(e.target.value)}
            />

            {/* Summary */}
            <div style={{
              background: 'rgba(255,255,255,0.03)',
              border: '1px solid rgba(255,255,255,0.07)',
              borderRadius: 12, padding: 20, marginBottom: 32,
            }}>
              <p style={{ color: 'var(--text-muted)', fontSize: 12, textTransform: 'uppercase', letterSpacing: '1px', marginBottom: 12 }}>Your check-in summary</p>
              <div style={{ display: 'flex', gap: 24 }}>
                <div>
                  <span style={{ fontSize: 28 }}>{mood !== null ? MOODS[mood].emoji : '?'}</span>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>Mood</div>
                </div>
                <div>
                  <span style={{ fontSize: 20, fontWeight: 700, color: 'var(--teal)' }}>
                    {['','😴','😑','😐','😌','😴'][sleep]}
                  </span>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>Sleep {sleep}/5</div>
                </div>
                <div>
                  <span style={{ fontSize: 20, fontWeight: 700, color: 'var(--gold)' }}>⚡ {energy}/5</span>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>Energy</div>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 12 }}>
              <button onClick={() => setStep(2)} className="btn btn-secondary" style={{ flex: 1 }}>← Back</button>
              <button onClick={handleSubmit} className="btn btn-primary" style={{ flex: 2 }}>
                Complete Check-in 🌸
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
