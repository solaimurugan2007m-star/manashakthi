'use client';
import { useState } from 'react';

const THERAPISTS = [
  {
    name: 'Dr. Priya Menon',
    title: 'Clinical Psychologist',
    specializations: ['Anxiety', 'Depression', 'Academic Stress', 'CBT'],
    experience: '12 years',
    languages: ['English', 'Tamil', 'Malayalam'],
    rating: 4.9,
    reviews: 214,
    avatar: '👩‍⚕️',
    color: '#A855F7',
    available: true,
    bio: 'Specializing in student mental health, Dr. Menon uses evidence-based CBT to help students navigate academic pressure, anxiety, and life transitions. Former NIMHANS researcher.',
    slots: ['Today 4:00 PM', 'Today 6:00 PM', 'Tomorrow 10:00 AM', 'Tomorrow 2:00 PM'],
    price: '₹800/session',
    online: true,
  },
  {
    name: 'Dr. Arjun Sharma',
    title: 'Counseling Psychologist',
    specializations: ['Student Wellness', 'Family Issues', 'Self-esteem', 'Mindfulness'],
    experience: '8 years',
    languages: ['English', 'Hindi', 'Punjabi'],
    rating: 4.8,
    reviews: 178,
    avatar: '👨‍⚕️',
    color: '#38BDF8',
    available: true,
    bio: 'Dr. Sharma has helped over 500 students overcome imposter syndrome, family pressure, and performance anxiety. His warm, conversational approach puts clients at ease immediately.',
    slots: ['Today 5:00 PM', 'Tomorrow 11:00 AM', 'Tomorrow 3:00 PM', 'Fri 9:00 AM'],
    price: '₹700/session',
    online: true,
  },
  {
    name: 'Ms. Deepa Krishnan',
    title: 'Mental Health Counselor',
    specializations: ['Grief', 'Relationships', 'Identity', 'LGBTQ+ Affirmative'],
    experience: '5 years',
    languages: ['English', 'Tamil', 'Kannada'],
    rating: 5.0,
    reviews: 96,
    avatar: '🧑‍⚕️',
    color: '#FB7185',
    available: false,
    bio: 'Deepa creates safe, affirming spaces for students exploring identity and relationships. LGBTQ+ affirmative, trauma-informed counselor committed to making mental health accessible.',
    slots: ['Fri 2:00 PM', 'Sat 10:00 AM', 'Sat 12:00 PM', 'Sun 4:00 PM'],
    price: '₹600/session',
    online: true,
  },
  {
    name: 'Dr. Rajan Pillai',
    title: 'Psychiatrist',
    specializations: ['ADHD', 'OCD', 'Bipolar', 'Medication'],
    experience: '18 years',
    languages: ['English', 'Malayalam', 'Tamil'],
    rating: 4.7,
    reviews: 342,
    avatar: '👴',
    color: '#2DD4BF',
    available: true,
    bio: 'Dr. Pillai provides comprehensive psychiatric evaluations and medication management. Known for his patient-centered approach and clear communication with young adults.',
    slots: ['Tomorrow 9:00 AM', 'Tomorrow 11:00 AM', 'Thu 3:00 PM', 'Fri 10:00 AM'],
    price: '₹1200/session',
    online: false,
  },
  {
    name: 'Ms. Kavya Nair',
    title: 'Art Therapy Specialist',
    specializations: ['Creative Therapy', 'Trauma', 'Expression', 'Teens'],
    experience: '6 years',
    languages: ['English', 'Malayalam', 'Tamil'],
    rating: 4.9,
    reviews: 123,
    avatar: '🎨',
    color: '#FBBF24',
    available: true,
    bio: 'Kavya uses art, music, and creative expression as therapeutic tools. Especially effective for students who find it hard to "just talk" — her sessions feel more like creating than therapy.',
    slots: ['Today 6:30 PM', 'Thu 4:00 PM', 'Fri 11:00 AM', 'Sat 2:00 PM'],
    price: '₹750/session',
    online: true,
  },
  {
    name: 'Dr. Ananya Das',
    title: 'Positive Psychology Coach',
    specializations: ['Resilience', 'Motivation', 'Goal Setting', 'Burnout'],
    experience: '9 years',
    languages: ['English', 'Bengali', 'Hindi'],
    rating: 4.8,
    reviews: 201,
    avatar: '🌻',
    color: '#86EFAC',
    available: true,
    bio: 'Dr. Das blends positive psychology with practical coaching to help students build resilience, rediscover purpose, and prevent burnout before it derails their academic journey.',
    slots: ['Today 7:00 PM', 'Tomorrow 12:00 PM', 'Thu 6:00 PM', 'Sat 9:00 AM'],
    price: '₹850/session',
    online: true,
  },
];

const SPECIALIZATIONS = ['All', 'Anxiety', 'Depression', 'Academic Stress', 'Relationships', 'ADHD', 'Grief', 'CBT', 'Mindfulness'];

interface BookingForm {
  name: string;
  email: string;
  phone: string;
  concern: string;
  slot: string;
}

function StarRating({ rating }: { rating: number }) {
  return (
    <div style={{ display: 'flex', gap: 2, alignItems: 'center' }}>
      {[1,2,3,4,5].map(i => (
        <span key={i} style={{
          fontSize: 13,
          color: i <= Math.floor(rating) ? '#FBBF24' : 'rgba(255,255,255,0.2)',
        }}>★</span>
      ))}
      <span style={{ fontSize: 13, color: 'var(--gold)', marginLeft: 4, fontWeight: 600 }}>{rating}</span>
    </div>
  );
}

export default function TherapistsPage() {
  const [filter, setFilter] = useState('All');
  const [selectedTherapist, setSelectedTherapist] = useState<(typeof THERAPISTS)[0] | null>(null);
  const [bookingStep, setBookingStep] = useState<'profile' | 'book' | 'confirm'>('profile');
  const [form, setForm] = useState<BookingForm>({ name: '', email: '', phone: '', concern: '', slot: '' });
  const [bookingDone, setBookingDone] = useState(false);
  const [showEmergency, setShowEmergency] = useState(false);

  const filtered = filter === 'All' ? THERAPISTS : THERAPISTS.filter(t =>
    t.specializations.some(s => s.toLowerCase().includes(filter.toLowerCase()))
  );

  function handleBook() {
    if (!form.name || !form.email || !form.slot) return;
    setBookingDone(true);
    setBookingStep('confirm');
  }

  return (
    <div className="page-wrapper" style={{ position: 'relative', overflow: 'hidden' }}>
      <div className="orb orb-teal" style={{ width: 400, height: 400, top: 100, right: -100, opacity: 0.2 }} />

      <div className="container" style={{ paddingTop: 40, paddingBottom: 80 }}>

        {/* Header */}
        <div style={{ marginBottom: 48 }}>
          <div className="badge badge-teal" style={{ marginBottom: 16 }}>Live Therapist Portal</div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 16 }}>
            <div>
              <h1 style={{ fontSize: 'clamp(32px, 4vw, 52px)', marginBottom: 12 }}>
                Real Humans, <span className="gradient-text-ocean">Real Care</span>
              </h1>
              <p style={{ color: 'var(--text-secondary)', maxWidth: 480, lineHeight: 1.7 }}>
                Every therapist is verified, experienced, and trained to support students. All sessions are confidential.
              </p>
            </div>
            <button
              onClick={() => setShowEmergency(true)}
              className="btn btn-danger"
            >
              🆘 I Need Help Now
            </button>
          </div>
        </div>

        {/* Emergency Overlay */}
        {showEmergency && (
          <div style={{
            position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.9)', backdropFilter: 'blur(20px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: 24,
          }}>
            <div style={{ maxWidth: 440, width: '100%' }}>
              <h2 style={{ fontSize: 32, marginBottom: 8, textAlign: 'center' }}>💙 We&apos;re Here</h2>
              <p style={{ color: 'var(--text-secondary)', textAlign: 'center', marginBottom: 32 }}>
                If you&apos;re in immediate danger, please call emergency services (112). For mental health crisis support:
              </p>
              <div style={{ display: 'grid', gap: 12 }}>
                {[
                  { name: 'iCall (Free)', number: '9152987821', hours: 'Mon-Sat 8am-10pm' },
                  { name: 'AASRA (24/7)', number: '9820466627', hours: '24 hours, 7 days' },
                  { name: 'Vandrevala Foundation', number: '1860-2662-345', hours: '24/7 helpline' },
                  { name: 'NIMHANS', number: '080-46110007', hours: 'Mon-Sat 9am-5pm' },
                ].map((h, i) => (
                  <a key={i} href={`tel:${h.number}`} style={{
                    display: 'flex', gap: 16, alignItems: 'center',
                    padding: '14px 20px', borderRadius: 12,
                    background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)',
                    textDecoration: 'none', color: 'var(--text-primary)',
                  }}>
                    <span style={{ fontSize: 24 }}>📞</span>
                    <div>
                      <div style={{ fontWeight: 700 }}>{h.name}</div>
                      <div style={{ color: '#FCA5A5', fontWeight: 600 }}>{h.number}</div>
                      <div style={{ color: 'var(--text-muted)', fontSize: 12 }}>{h.hours}</div>
                    </div>
                  </a>
                ))}
              </div>
              <button
                onClick={() => setShowEmergency(false)}
                className="btn btn-secondary"
                style={{ width: '100%', marginTop: 24 }}
              >
                Close
              </button>
            </div>
          </div>
        )}

        {/* Filter */}
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 36 }}>
          {SPECIALIZATIONS.map(spec => (
            <button
              key={spec}
              onClick={() => setFilter(spec)}
              className="chip"
              style={{
                background: filter === spec ? 'rgba(45,212,191,0.15)' : undefined,
                borderColor: filter === spec ? 'var(--teal)' : undefined,
                color: filter === spec ? 'var(--teal)' : undefined,
              }}
            >
              {spec}
            </button>
          ))}
        </div>

        {/* Therapist Grid */}
        {!selectedTherapist && (
          <div className="grid-3">
            {filtered.map((t, i) => (
              <div key={i} className="glass-card" style={{ padding: 28, cursor: 'pointer' }} onClick={() => { setSelectedTherapist(t); setBookingStep('profile'); }}>
                <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start', marginBottom: 20 }}>
                  <div style={{
                    width: 60, height: 60, borderRadius: '50%', fontSize: 32,
                    background: `${t.color}20`, border: `2px solid ${t.color}40`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    flexShrink: 0, position: 'relative',
                  }}>
                    {t.avatar}
                    <div style={{
                      position: 'absolute', bottom: 2, right: 2,
                      width: 12, height: 12, borderRadius: '50%',
                      background: t.available ? '#22C55E' : '#F97316',
                      border: '2px solid var(--bg-primary)',
                    }} />
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 16 }}>{t.name}</div>
                    <div style={{ color: t.color, fontSize: 13, fontWeight: 600 }}>{t.title}</div>
                    <div style={{ color: 'var(--text-muted)', fontSize: 12 }}>{t.experience} exp.</div>
                  </div>
                </div>

                <StarRating rating={t.rating} />
                <div style={{ color: 'var(--text-muted)', fontSize: 12, marginBottom: 16, marginTop: 4 }}>
                  {t.reviews} reviews
                </div>

                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 16 }}>
                  {t.specializations.slice(0, 3).map((s, j) => (
                    <span key={j} style={{
                      fontSize: 11, padding: '3px 10px',
                      background: `${t.color}15`, border: `1px solid ${t.color}30`,
                      borderRadius: 20, color: t.color,
                    }}>{s}</span>
                  ))}
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontWeight: 700, color: 'var(--gold)' }}>{t.price}</div>
                    <div style={{ fontSize: 12, color: t.available ? '#86EFAC' : '#FBBF24' }}>
                      {t.available ? '● Available today' : '● Next slot available'}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 6 }}>
                    {t.online && <span title="Online sessions" style={{ fontSize: 18 }}>💻</span>}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Therapist Detail + Booking */}
        {selectedTherapist && (
          <div style={{ maxWidth: 800, margin: '0 auto' }}>
            <button
              onClick={() => { setSelectedTherapist(null); setBookingDone(false); }}
              style={{ background: 'none', border: 'none', color: 'var(--purple-bright)', cursor: 'pointer', marginBottom: 24, fontSize: 15, display: 'flex', alignItems: 'center', gap: 8 }}
            >
              ← Back to all therapists
            </button>

            {bookingDone ? (
              <div className="glass-card" style={{ padding: 48, textAlign: 'center' }}>
                <div style={{ fontSize: 72, marginBottom: 24 }}>🎉</div>
                <h2 style={{ fontSize: 36, marginBottom: 16 }}>
                  Session <span className="gradient-text">Confirmed!</span>
                </h2>
                <p style={{ color: 'var(--text-secondary)', marginBottom: 24, lineHeight: 1.8 }}>
                  Your session with <strong>{selectedTherapist.name}</strong> at <strong>{form.slot}</strong> is booked!
                  A confirmation has been sent to <strong>{form.email}</strong>.
                </p>
                <div className="alert alert-success" style={{ marginBottom: 32, textAlign: 'left' }}>
                  💡 <strong>Before your session:</strong> Try the daily check-in and note down 2-3 things you want to discuss with your therapist.
                </div>
                <div style={{ display: 'flex', gap: 16, justifyContent: 'center' }}>
                  <button onClick={() => { setSelectedTherapist(null); setBookingDone(false); setForm({ name: '', email: '', phone: '', concern: '', slot: '' }); }} className="btn btn-secondary">
                    Browse More Therapists
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid-2">
                {/* Profile */}
                <div className="glass-card" style={{ padding: 32 }}>
                  <div style={{ textAlign: 'center', marginBottom: 28 }}>
                    <div style={{
                      width: 90, height: 90, borderRadius: '50%', fontSize: 48,
                      background: `${selectedTherapist.color}20`,
                      border: `3px solid ${selectedTherapist.color}60`,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      margin: '0 auto 16px',
                    }}>
                      {selectedTherapist.avatar}
                    </div>
                    <h2 style={{ fontSize: 22, fontFamily: 'var(--font-body)', fontWeight: 700 }}>{selectedTherapist.name}</h2>
                    <div style={{ color: selectedTherapist.color, fontWeight: 600, marginBottom: 8 }}>{selectedTherapist.title}</div>
                    <StarRating rating={selectedTherapist.rating} />
                  </div>

                  <p style={{ color: 'var(--text-secondary)', fontSize: 14, lineHeight: 1.8, marginBottom: 24 }}>
                    {selectedTherapist.bio}
                  </p>

                  <div style={{ display: 'grid', gap: 12 }}>
                    <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                      <span>🎓</span>
                      <span style={{ fontSize: 14, color: 'var(--text-secondary)' }}>{selectedTherapist.experience} of experience</span>
                    </div>
                    <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                      <span>🗣️</span>
                      <span style={{ fontSize: 14, color: 'var(--text-secondary)' }}>{selectedTherapist.languages.join(', ')}</span>
                    </div>
                    <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                      <span>💰</span>
                      <span style={{ fontSize: 14, color: 'var(--gold)', fontWeight: 600 }}>{selectedTherapist.price}</span>
                    </div>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 8 }}>
                      {selectedTherapist.specializations.map((s, i) => (
                        <span key={i} style={{
                          fontSize: 12, padding: '4px 12px',
                          background: `${selectedTherapist.color}15`,
                          border: `1px solid ${selectedTherapist.color}30`,
                          borderRadius: 20, color: selectedTherapist.color,
                        }}>{s}</span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Booking Form */}
                <div className="glass-card" style={{ padding: 32 }}>
                  <h3 style={{ fontSize: 20, fontFamily: 'var(--font-body)', fontWeight: 700, marginBottom: 8 }}>
                    Book a Session
                  </h3>
                  <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginBottom: 28 }}>
                    Choose a slot and fill in your details. All info is confidential.
                  </p>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                    <div>
                      <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                        Available Slots
                      </label>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                        {selectedTherapist.slots.map((slot, i) => (
                          <button key={i} onClick={() => setForm(f => ({ ...f, slot }))} style={{
                            padding: '10px 12px', fontSize: 13, borderRadius: 10, cursor: 'pointer',
                            background: form.slot === slot ? `${selectedTherapist.color}20` : 'rgba(255,255,255,0.04)',
                            border: form.slot === slot ? `1px solid ${selectedTherapist.color}` : '1px solid rgba(255,255,255,0.08)',
                            color: form.slot === slot ? selectedTherapist.color : 'var(--text-secondary)',
                            transition: 'all 0.2s',
                          }}>
                            {slot}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Your Name *</label>
                      <input className="input" placeholder="Full name" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
                    </div>

                    <div>
                      <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Email *</label>
                      <input className="input" type="email" placeholder="your@email.com" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
                    </div>

                    <div>
                      <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Phone (optional)</label>
                      <input className="input" placeholder="+91 XXXXX XXXXX" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} />
                    </div>

                    <div>
                      <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.5px' }}>What would you like to discuss?</label>
                      <textarea className="input" style={{ height: 80 }} placeholder="Brief description (confidential)" value={form.concern} onChange={e => setForm(f => ({ ...f, concern: e.target.value }))} />
                    </div>

                    <button
                      onClick={handleBook}
                      disabled={!form.name || !form.email || !form.slot}
                      className="btn btn-primary"
                      style={{ width: '100%', opacity: (!form.name || !form.email || !form.slot) ? 0.5 : 1 }}
                    >
                      Confirm Booking 🌸
                    </button>
                    <p style={{ fontSize: 11, color: 'var(--text-muted)', textAlign: 'center' }}>
                      By booking, you agree that this is a demo platform. In production, sessions are fully secure.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
