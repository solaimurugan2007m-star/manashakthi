'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';

const MOODS = [
  { emoji: '😔', label: 'Struggling', color: '#EF4444' },
  { emoji: '😟', label: 'Low', color: '#F97316' },
  { emoji: '😐', label: 'Neutral', color: '#FBBF24' },
  { emoji: '😊', label: 'Good', color: '#A3E635' },
  { emoji: '🌟', label: 'Thriving', color: '#22C55E' },
];

const FEATURES = [
  {
    icon: '🧠',
    title: 'AI Therapist',
    desc: 'Gemini-powered conversational therapy with emotion sensing and memory. Available 24/7.',
    color: 'var(--purple-bright)',
    gradient: 'linear-gradient(135deg, rgba(168,85,247,0.2), rgba(124,58,237,0.1))',
    badge: 'AI Powered',
  },
  {
    icon: '🔥',
    title: 'Streak Constellation',
    desc: 'Your daily consistency builds a personal star map. Never miss a check-in.',
    color: '#F97316',
    gradient: 'linear-gradient(135deg, rgba(249,115,22,0.2), rgba(251,191,36,0.1))',
    badge: 'Gamified',
  },
  {
    icon: '💜',
    title: 'Soul Score™',
    desc: 'A unique wellness metric combining mood, sleep, energy & streak into one living score.',
    color: '#FB7185',
    gradient: 'linear-gradient(135deg, rgba(251,113,133,0.2), rgba(236,72,153,0.1))',
    badge: 'Exclusive',
  },
  {
    icon: '🌊',
    title: 'Emotion Pulse',
    desc: 'Live animated radar that visualizes your emotional landscape as you chat.',
    color: 'var(--teal)',
    gradient: 'linear-gradient(135deg, rgba(45,212,191,0.2), rgba(56,189,248,0.1))',
    badge: 'Real-time',
  },
  {
    icon: '👨‍⚕️',
    title: 'Live Therapist',
    desc: 'Book real sessions with certified therapists. Crisis support always available.',
    color: '#FBBF24',
    gradient: 'linear-gradient(135deg, rgba(251,191,36,0.2), rgba(249,115,22,0.1))',
    badge: 'Real Human',
  },
  {
    icon: '🛡️',
    title: 'Crisis Shield',
    desc: 'Auto-detects distress signals and instantly surfaces emergency resources.',
    color: '#86EFAC',
    gradient: 'linear-gradient(135deg, rgba(134,239,172,0.2), rgba(45,212,191,0.1))',
    badge: 'Safety First',
  },
];

const STATS = [
  { n: '24/7', label: 'AI Support' },
  { n: '50+', label: 'Exercises' },
  { n: '100%', label: 'Private' },
  { n: '∞', label: 'Streaks' },
];

const TESTIMONIALS = [
  {
    text: 'ManaShakthi helped me realize I wasn\'t alone. The AI therapist remembered everything from my last session.',
    name: 'Priya S.',
    role: 'Engineering Student, Chennai',
    emoji: '🌸',
  },
  {
    text: 'The streak constellation feature made me actually look forward to checking in every day. It\'s addictive in a healthy way!',
    name: 'Arjun K.',
    role: 'Medical Student, Bangalore',
    emoji: '⭐',
  },
  {
    text: 'My Soul Score™ going from 42 to 87 in one month was the motivation I didn\'t know I needed.',
    name: 'Neha R.',
    role: 'Design Student, Mumbai',
    emoji: '💜',
  },
];

function ParticleCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    const particles: Array<{
      x: number; y: number; vx: number; vy: number;
      size: number; opacity: number; color: string;
    }> = [];

    const colors = ['168,85,247', '124,58,237', '45,212,191', '249,115,22', '251,113,133'];

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    for (let i = 0; i < 80; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.4,
        vy: (Math.random() - 0.5) * 0.4,
        size: Math.random() * 2.5 + 0.5,
        opacity: Math.random() * 0.5 + 0.1,
        color: colors[Math.floor(Math.random() * colors.length)],
      });
    }

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach((p, i) => {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.color},${p.opacity})`;
        ctx.fill();

        particles.slice(i + 1).forEach(q => {
          const dx = p.x - q.x, dy = p.y - q.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 120) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = `rgba(${p.color},${0.08 * (1 - dist / 120)})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        });
      });
      animId = requestAnimationFrame(animate);
    };
    animate();
    return () => { cancelAnimationFrame(animId); window.removeEventListener('resize', resize); };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 0 }}
    />
  );
}

export default function HomePage() {
  const [selectedMood, setSelectedMood] = useState<number | null>(null);
  const [currentTestimonial, setCurrentTestimonial] = useState(0);
  const [mousePos, setMousePos] = useState({ x: 50, y: 50 });

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTestimonial(p => (p + 1) % TESTIMONIALS.length);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      setMousePos({ x: (e.clientX / window.innerWidth) * 100, y: (e.clientY / window.innerHeight) * 100 });
    };
    window.addEventListener('mousemove', onMove);
    return () => window.removeEventListener('mousemove', onMove);
  }, []);

  return (
    <div className="page-wrapper" style={{ background: 'var(--bg-primary)' }}>

      {/* ─── Hero ─── */}
      <section style={{ position: 'relative', minHeight: '100vh', display: 'flex', alignItems: 'center', overflow: 'hidden' }}>
        <ParticleCanvas />

        {/* Dynamic gradient orbs following mouse */}
        <div className="orb orb-purple" style={{
          width: 600, height: 600,
          top: `${mousePos.y - 30}%`,
          left: `${mousePos.x - 30}%`,
          transition: 'top 2s ease, left 2s ease',
          opacity: 0.6,
        }} />
        <div className="orb orb-coral" style={{
          width: 400, height: 400,
          bottom: '10%', right: '5%',
        }} />

        <div className="container" style={{ position: 'relative', zIndex: 1, padding: '120px 24px 80px' }}>
          <div style={{ maxWidth: 760 }}>
            <div className="badge badge-purple animate-fade-in-up" style={{ marginBottom: 24 }}>
              <span>✨</span> AI-Powered Student Wellness
            </div>

            <h1 style={{ fontSize: 'clamp(48px, 7vw, 88px)', marginBottom: 24, lineHeight: 1.05 }}
                className="animate-fade-in-up">
              Your Mind Deserves<br />
              <span className="gradient-text">Shakthi</span> Today
            </h1>

            <p style={{
              fontSize: 'clamp(16px, 2vw, 20px)',
              color: 'var(--text-secondary)',
              maxWidth: 560,
              marginBottom: 40,
              lineHeight: 1.8,
              animationDelay: '0.15s',
            }} className="animate-fade-in-up">
              An emotionally intelligent companion for students — track your mood daily, build healing streaks,
              talk to an AI therapist, and connect with real humans when you need it most.
            </p>

            <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', animationDelay: '0.3s' }} className="animate-fade-in-up">
              <Link href="/checkin" className="btn btn-primary btn-lg">
                Start Your Journey 🌸
              </Link>
              <Link href="/chat" className="btn btn-secondary btn-lg">
                Talk to AI Therapist
              </Link>
            </div>

            {/* Quick mood check */}
            <div style={{
              marginTop: 64,
              padding: '24px 28px',
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: 20,
              backdropFilter: 'blur(20px)',
              display: 'inline-block',
              animationDelay: '0.45s',
            }} className="animate-fade-in-up">
              <p style={{ fontSize: 13, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: 16 }}>
                How are you feeling right now?
              </p>
              <div style={{ display: 'flex', gap: 12 }}>
                {MOODS.map((m, i) => (
                  <button
                    key={i}
                    onClick={() => setSelectedMood(i)}
                    title={m.label}
                    style={{
                      width: 52, height: 52, fontSize: 26,
                      background: selectedMood === i ? `${m.color}25` : 'rgba(255,255,255,0.05)',
                      border: selectedMood === i ? `2px solid ${m.color}` : '2px solid transparent',
                      borderRadius: '50%',
                      cursor: 'pointer',
                      transition: 'all 0.3s',
                      transform: selectedMood === i ? 'scale(1.2)' : 'scale(1)',
                    }}
                  >
                    {m.emoji}
                  </button>
                ))}
              </div>
              {selectedMood !== null && (
                <div style={{ marginTop: 16, display: 'flex', alignItems: 'center', gap: 12 }}>
                  <span style={{ color: MOODS[selectedMood].color, fontWeight: 600, fontSize: 15 }}>
                    Feeling {MOODS[selectedMood].label}
                  </span>
                  <Link href="/checkin" className="btn btn-primary btn-sm">
                    Log it →
                  </Link>
                </div>
              )}
            </div>
          </div>

          {/* Floating stats */}
          <div style={{
            position: 'absolute',
            right: 0,
            top: '50%',
            transform: 'translateY(-50%)',
            display: 'flex',
            flexDirection: 'column',
            gap: 16,
          }}>
            {STATS.map((s, i) => (
              <div key={i} style={{
                padding: '20px 24px',
                background: 'rgba(255,255,255,0.04)',
                border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: 16,
                backdropFilter: 'blur(20px)',
                textAlign: 'center',
                animation: `fadeInUp 0.7s ${i * 0.1 + 0.4}s ease both`,
              }}>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: 32, color: 'var(--purple-bright)' }}>
                  {s.n}
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  {s.label}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Scroll indicator */}
        <div style={{
          position: 'absolute', bottom: 40, left: '50%', transform: 'translateX(-50%)',
          display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8,
          color: 'var(--text-muted)', fontSize: 12, animation: 'float 2s ease-in-out infinite',
        }}>
          <span>Scroll to explore</span>
          <div style={{
            width: 1, height: 40,
            background: 'linear-gradient(to bottom, rgba(168,85,247,0.6), transparent)',
          }} />
        </div>
      </section>

      {/* ─── Features ─── */}
      <section className="section" style={{ background: 'var(--bg-secondary)', position: 'relative', overflow: 'hidden' }}>
        <div className="orb orb-violet" style={{ width: 500, height: 500, top: -100, right: -100, opacity: 0.4 }} />
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: 64 }}>
            <div className="badge badge-purple" style={{ marginBottom: 16 }}>Features</div>
            <h2 style={{ fontSize: 'clamp(32px, 4vw, 56px)', marginBottom: 16 }}>
              Tools That <span className="gradient-text">Actually Help</span>
            </h2>
            <p style={{ color: 'var(--text-secondary)', maxWidth: 480, margin: '0 auto', fontSize: 17 }}>
              Not just another wellness app. Built with the science of mental health and the art of human connection.
            </p>
          </div>

          <div className="grid-3" style={{ position: 'relative', zIndex: 1 }}>
            {FEATURES.map((f, i) => (
              <div key={i} className="glass-card" style={{ padding: '32px 28px', background: f.gradient }}>
                <div style={{
                  fontSize: 40, marginBottom: 20,
                  width: 72, height: 72, display: 'flex', alignItems: 'center', justifyContent: 'center',
                  background: `rgba(255,255,255,0.06)`,
                  borderRadius: 20,
                  border: `1px solid ${f.color}30`,
                }}>
                  {f.icon}
                </div>
                <div className="badge" style={{
                  marginBottom: 12,
                  background: `${f.color}20`,
                  border: `1px solid ${f.color}40`,
                  color: f.color,
                }}>
                  {f.badge}
                </div>
                <h3 style={{ fontSize: 22, marginBottom: 12, fontFamily: 'var(--font-body)', fontWeight: 700 }}>
                  {f.title}
                </h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: 15, lineHeight: 1.7 }}>
                  {f.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── How It Works ─── */}
      <section className="section" style={{ position: 'relative', overflow: 'hidden' }}>
        <div className="orb orb-teal" style={{ width: 400, height: 400, bottom: 0, left: -100, opacity: 0.3 }} />
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: 64 }}>
            <h2 style={{ fontSize: 'clamp(32px, 4vw, 56px)', marginBottom: 16 }}>
              Your <span className="gradient-text-ocean">Healing Journey</span>
            </h2>
            <p style={{ color: 'var(--text-secondary)', maxWidth: 480, margin: '0 auto' }}>
              Four simple steps to a healthier mind, every single day.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 0, position: 'relative', zIndex: 1 }}>
            {[
              { step: '01', icon: '😊', title: 'Check In', desc: 'Log your mood, sleep & energy with our beautiful daily check-in ritual.' },
              { step: '02', icon: '🤖', title: 'Talk It Out', desc: 'Chat with your AI therapist who remembers your journey and truly listens.' },
              { step: '03', icon: '⭐', title: 'Build Streaks', desc: 'Watch your star constellation grow as you maintain your daily practice.' },
              { step: '04', icon: '💪', title: 'Thrive', desc: 'Track your Soul Score™ rise and connect with live therapists when needed.' },
            ].map((step, i) => (
              <div key={i} style={{ position: 'relative', padding: '0 16px', textAlign: 'center' }}>
                {i < 3 && (
                  <div style={{
                    position: 'absolute', top: 36, right: -20, width: 40, height: 1,
                    background: 'linear-gradient(90deg, rgba(168,85,247,0.6), rgba(168,85,247,0.1))',
                    zIndex: 2,
                  }} />
                )}
                <div style={{
                  width: 72, height: 72, borderRadius: '50%', fontSize: 28,
                  background: 'var(--gradient-purple)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  margin: '0 auto 20px',
                  boxShadow: 'var(--shadow-purple)',
                }}>
                  {step.icon}
                </div>
                <div style={{ color: 'var(--text-muted)', fontSize: 12, fontWeight: 700, letterSpacing: '2px', marginBottom: 8 }}>
                  STEP {step.step}
                </div>
                <h4 style={{ fontSize: 18, marginBottom: 12, color: 'var(--text-primary)' }}>{step.title}</h4>
                <p style={{ color: 'var(--text-secondary)', fontSize: 14, lineHeight: 1.7 }}>{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Testimonials ─── */}
      <section className="section" style={{ background: 'var(--bg-secondary)' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: 48 }}>
            <h2 style={{ fontSize: 'clamp(32px, 4vw, 56px)', marginBottom: 16 }}>
              <span className="gradient-text-sunset">Real Stories,</span> Real Change
            </h2>
          </div>

          <div style={{ maxWidth: 640, margin: '0 auto' }}>
            <div className="glass-card" style={{ padding: 48, textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
              <div style={{ fontSize: 64, marginBottom: 24 }}>
                {TESTIMONIALS[currentTestimonial].emoji}
              </div>
              <p style={{ fontSize: 18, color: 'var(--text-primary)', lineHeight: 1.8, marginBottom: 24, fontStyle: 'italic' }}>
                &ldquo;{TESTIMONIALS[currentTestimonial].text}&rdquo;
              </p>
              <p style={{ color: 'var(--purple-bright)', fontWeight: 600 }}>{TESTIMONIALS[currentTestimonial].name}</p>
              <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>{TESTIMONIALS[currentTestimonial].role}</p>

              <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 32 }}>
                {TESTIMONIALS.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setCurrentTestimonial(i)}
                    style={{
                      width: i === currentTestimonial ? 24 : 8,
                      height: 8,
                      borderRadius: 4,
                      background: i === currentTestimonial ? 'var(--purple-bright)' : 'rgba(168,85,247,0.3)',
                      border: 'none', cursor: 'pointer',
                      transition: 'all 0.3s',
                    }}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── CTA ─── */}
      <section className="section" style={{ position: 'relative', overflow: 'hidden' }}>
        <div className="orb orb-purple" style={{ width: 600, height: 600, top: -100, left: '50%', transform: 'translateX(-50%)', opacity: 0.3 }} />
        <div className="container" style={{ textAlign: 'center', position: 'relative', zIndex: 1 }}>
          <h2 style={{ fontSize: 'clamp(36px, 5vw, 68px)', marginBottom: 24, lineHeight: 1.1 }}>
            Your Mental Health<br />
            <em style={{ color: 'var(--purple-light)' }}>Matters Today</em>
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: 18, maxWidth: 420, margin: '0 auto 40px', lineHeight: 1.8 }}>
            Join thousands of students taking the first step toward a healthier mindset.
          </p>
          <div style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link href="/checkin" className="btn btn-primary btn-lg">
              Begin Today — It&apos;s Free 🌸
            </Link>
            <Link href="/therapists" className="btn btn-secondary btn-lg">
              Find a Therapist
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer style={{
        borderTop: '1px solid rgba(255,255,255,0.06)',
        padding: '40px 24px',
        textAlign: 'center',
        color: 'var(--text-muted)',
        fontSize: 14,
      }}>
        <div style={{ fontFamily: 'var(--font-display)', fontSize: 24, marginBottom: 8 }}>
          🌸 ManaShakthi
        </div>
        <p>Made with 💜 for students. You are not alone.</p>
        <p style={{ marginTop: 8, fontSize: 12 }}>
          If you&apos;re in crisis, call iCall: <a href="tel:9152987821" style={{ color: 'var(--purple-bright)' }}>91-529-87821</a> | AASRA: <a href="tel:9820466627" style={{ color: 'var(--purple-bright)' }}>98-204-66627</a>
        </p>
      </footer>
    </div>
  );
}
