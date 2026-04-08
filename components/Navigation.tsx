'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const navItems = [
  { href: '/', label: 'Home' },
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/checkin', label: 'Check-in' },
  { href: '/chat', label: 'AI Therapist' },
  { href: '/therapists', label: 'Live Therapist' },
  { href: '/history', label: 'History' },
];

export default function Navigation() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <nav className="nav" style={{ boxShadow: scrolled ? '0 8px 32px rgba(0,0,0,0.4)' : 'none' }}>
      <Link href="/" className="nav-logo">
        <span style={{ fontSize: 28 }}>🌸</span>
        Mana<span>Shakthi</span>
      </Link>

      <ul className="nav-links">
        {navItems.map(item => (
          <li key={item.href}>
            <Link
              href={item.href}
              className={pathname === item.href ? 'active' : ''}
            >
              {item.label}
            </Link>
          </li>
        ))}
      </ul>

      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <Link href="/checkin" className="btn btn-primary btn-sm">
          Daily Check-in ✨
        </Link>
        <button
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 4,
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            padding: 8,
          }}
          onClick={() => setMenuOpen(!menuOpen)}
          className="mobile-menu-btn"
          aria-label="Menu"
        >
          {[0,1,2].map(i => (
            <span key={i} style={{
              display: 'block', width: 22, height: 2,
              background: 'var(--text-secondary)', borderRadius: 2,
              transition: 'all 0.3s',
            }} />
          ))}
        </button>
      </div>

      {menuOpen && (
        <div style={{
          position: 'fixed', top: 72, left: 0, right: 0,
          background: 'rgba(5,5,8,0.97)', backdropFilter: 'blur(20px)',
          padding: '20px 24px', borderBottom: '1px solid rgba(255,255,255,0.08)',
          zIndex: 99,
        }}>
          {navItems.map(item => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMenuOpen(false)}
              style={{
                display: 'block', padding: '14px 0',
                color: pathname === item.href ? 'var(--purple-bright)' : 'var(--text-secondary)',
                textDecoration: 'none', fontSize: 16, fontWeight: 500,
                borderBottom: '1px solid rgba(255,255,255,0.05)',
              }}
            >
              {item.label}
            </Link>
          ))}
        </div>
      )}
    </nav>
  );
}
