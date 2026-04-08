// Local storage utility for ManaShakthi
export interface MoodEntry {
  date: string; // ISO date string YYYY-MM-DD
  mood: number; // 1-5
  sleep: number; // 1-5
  energy: number; // 1-5
  gratitude: string;
  notes: string;
  timestamp: number;
}

export interface UserProfile {
  name: string;
  streak: number;
  lastCheckin: string | null; // ISO date
  totalCheckins: number;
  soulScore: number;
  createdAt: string;
}

const KEYS = {
  MOOD_ENTRIES: 'ms_mood_entries',
  USER_PROFILE: 'ms_user_profile',
  CHAT_HISTORY: 'ms_chat_history',
};

const DEFAULT_PROFILE: UserProfile = {
  name: 'Friend',
  streak: 0,
  lastCheckin: null,
  totalCheckins: 0,
  soulScore: 50,
  createdAt: new Date().toISOString(),
};

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

// ─── User Profile ───
export function getProfile(): UserProfile {
  if (typeof window === 'undefined') return DEFAULT_PROFILE;
  try {
    const raw = localStorage.getItem(KEYS.USER_PROFILE);
    return raw ? JSON.parse(raw) : DEFAULT_PROFILE;
  } catch {
    return DEFAULT_PROFILE;
  }
}

export function saveProfile(profile: UserProfile): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(KEYS.USER_PROFILE, JSON.stringify(profile));
}

// ─── Mood Entries ───
export function getMoodEntries(): MoodEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(KEYS.MOOD_ENTRIES);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveMoodEntry(entry: MoodEntry): void {
  if (typeof window === 'undefined') return;
  const entries = getMoodEntries();
  const idx = entries.findIndex(e => e.date === entry.date);
  if (idx >= 0) {
    entries[idx] = entry; // Update today's entry
  } else {
    entries.push(entry);
  }
  localStorage.setItem(KEYS.MOOD_ENTRIES, JSON.stringify(entries));
}

export function getTodayEntry(): MoodEntry | null {
  const entries = getMoodEntries();
  return entries.find(e => e.date === today()) || null;
}

// ─── Streak Logic ───
export function updateStreak(profile: UserProfile): UserProfile {
  const todayStr = today();
  if (profile.lastCheckin === todayStr) return profile; // Already checked in today

  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = yesterday.toISOString().slice(0, 10);

  let newStreak = profile.streak;
  if (profile.lastCheckin === yesterdayStr) {
    newStreak += 1; // Consecutive day
  } else {
    newStreak = 1; // Reset streak
  }

  return {
    ...profile,
    streak: newStreak,
    lastCheckin: todayStr,
    totalCheckins: profile.totalCheckins + 1,
  };
}

// ─── Soul Score™ ───
export function calculateSoulScore(entries: MoodEntry[], profile: UserProfile): number {
  if (entries.length === 0) return 50;

  const recent = entries.slice(-7); // Last 7 days
  const avgMood = recent.reduce((s, e) => s + e.mood, 0) / recent.length;
  const avgSleep = recent.reduce((s, e) => s + e.sleep, 0) / recent.length;
  const avgEnergy = recent.reduce((s, e) => s + e.energy, 0) / recent.length;

  const moodScore = ((avgMood - 1) / 4) * 40;       // 0-40
  const sleepScore = ((avgSleep - 1) / 4) * 25;     // 0-25
  const energyScore = ((avgEnergy - 1) / 4) * 20;   // 0-20
  const streakScore = Math.min(profile.streak * 1.5, 15); // 0-15

  return Math.round(moodScore + sleepScore + energyScore + streakScore);
}

// ─── Chat History ───
export function getChatHistory(): Array<{ role: string; content: string }> {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(KEYS.CHAT_HISTORY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveChatHistory(history: Array<{ role: string; content: string }>): void {
  if (typeof window === 'undefined') return;
  // Keep last 40 messages
  const trimmed = history.slice(-40);
  localStorage.setItem(KEYS.CHAT_HISTORY, JSON.stringify(trimmed));
}

export function clearChatHistory(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(KEYS.CHAT_HISTORY);
}
