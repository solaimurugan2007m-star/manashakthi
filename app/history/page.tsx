'use client';
import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { getMoodEntries, getProfile } from '@/lib/storage';
import type { MoodEntry } from '@/lib/storage';

const MOOD_EMOJIS = ['', '😔', '😟', '😐', '😊', '🌟'];
const MOOD_LABELS = ['', 'Struggling', 'Low', 'Neutral', 'Good', 'Thriving'];
const MOOD_COLORS = ['', '#EF4444', '#F97316', '#FBBF24', '#A3E635', '#22C55E'];

function HeatmapGrid({ entries }: { entries: MoodEntry[] }) {
  const entryMap = new Map(entries.map(e => [e.date, e]));

  // Generate last 84 days (12 weeks)
  const days: Array<{ date: string; entry: MoodEntry | null }> = [];
  for (let i = 83; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().slice(0, 10);
    days.push({ date: dateStr, entry: entryMap.get(dateStr) || null });
  }

  // Split into weeks
  const weeks: typeof days[] = [];
  for (let i = 0; i < days.length; i += 7) {
    weeks.push(days.slice(i, i + 7));
  }

  const DAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  return (
    <div>
      <div style={{ display: 'flex', gap: 6, marginBottom: 8 }}>
        <div style={{ width: 32 }} />
        {weeks.map((_, wi) => {
          const firstDay = new Date(weeks[wi][0].date);
          return (
            <div key={wi} style={{ width: 24, fontSize: 10, color: 'var(--text-muted)', textAlign: 'center' }}>
              {wi % 2 === 0 ? firstDay.toLocaleDateString('en', { month: 'short' }) : ''}
            </div>
          );
        })}
      </div>
      <div style={{ display: 'flex', gap: 2 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4, marginRight: 4 }}>
          {DAY_LABELS.map(d => (
            <div key={d} style={{ height: 24, fontSize: 10, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', width: 28 }}>
              {d}
            </div>
          ))}
        </div>
        {weeks.map((week, wi) => (
          <div key={wi} style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            {week.map((day, di) => (
              <div
                key={di}
                title={day.entry ? `${day.date}: ${MOOD_LABELS[day.entry.mood]}` : day.date}
                style={{
                  width: 24, height: 24, borderRadius: 4,
                  background: day.entry
                    ? `${MOOD_COLORS[day.entry.mood]}80`
                    : 'rgba(255,255,255,0.04)',
                  border: day.entry
                    ? `1px solid ${MOOD_COLORS[day.entry.mood]}60`
                    : '1px solid rgba(255,255,255,0.05)',
                  cursor: day.entry ? 'pointer' : 'default',
                  position: 'relative',
                }}
              />
            ))}
          </div>
        ))}
      </div>
      {/* Legend */}
      <div style={{ display: 'flex', gap: 12, marginTop: 16, alignItems: 'center' }}>
        <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Mood:</span>
        {[1,2,3,4,5].map(m => (
          <div key={m} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <div style={{
              width: 16, height: 16, borderRadius: 3,
              background: `${MOOD_COLORS[m]}80`,
              border: `1px solid ${MOOD_COLORS[m]}60`,
            }} />
            <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{MOOD_LABELS[m]}</span>
          </div>
        ))}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <div style={{ width: 16, height: 16, borderRadius: 3, background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }} />
          <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>No entry</span>
        </div>
      </div>
    </div>
  );
}

function LineChart({ entries }: { entries: MoodEntry[] }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || entries.length === 0) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = canvas.width, H = canvas.height;
    const pad = { top: 20, right: 20, bottom: 40, left: 40 };
    const chartW = W - pad.left - pad.right;
    const chartH = H - pad.top - pad.bottom;

    ctx.clearRect(0, 0, W, H);

    // Grid lines
    for (let i = 1; i <= 5; i++) {
      const y = pad.top + chartH - (chartH * (i - 1) / 4);
      ctx.beginPath();
      ctx.moveTo(pad.left, y);
      ctx.lineTo(pad.left + chartW, y);
      ctx.strokeStyle = 'rgba(255,255,255,0.06)';
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.fillStyle = 'rgba(255,255,255,0.3)';
      ctx.font = '11px Inter, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(String(i), pad.left - 8, y + 4);
    }

    const last = entries.slice(-30);
    const points = last.map((e, i) => ({
      x: pad.left + (i / (last.length - 1)) * chartW,
      y: pad.top + chartH - ((e.mood - 1) / 4) * chartH,
      entry: e,
    }));

    // Gradient fill
    if (points.length > 1) {
      ctx.beginPath();
      ctx.moveTo(points[0].x, pad.top + chartH);
      points.forEach(p => ctx.lineTo(p.x, p.y));
      ctx.lineTo(points[points.length - 1].x, pad.top + chartH);
      ctx.closePath();
      const grad = ctx.createLinearGradient(0, pad.top, 0, pad.top + chartH);
      grad.addColorStop(0, 'rgba(168,85,247,0.3)');
      grad.addColorStop(1, 'rgba(168,85,247,0.0)');
      ctx.fillStyle = grad;
      ctx.fill();

      // Line
      ctx.beginPath();
      ctx.moveTo(points[0].x, points[0].y);
      for (let i = 1; i < points.length; i++) {
        const prev = points[i - 1];
        const curr = points[i];
        const cpx = (prev.x + curr.x) / 2;
        ctx.bezierCurveTo(cpx, prev.y, cpx, curr.y, curr.x, curr.y);
      }
      ctx.strokeStyle = 'rgba(168,85,247,0.9)';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // Dots
      points.forEach((p, i) => {
        ctx.beginPath();
        ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
        ctx.fillStyle = MOOD_COLORS[p.entry.mood];
        ctx.fill();
        ctx.strokeStyle = 'var(--bg-primary)';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Date labels at intervals
        if (i % 5 === 0) {
          ctx.fillStyle = 'rgba(255,255,255,0.3)';
          ctx.font = '10px Inter, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(new Date(p.entry.date).toLocaleDateString('en', { month: 'short', day: 'numeric' }), p.x, H - 10);
        }
      });
    }
  }, [entries]);

  return (
    <canvas ref={canvasRef} width={700} height={220} style={{ width: '100%', maxWidth: 700 }} />
  );
}

export default function HistoryPage() {
  const [entries, setEntries] = useState<MoodEntry[]>([]);
  const [profile, setProfile] = useState(getProfile());
  const [view, setView] = useState<'chart' | 'heatmap' | 'journal'>('chart');
  const [selectedEntry, setSelectedEntry] = useState<MoodEntry | null>(null);

  useEffect(() => {
    setEntries(getMoodEntries().sort((a, b) => a.date.localeCompare(b.date)));
    setProfile(getProfile());
  }, []);

  const avgMood = entries.length ? (entries.reduce((s, e) => s + e.mood, 0) / entries.length).toFixed(1) : '—';
  const bestDay = entries.reduce((best, e) => e.mood > (best?.mood || 0) ? e : best, null as MoodEntry | null);
  const totalGratitude = entries.filter(e => e.gratitude.trim().length > 0).length;

  return (
    <div className="page-wrapper" style={{ position: 'relative', overflow: 'hidden' }}>
      <div className="orb orb-coral" style={{ width: 400, height: 400, top: 0, right: -100, opacity: 0.2 }} />

      <div className="container" style={{ paddingTop: 40, paddingBottom: 80 }}>

        {/* Header */}
        <div style={{ marginBottom: 40 }}>
          <div className="badge badge-coral" style={{ marginBottom: 16 }}>Mood History</div>
          <h1 style={{ fontSize: 'clamp(32px, 4vw, 52px)', marginBottom: 12 }}>
            Your <span className="gradient-text-sunset">Healing Story</span>
          </h1>
          <p style={{ color: 'var(--text-secondary)', maxWidth: 480 }}>
            Every entry is a step in your journey. Witness your growth over time.
          </p>
        </div>

        {entries.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '80px 20px' }}>
            <div style={{ fontSize: 80, marginBottom: 24 }}>📖</div>
            <h2 style={{ fontSize: 28, marginBottom: 16 }}>Your Story Hasn&apos;t Started Yet</h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: 32 }}>
              Complete your first daily check-in to begin tracking your wellness journey.
            </p>
            <Link href="/checkin" className="btn btn-primary btn-lg">Start First Check-in 🌸</Link>
          </div>
        ) : (
          <>
            {/* Stats Row */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 16, marginBottom: 32 }}>
              {[
                { label: 'Total Entries', value: String(entries.length), color: 'var(--purple-bright)', icon: '📅' },
                { label: 'Avg Mood', value: String(avgMood), color: '#FBBF24', icon: '📊' },
                { label: 'Longest Streak', value: `${profile.streak} 🔥`, color: '#F97316', icon: '🏆' },
                { label: 'Gratitude Entries', value: String(totalGratitude), color: 'var(--teal)', icon: '🙏' },
                { label: 'Best Mood Day', value: bestDay ? MOOD_EMOJIS[bestDay.mood] : '—', color: '#22C55E', icon: '⭐' },
              ].map((s, i) => (
                <div key={i} className="glass-card" style={{ padding: '20px 16px', textAlign: 'center' }}>
                  <div style={{ fontSize: 24, marginBottom: 8 }}>{s.icon}</div>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: 28, color: s.color, lineHeight: 1 }}>{s.value}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 6, textTransform: 'uppercase', letterSpacing: '0.5px' }}>{s.label}</div>
                </div>
              ))}
            </div>

            {/* View Tabs */}
            <div style={{ display: 'flex', gap: 8, marginBottom: 24 }}>
              {[
                { key: 'chart', label: '📈 Mood Chart' },
                { key: 'heatmap', label: '🗓️ Heatmap' },
                { key: 'journal', label: '📖 Journal' },
              ].map(tab => (
                <button key={tab.key} onClick={() => setView(tab.key as any)} style={{
                  padding: '10px 20px', borderRadius: 24, border: 'none', cursor: 'pointer',
                  background: view === tab.key ? 'var(--gradient-purple)' : 'rgba(255,255,255,0.05)',
                  color: view === tab.key ? 'white' : 'var(--text-secondary)',
                  fontSize: 14, fontWeight: 600, transition: 'all 0.3s',
                }}>
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Chart View */}
            {view === 'chart' && (
              <div className="glass-card" style={{ padding: 32 }}>
                <h3 style={{ fontSize: 18, fontFamily: 'var(--font-body)', fontWeight: 700, marginBottom: 8 }}>
                  30-Day Mood Journey
                </h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginBottom: 24 }}>
                  Your emotional landscape over the past month
                </p>
                <div style={{ overflowX: 'auto' }}>
                  <LineChart entries={entries} />
                </div>
                <div style={{ display: 'flex', gap: 20, marginTop: 24, flexWrap: 'wrap' }}>
                  {[1,2,3,4,5].map(m => (
                    <div key={m} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{ width: 12, height: 12, borderRadius: '50%', background: MOOD_COLORS[m] }} />
                      <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{MOOD_EMOJIS[m]} {MOOD_LABELS[m]}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Heatmap View */}
            {view === 'heatmap' && (
              <div className="glass-card" style={{ padding: 32 }}>
                <h3 style={{ fontSize: 18, fontFamily: 'var(--font-body)', fontWeight: 700, marginBottom: 8 }}>
                  Mood Heatmap — Last 12 Weeks
                </h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginBottom: 24 }}>
                  Like GitHub contributions, but for your mental wellness
                </p>
                <div style={{ overflowX: 'auto' }}>
                  <HeatmapGrid entries={entries} />
                </div>
              </div>
            )}

            {/* Journal View */}
            {view === 'journal' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {[...entries].reverse().map((entry, i) => (
                  <div
                    key={i}
                    className="glass-card"
                    style={{ padding: 24, cursor: 'pointer' }}
                    onClick={() => setSelectedEntry(selectedEntry?.date === entry.date ? null : entry)}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: selectedEntry?.date === entry.date ? 20 : 0 }}>
                      <div style={{
                        width: 48, height: 48, borderRadius: 12, fontSize: 24,
                        background: `${MOOD_COLORS[entry.mood]}15`,
                        border: `1px solid ${MOOD_COLORS[entry.mood]}40`,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        flexShrink: 0,
                      }}>
                        {MOOD_EMOJIS[entry.mood]}
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                          {new Date(entry.date).toLocaleDateString('en', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
                        </div>
                        <div style={{ display: 'flex', gap: 16, marginTop: 4, flexWrap: 'wrap' }}>
                          <span style={{ color: MOOD_COLORS[entry.mood], fontSize: 14, fontWeight: 600 }}>
                            {MOOD_LABELS[entry.mood]}
                          </span>
                          <span style={{ color: 'var(--text-muted)', fontSize: 13 }}>😴 Sleep: {entry.sleep}/5</span>
                          <span style={{ color: 'var(--text-muted)', fontSize: 13 }}>⚡ Energy: {entry.energy}/5</span>
                        </div>
                      </div>
                      <div style={{ color: 'var(--text-muted)', fontSize: 20 }}>
                        {selectedEntry?.date === entry.date ? '▲' : '▼'}
                      </div>
                    </div>

                    {selectedEntry?.date === entry.date && (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                        {entry.gratitude && (
                          <div style={{ background: 'rgba(168,85,247,0.08)', border: '1px solid rgba(168,85,247,0.2)', borderRadius: 12, padding: '14px 18px' }}>
                            <p style={{ fontSize: 12, color: 'var(--purple-light)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 8 }}>Gratitude 🙏</p>
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7, fontStyle: 'italic' }}>&ldquo;{entry.gratitude}&rdquo;</p>
                          </div>
                        )}
                        {entry.notes && (
                          <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 12, padding: '14px 18px' }}>
                            <p style={{ fontSize: 12, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 8 }}>Notes 📝</p>
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7 }}>{entry.notes}</p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
