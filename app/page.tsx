'use client';
import { useEffect, useMemo, useState } from 'react';
import { ArrowDownToLine, Bell, CalendarDays, Check, ChevronDown, CircleHelp, Clock3, Palette, Pause, Play, Plus, RotateCcw, ShieldCheck, Sparkles, Tag, Trash2, Upload, Volume2, Wand2, X } from 'lucide-react';
type Task = { id: string; title: string; due: string; hours: number; weight: number; done: boolean; source?: string; theme?: string; studyNotes?: string; quizCount?: number; verifiedAt?: string; recurring?: 'daily' | 'weekly'; doneAt?: string; isStep?: boolean };
type ShopItem = { id: string; name: string; kind: 'Nametag' | 'Background' | 'Frame' | 'Skin' | 'SoundPack'; cost: number; color?: string; theme?: string; style?: string; desc?: string };

/* ---------- Reward catalog ---------- */
const NAMETAGS: ShopItem[] = [
  { id: 'tag-novice', name: 'Novice', kind: 'Nametag', cost: 0, color: '#5ca37f', desc: 'A fresh start for every quester.' },
  { id: 'tag-night-owl', name: 'Night Owl', kind: 'Nametag', cost: 120, color: '#7c6cf0', desc: 'Does the best work after midnight.' },
  { id: 'tag-deadline-slayer', name: 'Deadline Slayer', kind: 'Nametag', cost: 220, color: '#e0693f', desc: 'Never lets a due date win.' },
  { id: 'tag-focus-architect', name: 'Focus Architect', kind: 'Nametag', cost: 330, color: '#3f8fd4', desc: 'Designs plans that actually hold.' },
  { id: 'tag-trailblazer', name: 'Trailblazer', kind: 'Nametag', cost: 460, color: '#caa12e', desc: 'Always a step ahead of the curve.' },
  { id: 'tag-legend', name: 'Quest Legend', kind: 'Nametag', cost: 620, color: '#b34bbf', desc: 'Top of the leaderboard.' },
];
const BACKGROUNDS: ShopItem[] = [
  { id: 'bg-warm-paper', name: 'Warm Paper', kind: 'Background', cost: 0, theme: 'warm-paper', desc: 'The calm default.' },
  { id: 'bg-midnight-focus', name: 'Midnight Focus', kind: 'Background', cost: 0, theme: 'midnight-focus', desc: 'Deep navy for late nights.' },
  { id: 'bg-forest-desk', name: 'Forest Desk', kind: 'Background', cost: 0, theme: 'forest-desk', desc: 'Fresh, grounded green.' },
  { id: 'bg-sunset-gradient', name: 'Sunset Gradient', kind: 'Background', cost: 0, theme: 'sunset-gradient', desc: 'Warm dusk tones.' },
  { id: 'bg-ocean-calm', name: 'Ocean Calm', kind: 'Background', cost: 0, theme: 'ocean-calm', desc: 'Cool, steady blue.' },
  { id: 'bg-lavender-dream', name: 'Lavender Dream', kind: 'Background', cost: 0, theme: 'lavender-dream', desc: 'Soft violet calm.' },
  { id: 'bg-rose-quartz', name: 'Rose Quartz', kind: 'Background', cost: 0, theme: 'rose-quartz', desc: 'Warm rosy glow.' },
  { id: 'bg-citrus-pop', name: 'Citrus Pop', kind: 'Background', cost: 0, theme: 'citrus-pop', desc: 'Sunny dots and energy.' },
  { id: 'bg-graphite', name: 'Graphite', kind: 'Background', cost: 0, theme: 'graphite', desc: 'Neutral dark focus.' },
  { id: 'bg-mint-fresh', name: 'Mint Fresh', kind: 'Background', cost: 0, theme: 'mint-fresh', desc: 'Cool breezy mint.' },
  { id: 'bg-aurora', name: 'Aurora', kind: 'Background', cost: 0, theme: 'aurora', desc: 'Animated northern lights.' },
  { id: 'bg-starfield', name: 'Starfield', kind: 'Background', cost: 0, theme: 'starfield', desc: 'A sky full of stars.' },
];
const FRAMES: ShopItem[] = [
  { id: 'frame-mint', name: 'Mint aura', kind: 'Frame', cost: 80, style: 'mint', desc: 'A soft green glow.' },
  { id: 'tag-starlight', name: 'Starlight', kind: 'Frame', cost: 140, style: 'star', desc: 'Twinkle on your avatar.' },
  { id: 'frame-sunset', name: 'Sunset pulse', kind: 'Frame', cost: 220, style: 'sunset', desc: 'Warm horizon colors.' },
  { id: 'tag-gold', name: 'Gold standard', kind: 'Frame', cost: 320, style: 'gold', desc: 'A touch of gold.' },
];
const SKINS: ShopItem[] = [
  { id: 'style-classic', name: 'Classic', kind: 'Skin', style: 'classic', cost: 0, desc: 'The original clean look.' },
  { id: 'style-playful', name: 'Playful', kind: 'Skin', style: 'playful', cost: 0, desc: 'Stickers, blobs, and bounce.' },
  { id: 'style-modern', name: 'Modern', kind: 'Skin', style: 'modern', cost: 150, desc: 'Frosted glass and gradients.' },
  { id: 'style-pop', name: 'Pop', kind: 'Skin', style: 'pop', cost: 250, desc: 'Comic inks and hard shadows.' },
];
const SOUND_PACKS: ShopItem[] = [
  { id: 'pack-chime', name: 'Classic chime', kind: 'SoundPack', style: 'classic', cost: 0, desc: 'The original single chime.' },
  { id: 'pack-arcade', name: 'Arcade blips', kind: 'SoundPack', style: 'arcade', cost: 120, desc: 'A quick retro arpeggio.' },
  { id: 'pack-lofi', name: 'Lo-fi triad', kind: 'SoundPack', style: 'lofi', cost: 180, desc: 'Warm, mellow study tones.' },
];
const THEME_PREVIEW: Record<string, string> = {
  'warm-paper': 'linear-gradient(135deg,#fbfcfa,#eef3ee)',
  'midnight-focus': 'linear-gradient(135deg,#0c1120,#2a3a66)',
  'forest-desk': 'linear-gradient(135deg,#e7efe6,#bfe0c6)',
  'sunset-gradient': 'linear-gradient(135deg,#ffe3d0,#ffd9e6)',
  'ocean-calm': 'linear-gradient(135deg,#e4eef5,#bfe0ef)',
  'lavender-dream': 'linear-gradient(135deg,#f7f4fd,#e2d6fb)',
  'rose-quartz': 'linear-gradient(135deg,#fdf5f7,#f9d9e3)',
  'citrus-pop': 'linear-gradient(135deg,#fff9e8,#ffe3ad)',
  'graphite': 'linear-gradient(135deg,#17181c,#33363f)',
  'mint-fresh': 'linear-gradient(135deg,#f0fbf7,#c9f0e2)',
  'aurora': 'linear-gradient(135deg,#07131f,#123a2e 55%,#1b2f66)',
  'starfield': 'linear-gradient(135deg,#05070f,#101a3a)',
};

/* ---------- small helpers ---------- */
const levelFor = (xp: number) => Math.floor(xp / 100) + 1;
const levelName = (level: number) => level >= 10 ? 'Taskmaster' : level >= 7 ? 'Momentum maker' : level >= 4 ? 'Rising planner' : 'Novice';
const today = () => new Date().toISOString().slice(0, 10);
const daysFromNow = (n: number) => { const d = new Date(); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };
const FOCUS_SECS = 25 * 60;
const fmtClock = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
function getDeviceToken() { let token = localStorage.getItem('questline-device-token'); if (!token) { token = Array.from(crypto.getRandomValues(new Uint8Array(32))).map(x => x.toString(16).padStart(2, '0')).join(''); localStorage.setItem('questline-device-token', token); } return token; }
function decodeKey(value: string) { const pad = '='.repeat((4 - value.length % 4) % 4); const raw = atob((value + pad).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from(raw, c => c.charCodeAt(0)); }
function defaultTasks(): Task[] {
  return [
    { id: crypto.randomUUID(), title: 'Biology lab report', due: daysFromNow(4), hours: 3, weight: 3, done: false, source: 'Lab report — due soon. Include findings and discussion.' },
    { id: crypto.randomUUID(), title: 'History reading response', due: daysFromNow(9), hours: 2, weight: 2, done: false },
    { id: crypto.randomUUID(), title: 'Statistics problem set 4', due: daysFromNow(14), hours: 2.5, weight: 2, done: false },
    { id: crypto.randomUUID(), title: 'Literature essay draft', due: daysFromNow(21), hours: 5, weight: 3, done: false },
  ];
}
const dateLabel = (d: string) => new Date(`${d}T12:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
const timeLeft = (d: string) => { const hrs = Math.ceil((new Date(`${d}T23:59:59`).getTime() - Date.now()) / 3600000); if (hrs < 0) return 'Overdue'; if (hrs < 24) return `${Math.max(1, hrs)}h left`; if (hrs < 48) return 'Due tomorrow'; return `${Math.ceil(hrs / 24)} days left`; };
type ParsedItem = { title: string; due: string; hours: number; weight: number; source?: string };

/* ---------- keyless smart import: keyword effort tagging + local date extraction ---------- */
const EFFORT_RULES: Array<[RegExp, { weight: number; hours: number }]> = [
  [/\b(exam|final|midterm|thesis|dissertation|capstone)\b/i, { weight: 3, hours: 4 }],
  [/\b(essay|paper|project|report|presentation|lab|portfolio)\b/i, { weight: 3, hours: 3 }],
  [/\b(problem set|homework|worksheet|assignment|problem sets)\b/i, { weight: 2, hours: 2 }],
  [/\b(quiz|reading|readings|reply|response|discussion|reflection)\b/i, { weight: 1, hours: 1 }],
];
function smartTag(text: string) {
  for (const [re, v] of EFFORT_RULES) if (re.test(text)) return { ...v };
  return { weight: 2, hours: 2 };
}
const effortLabel = (w: number) => (w >= 3 ? 'high' : w === 2 ? 'mid' : 'low');
const MONTHS: Record<string, number> = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };

/** Keyless fallback extractor — month-name ("Oct 12") and numeric ("10/12/26") dates. */
function localExtract(text: string): ParsedItem[] {
  const iso = (mo: number, dd: number, yy: number) => `${yy}-${String(mo).padStart(2, '0')}-${String(dd).padStart(2, '0')}`;
  const todayStr = today();
  const lines: string[] = [];
  for (const para of text.split(/\n+/)) for (const sent of para.split(/[.!?]+\s+/)) { const t = sent.trim(); if (t.length > 4) lines.push(t); }
  const items: ParsedItem[] = [];
  for (const line of lines) {
    let due = '';
    const m = line.match(/\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s+(\d{1,2})(?:st|nd|rd|th)?(?:,?\s*(\d{4}))?\b/i);
    const n = line.match(/\b(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?\b/);
    if (m) {
      const mon = MONTHS[m[1].slice(0, 3).toLowerCase()];
      const day = parseInt(m[2], 10);
      let year = m[3] ? parseInt(m[3], 10) : new Date().getFullYear();
      let cand = iso(mon, day, year);
      if (!m[3] && cand < todayStr) { year += 1; cand = iso(mon, day, year); }
      due = cand;
    } else if (n) {
      const mon = parseInt(n[1], 10), day = parseInt(n[2], 10);
      if (mon >= 1 && mon <= 12 && day >= 1 && day <= 31) {
        let year = n[3] ? (n[3].length === 2 ? 2000 + parseInt(n[3], 10) : parseInt(n[3], 10)) : new Date().getFullYear();
        let cand = iso(mon, day, year);
        if (!n[3] && cand < todayStr) { year += 1; cand = iso(mon, day, year); }
        due = cand;
      }
    }
    if (!due) continue;
    let title = line.replace(m ? m[0] : n ? n[0] : '', ' ');
    title = title.replace(/^(due|deadline|submit|by)\s*[:\-–]\s*/i, '').replace(/^[\s\-–—•*]+/, '').replace(/[\s\-–—]+$/, '').replace(/\s{2,}/g, ' ').trim();
    if (title.length < 3) title = 'Assignment';
    if (title.length > 80) title = title.slice(0, 80).trim() + '…';
    const tag = smartTag(line);
    items.push({ title, due, hours: tag.hours, weight: tag.weight, source: line });
    if (items.length >= 12) break;
  }
  return items.filter((it, i, arr) => arr.findIndex(x => x.title === it.title && x.due === it.due) === i);
}

function makeNotesQuiz(theme: string, notes: string, count: number) {
  const stops = new Set('about after again also among being could does from have into itself other should their there these thing those through under until where which while with would your this that them then than they what when will were been have make made most some such only each very'.split(' '));
  const sentences = notes.split(/[.!?\n]+/).map(s => s.trim()).filter(s => s.split(/\s+/).length >= 4);
  const allWords = Array.from(new Set((notes.match(/[A-Za-z][A-Za-z-]{3,}/g) || []).map(w => w.toLowerCase()).filter(w => !stops.has(w))));
  const candidates: any[] = [];
  sentences.forEach(sentence => { const words = Array.from(new Set((sentence.match(/[A-Za-z][A-Za-z-]{3,}/g) || []).map(w => w.toLowerCase()).filter(w => !stops.has(w)))); words.forEach(answer => candidates.push({ sentence, answer })); });
  const unique = candidates.filter((item, i) => candidates.findIndex(x => x.sentence === item.sentence && x.answer === item.answer) === i).slice(0, count);
  return unique.map((item, i) => {
    const choices = [item.answer, ...allWords.filter(w => w !== item.answer)].slice(0, 4);
    for (const fallback of ['not stated', 'none of these', 'another idea']) if (choices.length < 4) choices.push(fallback);
    const shift = (i + 1) % choices.length;
    const options = choices.slice(shift).concat(choices.slice(0, shift));
    const answerIndex = options.indexOf(item.answer);
    const masked = item.sentence.replace(new RegExp(item.answer, 'i'), '_____');
    return { question: `From your notes on ${theme}, complete the key idea: “${masked.slice(0, 280)}”`, options, answerIndex, explanation: `“${item.answer}” is the term used in the notes you supplied.` };
  });
}
function allocate(task: Task) {
  const end = new Date(`${task.due}T12:00:00`); end.setDate(end.getDate() - 1);
  const start = new Date(); start.setHours(12, 0, 0, 0);
  const days = Math.max(1, Math.ceil((end.getTime() - start.getTime()) / 86400000));
  const count = Math.min(days, Math.max(1, Math.ceil(task.hours / 1.5)));
  return Array.from({ length: count }, (_, i) => { const d = new Date(start); d.setDate(d.getDate() + Math.floor((i + 1) * days / (count + 1))); return { date: d.toISOString().slice(0, 10), hours: Math.round(task.hours / count * 10) / 10 }; });
}
function computeRunLength(arr: string[]): number {
  const now = today();
  if (arr.includes(now)) { let n = 0; const d = new Date(); while (arr.includes(d.toISOString().slice(0, 10))) { n++; d.setDate(d.getDate() - 1); } return n; }
  const y = new Date(); y.setDate(y.getDate() - 1);
  const prev = y.toISOString().slice(0, 10);
  if (arr.includes(prev)) { let n = 1; const d = new Date(y); while (arr.includes(d.toISOString().slice(0, 10))) { n++; d.setDate(d.getDate() - 1); } return n; }
  return 1;
}
const baseAward = (task: Task, runLength: number) => Math.round((10 + task.weight * 5) * (runLength >= 5 ? 1.5 : 1));

export default function Home() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [modal, setModal] = useState(false);
  const [title, setTitle] = useState('');
  const [due, setDue] = useState('');
  const [hours, setHours] = useState('2');
  const [notice, setNotice] = useState('');
  const [importText, setImportText] = useState('');
  const [parsed, setParsed] = useState<ParsedItem[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [showSource, setShowSource] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'done'>('all');
  const [tab, setTab] = useState<'plan' | 'shop'>('plan');
  const [xp, setXp] = useState(0);
  const [streakDays, setStreakDays] = useState<string[]>([]);
  const [unlocked, setUnlocked] = useState<string[]>([]);
  const [equippedTag, setEquippedTag] = useState('tag-novice');
  const [equippedBg, setEquippedBg] = useState('bg-warm-paper');
  const [equippedPack, setEquippedPack] = useState('pack-chime');
  const [previewing, setPreviewing] = useState<{ id: string; prev: 'playful' | 'modern' | 'pop' | 'classic' } | null>(null);
  const [appearOpen, setAppearOpen] = useState(false);
  const [design, setDesign] = useState<'playful' | 'modern' | 'pop' | 'classic'>('playful');
  const [focusLeft, setFocusLeft] = useState(FOCUS_SECS);
  const [focusRunning, setFocusRunning] = useState(false);
  const [sound, setSound] = useState(true);
  const [celebrate, setCelebrate] = useState(false);
  const [recurring, setRecurring] = useState<'none' | 'daily' | 'weekly'>('none');
  const [pushState, setPushState] = useState<'checking' | 'ready' | 'off' | 'setup-required' | 'unsupported' | 'error'>('checking');
  const [pushBusy, setPushBusy] = useState(false);
  const [theme, setTheme] = useState('');
  const [studyNotes, setStudyNotes] = useState('');
  const [quizCount, setQuizCount] = useState(3);
  const [splitSteps, setSplitSteps] = useState(false);
  const [quizTaskId, setQuizTaskId] = useState<string | null>(null);
  const [quiz, setQuiz] = useState<any[] | null>(null);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [quizBusy, setQuizBusy] = useState(false);
  const [quizResult, setQuizResult] = useState<{ correct: number; total: number; passed: boolean } | null>(null);
  const [quizNotes, setQuizNotes] = useState('');

  useEffect(() => {
    try {
      const stored = localStorage.getItem('questline-plan-v1');
      let loadedTasks: Task[] = stored ? JSON.parse(stored) : defaultTasks();
      if (!Array.isArray(loadedTasks)) loadedTasks = [];
      loadedTasks = loadedTasks.map((t: any) => ({ done: false, weight: 2, hours: 2, ...t }));
      setTasks(loadedTasks);
      setXp(Number(localStorage.getItem('questline-xp') || 0));
      setStreakDays(JSON.parse(localStorage.getItem('questline-streak') || '[]'));
      const legacyOwned = JSON.parse(localStorage.getItem('questline-owned') || 'null');
      const unlockedRaw = localStorage.getItem('questline-unlockedItems');
      setUnlocked(unlockedRaw ? JSON.parse(unlockedRaw) : (legacyOwned ?? []));
      setEquippedTag(localStorage.getItem('questline-equippedTag') || 'tag-novice');
      setEquippedBg(localStorage.getItem('questline-equippedBg') || 'bg-warm-paper');
      setEquippedPack(localStorage.getItem('questline-pack') || 'pack-chime');
      const storedDesign = localStorage.getItem('questline-style');
      if (storedDesign === 'playful' || storedDesign === 'modern' || storedDesign === 'pop' || storedDesign === 'classic') setDesign(storedDesign);
      setSound(localStorage.getItem('questline-sound') !== 'false');
      const focusEnd = Number(localStorage.getItem('questline-focus-end') || 0);
      const focusPaused = Number(localStorage.getItem('questline-focus-left') || 0);
      if (focusEnd > Date.now()) {
        setFocusLeft(Math.max(1, Math.ceil((focusEnd - Date.now()) / 1000)));
        setFocusRunning(true);
      } else if (focusEnd > 0) {
        // the session finished while the tab was closed — completion effect awards the +25 XP
        setFocusLeft(0);
        setFocusRunning(true);
      } else if (focusPaused > 0 && focusPaused < FOCUS_SECS) {
        setFocusLeft(focusPaused);
      }
    } catch { setTasks(defaultTasks()); }
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (loaded) {
      localStorage.setItem('questline-plan-v1', JSON.stringify(tasks));
      localStorage.setItem('questline-xp', String(xp));
      localStorage.setItem('questline-streak', JSON.stringify(streakDays));
      localStorage.setItem('questline-unlockedItems', JSON.stringify(unlocked));
      localStorage.setItem('questline-equippedTag', equippedTag);
      localStorage.setItem('questline-equippedBg', equippedBg);
      localStorage.setItem('questline-style', design);
      localStorage.setItem('questline-pack', equippedPack);
      localStorage.setItem('questline-sound', String(sound));
    }
  }, [tasks, xp, streakDays, unlocked, equippedTag, equippedBg, design, equippedPack, sound, loaded]);
  useEffect(() => {
    if (!appearOpen) return;
    const onDown = (e: MouseEvent) => { const el = e.target as HTMLElement | null; if (!el?.closest?.('.appear-wrap')) setAppearOpen(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setAppearOpen(false); };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('mousedown', onDown); document.removeEventListener('keydown', onKey); };
  }, [appearOpen]);
  useEffect(() => { if (loaded) setTasks(p => p.map(t => t.recurring && t.done && t.doneAt && t.doneAt < today() ? { ...t, done: false, verifiedAt: undefined } : t)); }, [loaded]);
  useEffect(() => {
    if (loaded && 'setAppBadge' in navigator) {
      const badge = (navigator as any).setAppBadge; const clear = (navigator as any).clearAppBadge;
      const count = tasks.filter(t => !t.done).length;
      if (count) badge.call(navigator, count).catch(() => { }); else clear?.call(navigator).catch(() => { });
    }
  }, [tasks, loaded]);
  useEffect(() => {
    if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) { setPushState('unsupported'); return; }
    navigator.serviceWorker.register('/sw.js').then(async reg => {
      const cfg = await fetch('/api/push/subscribe').then(r => r.json());
      if (!cfg.configured || !cfg.publicKey) { setPushState('setup-required'); return; }
      const sub = await reg.pushManager.getSubscription();
      if (sub) (window as any).__questlinePushSub = sub.toJSON();
      setPushState(sub && Notification.permission === 'granted' ? 'ready' : 'off');
    }).catch(() => setPushState('error'));
  }, []);
  useEffect(() => {
    if (pushState !== 'ready') return;
    const subHolder = (window as any).__questlinePushSub; if (!subHolder) return;
    fetch('/api/push/subscribe', { method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${getDeviceToken()}` }, body: JSON.stringify({ subscription: subHolder, tasks: tasks.map(t => ({ id: t.id, title: t.title, dueAt: new Date(`${t.due}T23:59:59`).toISOString(), done: t.done })) }) }).catch(() => { });
  }, [tasks, pushState]);
  useEffect(() => {
    if (!focusRunning) return;
    const id = setInterval(() => {
      const end = Number(localStorage.getItem('questline-focus-end') || 0);
      if (end > Date.now()) setFocusLeft(Math.max(1, Math.ceil((end - Date.now()) / 1000)));
      else if (end > 0) setFocusLeft(0);
      else setFocusLeft(v => (v > 0 ? v - 1 : 0));
    }, 1000);
    return () => clearInterval(id);
  }, [focusRunning]);
  useEffect(() => {
    if (!loaded) return;
    if (focusRunning) {
      if (focusLeft > 0) {
        const current = Number(localStorage.getItem('questline-focus-end') || 0);
        const implied = current - Date.now();
        // anchor the absolute deadline on start/resume; regular ticks never push it later
        if (!current || focusLeft * 1000 > implied + 1500) localStorage.setItem('questline-focus-end', String(Date.now() + focusLeft * 1000));
        localStorage.removeItem('questline-focus-left');
      } else {
        localStorage.removeItem('questline-focus-end');
        localStorage.setItem('questline-focus-left', '0');
      }
    } else {
      localStorage.removeItem('questline-focus-end');
      if (focusLeft < FOCUS_SECS) localStorage.setItem('questline-focus-left', String(focusLeft));
      else localStorage.removeItem('questline-focus-left');
    }
  }, [focusRunning, focusLeft, loaded]);
  useEffect(() => {
    if (focusRunning && focusLeft === 0) {
      setFocusRunning(false);
      setXp(v => v + 25);
      playTone();
      setCelebrate(true); setTimeout(() => setCelebrate(false), 1000);
      setNotice('Focus Quest complete! +25 XP earned.');
      setTimeout(() => setNotice(''), 4000);
    }
  }, [focusLeft, focusRunning]);

  const open = tasks.filter(t => !t.done);
  const streak = useMemo(() => {
    let n = 0; const d = new Date();
    while (true) { const key = d.toISOString().slice(0, 10); if (!streakDays.includes(key)) { if (n === 0) { d.setDate(d.getDate() - 1); if (!streakDays.includes(d.toISOString().slice(0, 10))) break; continue; } break; } n++; d.setDate(d.getDate() - 1); }
    return n;
  }, [streakDays]);
  const heat = useMemo(() => {
    const out: { date: string; count: number; streak: boolean; level: number }[] = [];
    for (let i = 13; i >= 0; i--) {
      const d = new Date(); d.setDate(d.getDate() - i);
      const date = d.toISOString().slice(0, 10);
      const count = tasks.filter(t => t.doneAt === date).length;
      const streak = streakDays.includes(date);
      const level = count === 0 ? (streak ? 1 : 0) : count === 1 ? 2 : 3;
      out.push({ date, count, streak, level });
    }
    return out;
  }, [tasks, streakDays]);
  const currentLevel = levelFor(xp);
  const next = useMemo(() => [...open].sort((a, b) => a.due.localeCompare(b.due))[0], [open]);
  const filtered = filter === 'done' ? tasks.filter(t => t.done) : tasks.filter(t => !t.done);
  const risk = (t: Task) => { const days = Math.max(1, (new Date(`${t.due}T12:00:00`).getTime() - new Date(`${today()}T12:00:00`).getTime()) / 86400000); return t.hours * t.weight / days; };
  const activeBg = BACKGROUNDS.find(b => b.id === equippedBg)?.theme || 'warm-paper';
  const activeTag = NAMETAGS.find(t => t.id === equippedTag) || NAMETAGS[0];

  function recordStreak(): number {
    const now = today();
    if (streakDays.includes(now)) return computeRunLength(streakDays);
    const nextDays = [...streakDays, now].slice(-30);
    setStreakDays(nextDays);
    return computeRunLength(nextDays);
  }
  function add() {
    if (!title.trim() || !due) return;
    const base: Task = { id: crypto.randomUUID(), title: title.trim(), due, hours: Math.max(.5, Number(hours) || 1), weight: 2, done: false, theme: theme.trim() || title.trim(), studyNotes: studyNotes.trim(), quizCount, ...(recurring !== 'none' ? { recurring } : {}) };
    const extra: Task[] = [];
    if (splitSteps) {
      const labels = ['Outline & gather sources', 'Draft the main sections', 'Revise, proof & submit'];
      const end = new Date(`${due}T12:00:00`); const start = new Date(); start.setHours(12, 0, 0, 0);
      const days = Math.max(1, Math.ceil((end.getTime() - start.getTime()) / 86400000));
      const n = 3;
      for (let i = 0; i < n; i++) { const d = new Date(start); d.setDate(d.getDate() + Math.max(1, Math.floor((i + 1) * days / (n + 1)))); extra.push({ id: crypto.randomUUID(), title: `${base.title} · Step ${i + 1}: ${labels[i]}`, due: d.toISOString().slice(0, 10), hours: Math.max(.5, Math.round(base.hours / n * 10) / 10), weight: 1, done: false, isStep: true, theme: base.theme }); }
    }
    setTasks(p => [base, ...extra, ...p]);
    setTitle(''); setDue(''); setTheme(''); setStudyNotes(''); setRecurring('none'); setSplitSteps(false); setModal(false);
    setNotice(splitSteps ? `Added “${base.title}” with ${extra.length} daily steps.` : 'Task added. Your plan is ready.');
    setTimeout(() => setNotice(''), 3500);
  }
  function playTone() {
    if (!sound) return;
    try {
      const ctx = new AudioContext();
      const pack = equippedPack === 'pack-arcade' ? 'arcade' : equippedPack === 'pack-lofi' ? 'lofi' : 'classic';
      const notes = pack === 'arcade' ? [880, 1174, 1568] : pack === 'lofi' ? [523, 659, 784] : [880];
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator(), gain = ctx.createGain();
        osc.connect(gain); gain.connect(ctx.destination);
        osc.type = pack === 'arcade' ? 'square' : 'sine';
        const t0 = ctx.currentTime + i * (pack === 'arcade' ? .07 : 0);
        const dur = pack === 'lofi' ? .4 : pack === 'arcade' ? .09 : .18;
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(.08, t0);
        gain.gain.exponentialRampToValueAtTime(.001, t0 + dur);
        osc.start(t0); osc.stop(t0 + dur + .02);
      });
    } catch { }
  }
  function toggle(id: string) { const task = tasks.find(t => t.id === id); if (task?.done) setTasks(p => p.map(t => t.id === id ? { ...t, done: false } : t)); }
  function quickComplete(id: string) {
    const task = tasks.find(t => t.id === id); if (!task || task.done) return;
    const runLength = recordStreak();
    const award = baseAward(task, runLength);
    setXp(v => v + award);
    setTasks(p => p.map(t => t.id === id ? { ...t, done: true, doneAt: today(), verifiedAt: undefined } : t));
    setCelebrate(true); setTimeout(() => setCelebrate(false), 1000); playTone();
    setNotice(`Completed! +${award} XP${runLength >= 5 ? ' · 5-day streak bonus!' : ''}`);
    setTimeout(() => setNotice(''), 3500);
  }
  function verifyPass(id: string) {
    const task = tasks.find(t => t.id === id); if (!task) return;
    const wasDone = task.done;
    const runLength = recordStreak();
    const base = baseAward(task, runLength);
    let gained = 0;
    if (!wasDone) {
      setTasks(p => p.map(t => t.id === id ? { ...t, done: true, doneAt: today(), verifiedAt: today() } : t));
      gained += base;
    }
    if (!task.verifiedAt) {
      const bonus = Math.round(base * 0.5);
      gained += bonus;
      setTasks(p => p.map(t => t.id === id ? { ...t, verifiedAt: today() } : t));
    }
    if (gained > 0) {
      setXp(v => v + gained); setCelebrate(true); setTimeout(() => setCelebrate(false), 1000); playTone();
      const parts = wasDone ? [`+${Math.round(base * 0.5)} XP verified bonus`] : [`+${base} XP` + (runLength >= 5 ? ' · 5-day streak bonus!' : ''), `+${Math.round(base * 0.5)} XP verified`];
      setNotice(`Verified! ${parts.join(' · ')}`);
    }
    setQuizTaskId(null); setQuizResult(null);
    setTimeout(() => setNotice(''), 3500);
  }
  async function startQuiz(task: Task) {
    const notes = task.studyNotes || task.source || '';
    const count = task.quizCount || 3;
    setQuizTaskId(task.id); setQuizNotes(notes); setQuiz(null); setQuizResult(null); setAnswers({}); setQuizBusy(true);
    try {
      const token = getDeviceToken();
      const res = await fetch('/api/study/quiz', { method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` }, body: JSON.stringify({ theme: task.theme || task.title, notes, count }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Quiz unavailable.');
      setQuiz(data.questions);
    } catch {
      const local = makeNotesQuiz(task.theme || task.title, notes, count);
      if (local.length) setQuiz(local); else setNotice('AI quiz is not configured. Add study notes below to build a free notes-based quiz.');
    } finally { setQuizBusy(false); }
  }
  function buildNotesQuiz() {
    const task = tasks.find(t => t.id === quizTaskId); if (!task) return;
    const generated = makeNotesQuiz(task.theme || task.title, quizNotes, task.quizCount || 3);
    if (!generated.length) { setNotice('Add a few full sentences with key facts to build a quiz.'); setTimeout(() => setNotice(''), 3500); return; }
    setQuiz(generated); setTasks(p => p.map(t => t.id === quizTaskId ? { ...t, studyNotes: quizNotes } : t)); setAnswers({}); setQuizResult(null);
  }
  function gradeQuiz() {
    if (!quiz) return;
    const correct = quiz.reduce((n: number, q: any, i: number) => n + (answers[i] === q.answerIndex ? 1 : 0), 0);
    const passed = correct / quiz.length > 0.5;
    setQuizResult({ correct, total: quiz.length, passed });
    if (passed && quizTaskId) setTimeout(() => verifyPass(quizTaskId), 500);
  }
  function purchase(item: ShopItem) {
    const has = item.cost === 0 || unlocked.includes(item.id);
    if (has) { equip(item); setNotice(`${item.name} equipped.`); setTimeout(() => setNotice(''), 3000); return; }
    if (xp < item.cost) { setNotice('Keep completing tasks to unlock this.'); setTimeout(() => setNotice(''), 3000); return; }
    setXp(x => x - item.cost);
    setUnlocked(u => [...u, item.id]);
    equip(item); playTone();
    setNotice(`${item.name} unlocked!`);
    setTimeout(() => setNotice(''), 3000);
  }
  function equip(item: ShopItem) {
    if (item.kind === 'Nametag') setEquippedTag(item.id);
    else if (item.kind === 'Background') setEquippedBg(item.id);
    else if (item.kind === 'Skin') { setDesign(((item.style || 'classic') as 'playful' | 'modern' | 'pop' | 'classic')); setPreviewing(null); }
    else if (item.kind === 'SoundPack') setEquippedPack(item.id);
  }
  async function enablePush() {
    setPushBusy(true);
    try {
      const cfg = await fetch('/api/push/subscribe').then(r => r.json());
      if (!cfg.configured || !cfg.publicKey) throw new Error('Push service is not configured yet. Follow the setup guide in README.');
      const permission = await Notification.requestPermission();
      if (permission !== 'granted') throw new Error('Allow notifications in Android site settings to enable reminders.');
      const reg = await navigator.serviceWorker.register('/sw.js');
      let sub = await reg.pushManager.getSubscription();
      if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: decodeKey(cfg.publicKey) });
      (window as any).__questlinePushSub = sub.toJSON();
      const response = await fetch('/api/push/subscribe', { method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${getDeviceToken()}` }, body: JSON.stringify({ subscription: sub.toJSON(), tasks: tasks.map(t => ({ id: t.id, title: t.title, dueAt: new Date(`${t.due}T23:59:59`).toISOString(), done: t.done })) }) });
      if (!response.ok) throw new Error((await response.json()).error || 'Could not turn on reminders.');
      setPushState('ready'); setNotice('Background deadline reminders are on for this Android device.');
    } catch (e: any) { setNotice(e.message || 'Could not enable reminders.'); }
    finally { setPushBusy(false); setTimeout(() => setNotice(''), 6000); }
  }
  async function disablePush() {
    setPushBusy(true);
    try {
      await fetch('/api/push/subscribe', { method: 'DELETE', headers: { authorization: `Bearer ${getDeviceToken()}` } });
      const reg = await navigator.serviceWorker.getRegistration('/sw.js');
      const sub = await reg?.pushManager.getSubscription(); await sub?.unsubscribe();
      (window as any).__questlinePushSub = null; setPushState('off'); setNotice('Background reminders are off.');
    } catch { setNotice('Could not disable reminders just now.'); }
    finally { setPushBusy(false); setTimeout(() => setNotice(''), 3500); }
  }
  function exportPlan() {
    const data = { version: 2, exportedAt: new Date().toISOString(), tasks, xp, streakDays, unlockedItems: unlocked, equippedTag, equippedBg, style: design, soundPack: equippedPack, sound };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'questline-plan.json'; a.click(); URL.revokeObjectURL(a.href);
  }
  function onImportFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(String(reader.result));
        if (!data || !Array.isArray(data.tasks)) throw new Error('No tasks found.');
        setTasks(data.tasks.map((t: any) => ({ done: false, weight: 2, hours: 2, ...t })));
        if (typeof data.xp === 'number') setXp(data.xp);
        if (Array.isArray(data.streakDays)) setStreakDays(data.streakDays);
        if (Array.isArray(data.unlockedItems)) setUnlocked(data.unlockedItems);
        else if (Array.isArray(data.owned)) setUnlocked(data.owned);
        if (typeof data.equippedTag === 'string') setEquippedTag(data.equippedTag);
        if (typeof data.equippedBg === 'string') setEquippedBg(data.equippedBg);
        if (data.style === 'playful' || data.style === 'modern' || data.style === 'pop' || data.style === 'classic') setDesign(data.style);
        if (typeof data.soundPack === 'string') setEquippedPack(data.soundPack);
        if (typeof data.sound === 'boolean') setSound(data.sound);
        setNotice('Plan imported — your progress is restored.');
      } catch { setNotice('Could not read that file. Make sure it’s a QuestLine export.'); }
      finally { setTimeout(() => setNotice(''), 4000); e.target.value = ''; }
    };
    reader.readAsText(file);
  }
  async function parseText() {
    if (!importText.trim()) return; setBusy(true);
    let items: ParsedItem[] = [];
    try {
      const token = getDeviceToken();
      const r = await fetch('/api/import/parse', { method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` }, body: JSON.stringify({ text: importText }) });
      const data = await r.json();
      if (r.ok && Array.isArray(data.items)) {
        items = data.items.filter((x: any) => x.title && x.dueDate).map((x: any) => {
          const tag = smartTag(`${x.title} ${x.sourceText || ''}`);
          return { title: String(x.title).slice(0, 80), due: x.dueDate, hours: x.effortHours || tag.hours, weight: x.weight || tag.weight, source: x.sourceText || importText.slice(0, 400) } as ParsedItem;
        });
      }
    } catch { /* no API key or offline — the local extractor below takes over */ }
    if (!items.length) items = localExtract(importText);
    setBusy(false);
    if (!items.length) {
      setNotice('No dated assignments found — try lines like “Essay draft — Oct 12”.');
      setTimeout(() => setNotice(''), 4500);
      return;
    }
    setParsed(items);
    setNotice(`${items.length} deadline${items.length === 1 ? '' : 's'} found — review, then import all.`);
    setTimeout(() => setNotice(''), 4000);
  }
  function importParsed() {
    if (!parsed || !parsed.length) return;
    const created = parsed.map(p => ({ id: crypto.randomUUID(), title: p.title, due: p.due, hours: p.hours, weight: p.weight, done: false, source: p.source || importText.slice(0, 600), theme: p.title, studyNotes: p.source || importText.slice(0, 600), quizCount: 3 }));
    setTasks(t => [...created, ...t]);
    setParsed(null); setImportText('');
    setNotice(`${created.length} assignment${created.length === 1 ? '' : 's'} imported to your plan.`);
    setTimeout(() => setNotice(''), 4000);
  }
  function loadDemo() {
    const last4 = [0, 1, 2, 3].map(i => { const d = new Date(); d.setDate(d.getDate() - i); return d.toISOString().slice(0, 10); });
    setTasks([
      { id: crypto.randomUUID(), title: 'Calculus problem set 6', due: daysFromNow(3), hours: 3, weight: 3, done: false, theme: 'Integration by parts', studyNotes: 'Practice integration by parts with the LIATE rule. The derivative of e^x is e^x. Definite integrals use the fundamental theorem of calculus.', quizCount: 3 },
      { id: crypto.randomUUID(), title: 'Psych 101 reading response', due: daysFromNow(6), hours: 2, weight: 2, done: false, theme: 'Cognitive biases', studyNotes: 'Confirmation bias leads people to favor information that supports their beliefs. The anchoring effect makes the first number a reference point for later estimates.', quizCount: 3 },
      { id: crypto.randomUUID(), title: 'World History essay', due: daysFromNow(11), hours: 4, weight: 3, done: false, theme: 'Industrial Revolution', studyNotes: 'The steam engine increased factory output. Urbanization moved populations from farms to cities. The revolution began in Britain in the late 1700s.', quizCount: 4 },
      { id: crypto.randomUUID(), title: 'Chemistry lab write-up', due: daysFromNow(16), hours: 2.5, weight: 2, done: false, theme: 'Acid-base titration', studyNotes: 'A titration finds concentration using a known reagent. The equivalence point is where moles of acid equal moles of base. Phenolphthalein turns pink in basic solution.', quizCount: 3 },
    ]);
    setXp(250);
    setStreakDays(last4);
    setUnlocked(u => Array.from(new Set([...u, 'tag-novice', 'bg-warm-paper'])));
    setEquippedTag('tag-novice'); setEquippedBg('bg-warm-paper');
    setTab('plan');
    setNotice('Demo semester loaded — 4 assignments, 250 XP, 4-day streak. Try the shop!');
    setTimeout(() => setNotice(''), 4500);
  }

  const designLabel = { playful: 'Playful', modern: 'Modern', pop: 'Pop', classic: 'Classic' }[design];
  const bgLabel = BACKGROUNDS.find(b => b.id === equippedBg)?.name || 'Warm Paper';
  function chooseBackground(bg: ShopItem) { setEquippedBg(bg.id); setAppearOpen(false); playTone(); }
  function chooseStyle(item: ShopItem) {
    const has = item.cost === 0 || unlocked.includes(item.id);
    if (has) { equip(item); setPreviewing(null); setNotice(`${item.name} style applied.`); setTimeout(() => setNotice(''), 2500); }
    else startPreview(item);
    setAppearOpen(false);
    playTone();
  }
  function startPreview(item: ShopItem) { setPreviewing(p => ({ id: item.id, prev: p ? p.prev : design })); setDesign(((item.style || 'classic') as 'playful' | 'modern' | 'pop' | 'classic')); }
  function exitPreview() { if (!previewing) return; setDesign(previewing.prev); setPreviewing(null); }
  function resetFocus() { setFocusRunning(false); setFocusLeft(FOCUS_SECS); }

  return <main className={`shell theme-${activeBg} style-${design}`}>
    <aside className="sidebar">
      <div className="brand"><span className="brand-icon">q.</span><span>QuestLine</span></div>
      <div className="side-caption">YOUR SPACE</div>
      <button className={`nav ${tab === 'plan' ? 'active' : ''}`} onClick={() => setTab('plan')}><CalendarDays size={17} /> My plan</button>
      <button className={`nav ${tab === 'shop' ? 'active' : ''}`} onClick={() => setTab('shop')}><Sparkles size={17} /> Rewards shop</button>
      <div className="sidebar-bottom">
        <div className="privacy"><span className="privacy-dot" />Your plan stays on this device.</div>
        <button className="export" onClick={exportPlan}><ArrowDownToLine size={15} /> Export plan as JSON</button>
        <label className="export import"><Upload size={15} /> Import plan
          <input type="file" accept="application/json,.json" onChange={onImportFile} hidden />
        </label>
        <div className="tiny">No account. No cloud sync. Export a backup before clearing site data.</div>
      </div>
    </aside>
    <section className="content">
      <header>
        <div className="date-kicker">{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</div>
        <div className="header-actions">
          {previewing && <button className="sound-toggle preview-chip on" onClick={exitPreview} title="Exit style preview"><span>Preview: {designLabel} </span><X size={13} /></button>}
          <div className="appear-wrap">
            <button className={`sound-toggle ${appearOpen ? 'on' : ''}`} onClick={() => setAppearOpen(o => !o)} title="Choose background and style" aria-expanded={appearOpen}><Palette size={14} /> <span>{bgLabel}</span> <ChevronDown size={13} className={`chev ${appearOpen ? 'open' : ''}`} /></button>
            {appearOpen && <div className="appear-panel" role="menu">
              <div className="appear-title">Background <em>12 themes</em></div>
              <div className="appear-grid">{BACKGROUNDS.map(bg => (
                <button key={bg.id} role="menuitemradio" aria-checked={equippedBg === bg.id} className={`appear-opt ${equippedBg === bg.id ? 'active' : ''}`} onClick={() => chooseBackground(bg)} title={bg.desc}>
                  <i className="appear-swatch" style={{ background: THEME_PREVIEW[bg.theme || 'warm-paper'] }} />
                  <span>{bg.name}</span>
                  {equippedBg === bg.id && <Check size={12} className="tick" />}
                </button>
              ))}</div>
              <div className="appear-title">Design style <em>{SKINS.filter(sk => sk.cost === 0 || unlocked.includes(sk.id)).length} / 4 owned</em></div>
              <div className="appear-grid skins">{SKINS.map(sk => {
                const has = sk.cost === 0 || unlocked.includes(sk.id);
                const active = design === sk.style && !previewing;
                const previewingThis = previewing?.id === sk.id;
                return <button key={sk.id} role="menuitemradio" aria-checked={active} className={`appear-opt ${active ? 'active' : ''} ${previewingThis ? 'previewing' : ''} ${!has ? 'locked' : ''}`} onClick={() => chooseStyle(sk)} title={has ? sk.desc : `${sk.name} — ${sk.cost} XP · click to preview`}>
                  <i className={`appear-swatch skin ${sk.style}`} />
                  <span>{sk.name}</span>
                  {!has && <em className="price">{sk.cost} XP</em>}
                  {active && <Check size={12} className="tick" />}
                </button>;
              })}</div>
            </div>}
          </div>
          <button className={`sound-toggle ${pushState === 'ready' ? 'on' : ''}`} onClick={pushState === 'ready' ? disablePush : enablePush} disabled={pushBusy || pushState === 'unsupported'} title={pushState === 'unsupported' ? 'Install Chrome on Android to enable web push' : undefined}>{pushState === 'ready' ? '🔔' : pushState === 'setup-required' ? '⚙' : '♧'} <span>{pushBusy ? 'Working…' : pushState === 'ready' ? 'Reminders on' : pushState === 'unsupported' ? 'No push support' : pushState === 'setup-required' ? 'Server setup needed' : 'Enable reminders'}</span></button>
          <button className={`sound-toggle ${sound ? 'on' : ''}`} onClick={() => setSound(v => !v)} title="Toggle sound effects">{sound ? '♫' : '♪'} <span>Sound {sound ? 'on' : 'off'}</span></button>
          <button className="icon-btn" title="In-app deadline reminders"><Bell size={18} /><i /></button>
        </div>
      </header>
      <div className="player-card">
        <div className="avatar-frame"><span>Q</span></div>
        <div className="player-info">
          <b>Quest explorer</b>
          <span>Level {currentLevel} · {levelName(currentLevel)}</span>
          <span className="player-tag" style={{ background: activeTag.color }}>{activeTag.name}</span>
          <div className="xp-track"><i style={{ width: `${xp % 100}%` }} /></div>
          <span className="heat-cap">LAST 14 DAYS</span>
          <div className="heat-row" aria-label="Last 14 days activity">{heat.map(d => <i key={d.date} className={`heat l${d.level}`} title={`${d.date} · ${d.count ? `${d.count} completed` : d.streak ? 'streak day' : 'no activity'}`} />)}</div>
        </div>
        <div className="xp-count"><b>{xp} XP</b><span>{streak} day streak {streak >= 5 ? '⚡' : ''}</span></div>
      </div>
      {tab === 'plan' ? <>
        <div className="welcome">
          <div>
            <div className="eyebrow">YOUR SEMESTER, IN CONTROL</div>
            <h1>Make room for <em>learning.</em></h1>
            <p className="subhead">A little progress, planned before the panic.</p>
          </div>
          <div className="sticker">✳</div>
        </div>
        <div className="summary">
          <div><span className="summary-label">IN PROGRESS</span><strong>{open.length}<small> assignments</small></strong></div>
          <div className="summary-divider" />
          <div><span className="summary-label">NEXT DEADLINE</span><strong>{next ? dateLabel(next.due) : 'All clear'}{next && <small> · {next.title}</small>}</strong></div>
          <div className="summary-divider" />
          <div><span className="summary-label">TODAY’S FOCUS</span><div className="focus-timer-row"><strong className="focus-clock">{fmtClock(focusLeft)}</strong><button className="focus-play" onClick={() => (focusLeft === 0 ? resetFocus() : setFocusRunning(r => !r))} aria-label={focusLeft === 0 ? 'Reset focus quest' : focusRunning ? 'Pause focus quest' : 'Start focus quest'}>{focusLeft === 0 ? <RotateCcw size={13} /> : focusRunning ? <Pause size={13} /> : <Play size={13} />}</button>{focusLeft !== FOCUS_SECS && focusLeft !== 0 && <button className="focus-play ghost" onClick={resetFocus} aria-label="Reset focus quest"><RotateCcw size={12} /></button>}</div><small className="focus-hint">Focus Quest · +25 XP</small></div>
        </div>
        <div className="section-head">
          <div><h2>On your radar</h2><p>Weighted by effort and time left, with a buffer before every due date.</p></div>
          <button className="primary" onClick={() => setModal(true)}><Plus size={17} /> Add assignment</button>
        </div>
        {next && <div className="focus-card">
          <div className="focus-mark"><Clock3 size={19} /></div>
          <div className="focus-copy">
            <span className="focus-label">A GOOD PLACE TO START</span>
            <b>{next.title}</b>
            <span>Due {dateLabel(next.due)} · {next.hours}h estimated · {Math.max(1, Math.ceil((new Date(`${next.due}T12:00:00`).getTime() - Date.now()) / 86400000))} days left</span>
          </div>
          <button className="focus-action" onClick={() => startQuiz(next)}>Verify +50% <ShieldCheck size={15} /></button>
        </div>}
        <div className="list-toolbar">
          <div className="tabs">
            <button onClick={() => setFilter('all')} className={filter === 'all' ? 'selected' : ''}>Upcoming <span>{open.length}</span></button>
            <button onClick={() => setFilter('done')} className={filter === 'done' ? 'selected' : ''}>Completed</button>
          </div>
          <span className="sort-note">SORTED BY DEADLINE</span>
        </div>
        <div className="task-list">{filtered.length ? filtered.map(t => {
          const score = risk(t); const danger = score > 1.4; const verified = !!t.verifiedAt;
          return <article className={`task ${t.done ? 'is-done' : ''} ${t.isStep ? 'is-step' : ''}`} key={t.id}>
            <button className={`check ${t.done ? 'checked' : ''}`} onClick={() => t.done ? toggle(t.id) : quickComplete(t.id)} aria-label={t.done ? 'Mark incomplete' : 'Complete now'}>{t.done ? <Check size={14} /> : <Sparkles size={12} />}</button>
            <div className="task-main">
              <div className="task-title-row">
                <h3>{t.title}</h3>
                {t.isStep && <span className="step-badge">STEP</span>}
                {danger && !t.done && <span className="risk">NEEDS A PLAN</span>}
                {verified && <span className="verified-badge">✓ Verified</span>}
              </div>
              <div className="task-meta">
                <span><CalendarDays size={13} /> Due {dateLabel(t.due)}</span>
                <span><Clock3 size={13} /> {t.hours}h</span>
                {!t.done && <span className={`countdown ${timeLeft(t.due) === 'Overdue' ? 'late' : timeLeft(t.due).includes('left') && Number.parseInt(timeLeft(t.due)) < 24 ? 'soon' : ''}`}>{timeLeft(t.due)}</span>}
                {t.recurring && <span className="repeat-tag">↻ {t.recurring}</span>}
                <span className="weight">{'●'.repeat(t.weight)}<span>{'●'.repeat(3 - t.weight)}</span></span>
                {t.source && <button className="source-link" onClick={() => setShowSource(showSource === t.id ? null : t.id)}>What did AI read? <ChevronDown size={12} /></button>}
              </div>
              {showSource === t.id && <div className="source-text">“{t.source}” <span>Extracted text — please verify dates and details.</span></div>}
            </div>
            <div className="task-end">
              {!t.done && <button className="verify-button" onClick={() => startQuiz(t)}>Verify +50% <ShieldCheck size={13} /></button>}
              {t.done && !verified && <button className="verify-button ghost" onClick={() => startQuiz(t)}>Verify +50%</button>}
              <span className="deadline">{dateLabel(t.due)}</span>
              <button className="delete" title="Delete assignment" onClick={() => setTasks(p => p.filter(x => x.id !== t.id))}><Trash2 size={15} /></button>
            </div>
          </article>;
        }) : <div className="empty">
          <span>✳</span>
          <b>{filter === 'done' ? 'Nothing completed just yet.' : 'A little breathing room.'}</b>
          <p>{filter === 'done' ? 'Finish a task and it will show up here.' : 'Add an assignment to build your first plan.'}</p>
          {filter === 'all' && <button onClick={() => setModal(true)}>Add an assignment <Plus size={14} /></button>}
          {filter === 'all' && <button className="demo-link" onClick={loadDemo}><Wand2 size={14} /> Load demo semester</button>}
        </div>}</div>
        <div className="import-card">
          <div className="import-head">
            <div className="import-icon"><Sparkles size={17} /></div>
            <div><b>Have a syllabus?</b><p>Paste assignment text and we’ll help find the deadlines.</p></div>
            <span className="optional">OPTIONAL</span>
          </div>
          <textarea value={importText} onChange={e => { setImportText(e.target.value); if (parsed) setParsed(null); }} placeholder="Paste text from your course page, syllabus, or assignment sheet…" />
          {parsed && <div className="parsed-wrap"><div className="parsed-list">{parsed.map((p, i) => (
            <div className="parsed-row" key={i}>
              <span className={`effort ${effortLabel(p.weight)}`}>{p.weight >= 3 ? 'High' : p.weight === 2 ? 'Medium' : 'Low'}</span>
              <b>{p.title}</b>
              <span className="parsed-date">{dateLabel(p.due)}</span>
              <span className="parsed-hours">{p.hours}h</span>
            </div>
          ))}</div>
          <div className="parsed-actions">
            <button className="primary" onClick={importParsed}>Import All Found Deadlines ({parsed.length}) <Check size={15} /></button>
            <button className="parse-btn" onClick={() => setParsed(null)}>Discard</button>
          </div></div>}
          <div className="import-foot">
            <span><CircleHelp size={14} /> Check every date before you rely on it. Manual entry always works.</span>
            <button className="parse-btn" disabled={busy || !importText.trim()} onClick={parseText}><Upload size={14} />{busy ? 'Reading…' : 'Find assignments'}</button>
          </div>
        </div>
        <footer><span>Built for the weeks between “I’ve got time” and “it’s due tomorrow.”</span><span>PLAN YOUR WAY · GO AT YOUR PACE</span></footer>
      </> : <div className="shop-view">
        <div className="eyebrow">YOUR NEXT UNLOCK</div>
        <h1>Make it <em>yours.</em></h1>
        <p className="subhead">Spend earned XP on nametags and dashboard themes. Missed deadlines never subtract points.</p>
        <div className="shop-balance"><Sparkles size={18} /> <b>{xp} XP</b><span>· Level {currentLevel} {levelName(currentLevel)}</span></div>

        <div className="shop-section">
          <div className="shop-section-title"><Tag size={14} /> Nametags</div>
          <div className="shop-grid">{NAMETAGS.map(item => {
            const has = unlocked.includes(item.id); const equipped = equippedTag === item.id; const locked = xp < item.cost;
            return <article className={`shop-item ${!has && locked ? 'locked' : ''} ${equipped ? 'is-equipped' : ''}`} key={item.id}>
              <div className="tag-preview" style={{ background: item.color }}><span className="tag-preview-name">{item.name}</span></div>
              <div className="shop-item-body">
                <span className="item-kind">Nametag</span>
                <b>{item.name}</b>
                <div className="item-requirement">{item.cost === 0 ? 'Free' : `${item.cost} XP`}</div>
                <button disabled={equipped || (!has && locked)} onClick={() => purchase(item)}>{has ? (equipped ? 'Equipped' : 'Equip') : `Unlock for ${item.cost} XP`}</button>
              </div>
            </article>;
          })}</div>
        </div>

        <div className="shop-section">
          <div className="shop-section-title"><Palette size={14} /> Design skins</div>
          <div className="shop-grid">{SKINS.map(item => {
            const has = item.cost === 0 || unlocked.includes(item.id);
            const equipped = design === item.style && !previewing;
            const previewingThis = previewing?.id === item.id;
            const locked = xp < item.cost;
            return <article className={`shop-item ${!has && locked ? 'locked' : ''} ${equipped || previewingThis ? 'is-equipped' : ''}`} key={item.id}>
              <div className={`skin-preview ${item.style}`}><span>{item.name}</span></div>
              <div className="shop-item-body">
                <span className="item-kind">Skin</span>
                <b>{item.name}</b>
                <div className="item-requirement">{item.cost === 0 ? 'Free' : `${item.cost} XP`}</div>
                <div className="item-actions">
                  <button disabled={equipped || (!has && locked)} onClick={() => purchase(item)}>{has ? (equipped ? 'Equipped' : 'Equip') : `Unlock for ${item.cost} XP`}</button>
                  {!equipped && <button className="preview-btn" onClick={() => startPreview(item)}>{previewingThis ? 'Exit preview' : 'Preview'}</button>}
                </div>
              </div>
            </article>;
          })}</div>
        </div>

        <div className="shop-section">
          <div className="shop-section-title"><Volume2 size={14} /> Sound packs</div>
          <div className="shop-grid">{SOUND_PACKS.map(item => {
            const has = item.cost === 0 || unlocked.includes(item.id);
            const equipped = equippedPack === item.id;
            const locked = xp < item.cost;
            return <article className={`shop-item ${!has && locked ? 'locked' : ''} ${equipped ? 'is-equipped' : ''}`} key={item.id}>
              <div className="sound-preview">{item.style === 'arcade' ? '🎮' : item.style === 'lofi' ? '🎧' : '🔔'}</div>
              <div className="shop-item-body">
                <span className="item-kind">Sound pack</span>
                <b>{item.name}</b>
                <div className="item-requirement">{item.cost === 0 ? 'Free' : `${item.cost} XP`}</div>
                <div className="item-actions">
                  <button disabled={equipped || (!has && locked)} onClick={() => purchase(item)}>{has ? (equipped ? 'Equipped' : 'Equip') : `Unlock for ${item.cost} XP`}</button>
                  {has && <button className="preview-btn" onClick={() => { const prevPack = equippedPack; setEquippedPack(item.id); playTone(); setTimeout(() => setEquippedPack(prevPack), 600); }}>Play</button>}
                </div>
              </div>
            </article>;
          })}</div>
        </div>

        <div className="shop-section">
          <div className="shop-section-title"><Sparkles size={14} /> Frames</div>
          <div className="shop-grid">{FRAMES.map(item => {
            const has = unlocked.includes(item.id); const locked = xp < item.cost;
            return <article className={`shop-item ${!has && locked ? 'locked' : ''}`} key={item.id}>
              <div className={`cosmetic-preview ${item.style}`}><span className={`preview-avatar ${item.style}`}>Q</span><span className="preview-tag">{item.name}</span></div>
              <div className="shop-item-body">
                <span className="item-kind">Frame</span>
                <b>{item.name}</b>
                <div className="item-requirement">{item.cost === 0 ? 'Free' : `${item.cost} XP`}</div>
                <button disabled={has || locked} onClick={() => purchase(item)}>{has ? 'Unlocked' : `Unlock for ${item.cost} XP`}</button>
              </div>
            </article>;
          })}</div>
        </div>

        <div className="shop-note">Rewards are cosmetic only. Your XP is never deducted for overdue tasks.</div>
      </div>}
    </section>
    {celebrate && <div className="confetti" aria-hidden="true">✦　✧　✳　✦　✧　✳</div>}
    {notice && <div className="toast">{notice}<button onClick={() => setNotice('')}><X size={14} /></button></div>}
    {quizTaskId && <div className="overlay" onClick={() => { setQuizTaskId(null); setQuiz(null); setQuizResult(null); }}><div className="quiz-modal" onClick={e => e.stopPropagation()}>
      <button className="modal-close" onClick={() => { setQuizTaskId(null); setQuiz(null); setQuizResult(null); }}><X size={18} /></button>
      <div className="eyebrow">STUDY CHECK · PASS MORE THAN 50%</div>
      <h2>{tasks.find(t => t.id === quizTaskId)?.theme || tasks.find(t => t.id === quizTaskId)?.title}</h2>
      <p className="quiz-intro">Answer questions from your topic and notes. Score above 50% to earn the <b>+50% verification bonus</b> on top of your completion XP.</p>
      {quizBusy ? <div className="quiz-loading"><Sparkles size={22} /> Making your questions…</div> : quiz ? <>
        <div className="quiz-questions">{quiz.map((q: any, i: number) => <div className="quiz-question" key={i}><b>{i + 1}. {q.question}</b><div className="quiz-options">{q.options.map((option: string, j: number) => <button key={j} className={answers[i] === j ? 'chosen' : ''} onClick={() => setAnswers(a => ({ ...a, [i]: j }))}>{String.fromCharCode(65 + j)}. {option}</button>)}</div>{quizResult && <div className={`answer-note ${answers[i] === q.answerIndex ? 'correct' : 'incorrect'}`}>{answers[i] === q.answerIndex ? 'Correct.' : 'Not quite. '}{q.explanation}</div>}</div>)}</div>
        {quizResult ? <div className={`quiz-result ${quizResult.passed ? 'pass' : 'retry'}`}><b>{quizResult.passed ? 'Study check passed!' : `You got ${quizResult.correct} of ${quizResult.total}.`}</b><span>{quizResult.passed ? 'Bonus XP awarded and task completed.' : `You need more than 50% (${Math.floor(quizResult.total / 2) + 1} correct). Review your notes and try again.`}</span>{!quizResult.passed && <button className="primary" onClick={() => { setAnswers({}); setQuizResult(null); }}>Try again</button>}</div> : <button className="primary quiz-submit" disabled={Object.keys(answers).length !== quiz.length} onClick={gradeQuiz}>Check my answers <Check size={15} /></button>}
      </> : <div className="manual-quiz"><b>Build a free quiz from your own notes</b><p>Paste a few sentences from what you studied. QuestLine will turn key terms into fill-in-the-blank questions grounded in those notes.</p><textarea value={quizNotes} onChange={e => setQuizNotes(e.target.value)} placeholder="Paste notes with the important facts and concepts…" /><button className="primary" onClick={buildNotesQuiz}>Build notes quiz <Sparkles size={15} /></button></div>}
    </div></div>}
    {modal && <div className="overlay" onClick={() => setModal(false)}><form className="modal" onSubmit={e => { e.preventDefault(); add(); }} onClick={e => e.stopPropagation()}>
      <button type="button" className="modal-close" onClick={() => setModal(false)}><X size={18} /></button>
      <div className="eyebrow">A FRESH START</div>
      <h2>Add an assignment</h2>
      <p>We’ll space out your work and keep the last day clear.</p>
      <label>Assignment name<input autoFocus value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Research paper" required /></label>
      <label>Topic / theme for the study quiz<input value={theme} onChange={e => setTheme(e.target.value)} placeholder="e.g. Photosynthesis and cellular respiration" /><small>Questions will test this topic after you study.</small></label>
      <label>Study notes or source material<textarea value={studyNotes} onChange={e => setStudyNotes(e.target.value)} placeholder="Paste class notes or key concepts to make questions more specific…" /></label>
      <label>Quiz length<select value={quizCount} onChange={e => setQuizCount(Number(e.target.value))}><option value={1}>1 question</option><option value={2}>2 questions</option><option value={3}>3 questions</option><option value={4}>4 questions</option><option value={5}>5 questions</option></select></label>
      <div className="form-row">
        <label>Due date<input type="date" value={due} min={today()} onChange={e => setDue(e.target.value)} required /></label>
        <label>Estimated effort<input type="number" min="0.5" step="0.5" value={hours} onChange={e => setHours(e.target.value)} /></label>
      </div>
      <label>Repeat<select value={recurring} onChange={e => setRecurring(e.target.value as any)}><option value="none">Does not repeat</option><option value="daily">Every day</option><option value="weekly">Every week</option></select></label>
      <label className="checkbox-row"><input type="checkbox" checked={splitSteps} onChange={e => setSplitSteps(e.target.checked)} /><span>Split into daily steps<small>Auto-create 3 smaller tasks leading up to the due date.</small></span></label>
      <div className="modal-hint"><Clock3 size={15} /> Recurring tasks reset after completion. Missed tasks never lose XP.</div>
      <button className="primary submit" type="submit">Add to my plan <Plus size={16} /></button>
    </form></div>}
  </main>;
}
