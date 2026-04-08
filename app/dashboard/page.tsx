'use client';
import { useEffect, useState, useRef } from 'react';
import Link from 'next/link';
import { getProfile, getMoodEntries, calculateSoulScore, getTodayEntry } from '@/lib/storage';
import type { MoodEntry, UserProfile } from '@/lib/storage';

const MOOD_EMOJIS = ['', '😔', '😟', '😐', '😊', '🌟'];
const MOOD_LABELS = ['', 'Struggling', 'Low', 'Neutral', 'Good', 'Thriving'];
const MOOD_COLORS = ['', '#EF4444', '#F97316', '#FBBF24', '#A3E635', '#22C55E'];
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

function SoulScoreRing({ score }: { score: number }) {
  const size = 180;
  const stroke = 14;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = (score / 100) * circumference;
  const [animScore, setAnimScore] = useState(0);

  useEffect(() => {
    let frame: number;
    let start: number | null = null;
    const duration = 1500;
    const animate = (ts: number) => {
      if (!start) start = ts;
      const elapsed = ts - start;
      const pct = Math.min(elapsed / duration, 1);
      const ease = 1 - Math.pow(1 - pct, 3);
      setAnimScore(Math.round(ease * score));
      if (pct < 1) frame = requestAnimationFrame(animate);
    };
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [score]);

  const color = score >= 75 ? '#22C55E' : score >= 50 ? '#A855F7' : score >= 25 ? '#F97316' : '#EF4444';

  return (
    <div style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={size/2} cy={size/2} r={radius} fill="none"
          stroke="rgba(255,255,255,0.06)" strokeWidth={stroke} />
        <circle cx={size/2} cy={size/2} r={radius} fill="none"
          stroke={color} strokeWidth={stroke}
          strokeDasharray={`${progress} ${circumference}`}
          strokeLinecap="round"
          style={{ filter: `drop-shadow(0 0 12px ${color})`, transition: 'stroke-dasharray 1.5s ease' }}
        />
      </svg>
      <div style={{ position: 'absolute', textAlign: 'center' }}>
        <div style={{ fontFamily: 'var(--font-display)', fontSize: 42, color, lineHeight: 1 }}>
          {animScore}
        </div>
        <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px' }}>
          Soul Score™
        </div>
      </div>
    </div>
  );
}

function StreakConstellation({ streak }: { streak: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = canvas.width, H = canvas.height;
    ctx.clearRect(0, 0, W, H);

    const maxStars = Math.max(streak, 1);
    const stars: Array<{ x: number; y: number; r: number; opacity: number; pulse: number }> = [];

    // Generate star positions using golden ratio for natural distribution
    for (let i = 0; i < maxStars; i++) {
      const golden = (1 + Math.sqrt(5)) / 2;
      const angle = i * golden * 2 * Math.PI;
      const radius = Math.sqrt(i / maxStars) * (Math.min(W, H) * 0.4);
      stars.push({
        x: W / 2 + Math.cos(angle) * radius,
        y: H / 2 + Math.sin(angle) * radius,
        r: i === maxStars - 1 ? 5 : Math.random() * 2.5 + 1.5,
        opacity: i === maxStars - 1 ? 1 : 0.6 + (i / maxStars) * 0.4,
        pulse: Math.random() * Math.PI * 2,
      });
    }

    let animId: number;
    let t = 0;

    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      t += 0.02;

      // Draw connections
      for (let i = 1; i < stars.length; i++) {
        const prev = stars[i - 1], curr = stars[i];
        const alpha = 0.15 * (i / stars.length);
        ctx.beginPath();
        ctx.moveTo(prev.x, prev.y);
        ctx.lineTo(curr.x, curr.y);
        ctx.strokeStyle = `rgba(168,85,247,${alpha})`;
        ctx.lineWidth = 0.8;
        ctx.stroke();
      }

      // Draw stars
      stars.forEach((s, i) => {
        const isLatest = i === maxStars - 1;
        const wobble = Math.sin(t + s.pulse) * 0.3;
        const r = s.r + wobble;

        if (isLatest) {
          // Glowing latest star
          const gradient = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, 16);
          gradient.addColorStop(0, 'rgba(251,191,36,0.8)');
          gradient.addColorStop(0.5, 'rgba(249,115,22,0.3)');
          gradient.addColorStop(1, 'transparent');
          ctx.beginPath();
          ctx.arc(s.x, s.y, 16, 0, Math.PI * 2);
          ctx.fillStyle = gradient;
          ctx.fill();
        }

        const grd = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, r * 2);
        grd.addColorStop(0, isLatest ? 'rgba(251,191,36,1)' : `rgba(168,85,247,${s.opacity})`);
        grd.addColorStop(1, 'transparent');
        ctx.beginPath();
        ctx.arc(s.x, s.y, r, 0, Math.PI * 2);
        ctx.fillStyle = grd;
        ctx.fill();
      });

      animId = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(animId);
  }, [streak]);

  return (
    <div style={{ textAlign: 'center' }}>
      <canvas ref={canvasRef} width={260} height={200} style={{ display: 'block', margin: '0 auto' }} />
      <p style={{ color: 'var(--text-muted)', fontSize: 12, marginTop: 8 }}>
        {streak === 0 ? 'Start your first check-in to plant your first star' :
         streak === 1 ? 'Your first star is shining! ⭐' :
         `${streak} stars in your constellation ✨`}
      </p>
    </div>
  );
}

function MoodBar({ entry, maxDate }: { entry: MoodEntry; maxDate: string }) {
  const colors = ['', '#EF4444', '#F97316', '#FBBF24', '#A3E635', '#22C55E'];
  const pct = (entry.mood / 5) * 100;
  const day = new Date(entry.date).toLocaleDateString('en', { weekday: 'short' });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
      <div style={{ fontSize: 11, color: colors[entry.mood], fontWeight: 700 }}>{entry.mood}/5</div>
      <div style={{
        width: 28, height: 100, background: 'rgba(255,255,255,0.06)',
        borderRadius: 6, overflow: 'hidden', position: 'relative',
      }}>
        <div style={{
          position: 'absolute', bottom: 0, left: 0, right: 0,
          height: `${pct}%`,
          background: `linear-gradient(to top, ${colors[entry.mood]}, ${colors[entry.mood]}80)`,
          borderRadius: '6px 6px 0 0',
          transition: 'height 1s ease',
          boxShadow: `0 0 8px ${colors[entry.mood]}60`,
        }} />
      </div>
      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{day}</div>
    </div>
  );
}

export default function DashboardPage() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [entries, setEntries] = useState<MoodEntry[]>([]);
  const [todayEntry, setTodayEntry] = useState<MoodEntry | null>(null);
  const [soulScore, setSoulScore] = useState(0);

  useEffect(() => {
    const p = getProfile();
    const e = getMoodEntries();
    const te = getTodayEntry();
    const score = calculateSoulScore(e, p);
    setProfile({ ...p, soulScore: score });
    setEntries(e);
    setTodayEntry(te);
    setSoulScore(score);
  }, []);

  const last7 = entries.slice(-7);
  const avgMood = last7.length ? (last7.reduce((s, e) => s + e.mood, 0) / last7.length).toFixed(1) : '—';
  const avgSleep = last7.length ? (last7.reduce((s, e) => s + e.sleep, 0) / last7.length).toFixed(1) : '—';
  const avgEnergy = last7.length ? (last7.reduce((s, e) => s + e.energy, 0) / last7.length).toFixed(1) : '—';

  if (!profile) return <div className="page-wrapper" />;

  return (
    <div className="page-wrapper" style={{ position: 'relative', overflow: 'hidden' }}>
      <div className="orb orb-purple" style={{ width: 500, height: 500, top: -200, right: -100, opacity: 0.25 }} />

      <div className="container" style={{ paddingTop: 40, paddingBottom: 80 }}>

        {/* Header */}
        <div style={{ marginBottom: 40, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 16 }}>
          <div>
            <div className="badge badge-purple" style={{ marginBottom: 12 }}>Your Dashboard</div>
            <h1 style={{ fontSize: 'clamp(28px, 4vw, 48px)' }}>
              Good {new Date().getHours() < 12 ? 'Morning' : new Date().getHours() < 17 ? 'Afternoon' : 'Evening'} 🌸
            </h1>
            <p style={{ color: 'var(--text-secondary)', marginTop: 8 }}>
              {new Date().toLocaleDateString('en', { weekday: 'long', month: 'long', day: 'numeric' })}
            </p>
          </div>
          {!todayEntry && (
            <Link href="/checkin" className="btn btn-primary">
              Complete Today&apos;s Check-in ✨
            </Link>
          )}
        </div>

        {/* Crisis banner if mood is low */}
        {todayEntry && todayEntry.mood <= 2 && (
          <div className="alert alert-danger" style={{ marginBottom: 32 }}>
            <span style={{ fontSize: 20 }}>💙</span>
            <div>
              <strong>We see you&apos;re having a tough day.</strong> Remember, it&apos;s okay not to be okay.{' '}
              <Link href="/chat" style={{ color: 'inherit', fontWeight: 600 }}>Talk to your AI therapist</Link> or{' '}
              <Link href="/therapists" style={{ color: 'inherit', fontWeight: 600 }}>connect with a real therapist</Link>.
              If you&apos;re in crisis, call iCall: <strong>91-529-87821</strong>
            </div>
          </div>
        )}

        {/* Top Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 20, marginBottom: 32 }}>
          {[
            { label: 'Day Streak 🔥', value: String(profile.streak), color: '#F97316', sub: profile.streak > 0 ? 'Keep it going!' : 'Start today!' },
            { label: 'Total Check-ins', value: String(profile.totalCheckins), color: 'var(--purple-bright)', sub: 'All time sessions' },
            { label: "Today's Mood", value: todayEntry ? MOOD_EMOJIS[todayEntry.mood] : '—', color: todayEntry ? MOOD_COLORS[todayEntry.mood] : 'var(--text-muted)', sub: todayEntry ? MOOD_LABELS[todayEntry.mood] : 'Not checked in yet' },
            { label: '7-Day Avg Mood', value: String(avgMood), color: '#22C55E', sub: 'Rolling average' },
          ].map((card, i) => (
            <div key={i} className="glass-card" style={{ padding: '24px 20px' }}>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: 12 }}>{card.label}</div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: 40, color: card.color, lineHeight: 1, marginBottom: 8 }}>{card.value}</div>
              <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{card.sub}</div>
            </div>
          ))}
        </div>

        {/* Soul Score + Constellation */}
        <div className="grid-2" style={{ marginBottom: 32 }}>
          <div className="glass-card" style={{ padding: 32 }}>
            <h3 style={{ fontSize: 18, fontFamily: 'var(--font-body)', fontWeight: 700, marginBottom: 8 }}>Soul Score™</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginBottom: 24 }}>
              Composite wellness metric across mood, sleep, energy & streak
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 24 }}>
              <SoulScoreRing score={soulScore} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
              {[
                { label: 'Mood', value: avgMood, color: 'var(--purple-bright)' },
                { label: 'Sleep', value: avgSleep, color: 'var(--teal)' },
                { label: 'Energy', value: avgEnergy, color: 'var(--gold)' },
              ].map((m, i) => (
                <div key={i} style={{ textAlign: 'center', padding: '12px 8px', background: 'rgba(255,255,255,0.03)', borderRadius: 12 }}>
                  <div style={{ color: m.color, fontWeight: 700, fontSize: 20 }}>{m.value}</div>
                  <div style={{ color: 'var(--text-muted)', fontSize: 11, marginTop: 4 }}>{m.label}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="glass-card" style={{ padding: 32 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <h3 style={{ fontSize: 18, fontFamily: 'var(--font-body)', fontWeight: 700 }}>Streak Constellation</h3>
              <span style={{ fontSize: 24 }}>🔥</span>
            </div>
            <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginBottom: 16 }}>
              Each star is a day you showed up for yourself
            </p>
            <StreakConstellation streak={profile.streak} />
          </div>
        </div>

        {/* Mood Chart */}
        <div className="glass-card" style={{ padding: 32, marginBottom: 32 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
            <h3 style={{ fontSize: 18, fontFamily: 'var(--font-body)', fontWeight: 700 }}>7-Day Mood Journey</h3>
            <Link href="/history" style={{ color: 'var(--purple-bright)', fontSize: 14, textDecoration: 'none' }}>View full history →</Link>
          </div>
          {last7.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-muted)' }}>
              <p style={{ fontSize: 40, marginBottom: 16 }}>📊</p>
              <p>Complete your first check-in to see your mood journey</p>
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 16, justifyContent: 'center' }}>
              {last7.map((e, i) => <MoodBar key={i} entry={e} maxDate={last7[last7.length - 1].date} />)}
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
          {[
            { href: '/chat', icon: '🤖', title: 'AI Therapist', desc: 'Start a therapy session', color: 'var(--purple-bright)' },
            { href: '/therapists', icon: '👨‍⚕️', title: 'Live Therapist', desc: 'Book a real session', color: 'var(--gold)' },
            { href: '/history', icon: '📈', title: 'Mood History', desc: 'See your full journey', color: 'var(--teal)' },
            { href: '/checkin', icon: '✅', title: 'Check In', desc: todayEntry ? 'Update today\'s entry' : 'Log your mood now', color: '#86EFAC' },
          ].map((a, i) => (
            <Link key={i} href={a.href} style={{ textDecoration: 'none' }}>
              <div className="glass-card" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: 16 }}>
                <div style={{
                  width: 48, height: 48, fontSize: 24,
                  background: `${a.color}15`, border: `1px solid ${a.color}30`,
                  borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center',
                  flexShrink: 0,
                }}>
                  {a.icon}
                </div>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 15, color: 'var(--text-primary)' }}>{a.title}</div>
                  <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{a.desc}</div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
