// Shared by all three designs: the real plan, the check-offs and the log.
import { useEffect, useSyncExternalStore } from 'react';
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import raw from './data.json';
gsap.registerPlugin(ScrollTrigger);

export type Day = { kind: string; int: 'high' | 'mod' | 'light' | 'none' | 'off'; label: string; why: string; pc: number; pre: string[]; post: string[]; fin: string[] };
export type Item = { id: string; phase: string; sec: string; why: string; need: string[]; drills: string[][] };
export type Log = { t?: number; arm?: number; pain?: string; n?: string; plan?: boolean; sample?: boolean; at?: number };
const data = raw as any;
export const games = data.games as { d: string; e?: string; opp: string; at: string; t?: string; lg: number | null }[];
export const grips = data.grips as { t: string; n: string; img: string; cue: string }[];
export const info = data.info as Record<string, { t: string; what: string; how: string[] }>;

export const ymd = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const parse = (k: string) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
export const add = (k: string, n: number) => { const d = parse(k); d.setDate(d.getDate() + n); return ymd(d); };
export const fmt = (k: string, o: Intl.DateTimeFormatOptions) => parse(k).toLocaleDateString('en-US', o);
const keys = Object.keys(data.days);
const FIRST = keys[7], LAST = keys[keys.length - 8];
const real = ymd(new Date());
export const TODAY = real < FIRST ? FIRST : real > LAST ? LAST : real;
const blank: Day = { kind: 'off', int: 'off', label: 'Off', why: 'Nothing scheduled.', pc: 0, pre: [], post: [], fin: [] };
export const day = (k: string): Day => data.days[k] || blank;
export const rx = (d: Day) => data.rx[d.int] as { rpe: string; dist: string; vol: string };
export const throws = (d: Day) => d.int !== 'none' && d.int !== 'off';
export const week = (k: string) => { const s = add(k, -parse(k).getDay()); return Array.from({ length: 7 }, (_, i) => add(s, i)); };
export const planned = (d: Day) => ({ high: 80, mod: 60, light: 35 } as any)[d.int] || 0;
export const until = (k: string) => Math.round((+parse(k) - +parse(TODAY)) / 864e5);
export const nextGame = games.find(g => (g.e || g.d) >= TODAY) || games[0];
export const place = (g: { at: string }) => (g.at === 'home' ? 'Home' : g.at === 'away' ? 'Away' : 'Tournament');
export const gameDate = (g: { d: string; e?: string }) => {
  const a = fmt(g.d, { month: 'short', day: 'numeric' });
  return g.e ? `${a} to ${g.e.slice(5, 7) === g.d.slice(5, 7) ? parse(g.e).getDate() : fmt(g.e, { month: 'short', day: 'numeric' })}` : a;
};
export const secs = (reps: string) => { const m = /(\d+)s\b/.exec(reps); return m ? +m[1] : 0; };

export function items(k: string): Item[] {
  const d = day(k), of = (phase: string) => (n: string): Item => ({ id: n, phase, ...data.lib[n] });
  const out = d.pre.map(of('Before'));
  if (throws(d)) {
    const r = rx(d), mound = ['live', 'pen', 'sb'].includes(d.kind);
    out.push({ id: 'Throw', phase: 'Throw', sec: 'Throw', need: [], why: info[d.kind]?.what || d.why,
      drills: [[mound ? d.label : `${d.label} catch play`, d.pc ? `${d.pc} pitches` : `${r.vol} · ${r.dist}`, '']] });
  }
  return [...out, ...d.post.map(of('After')), ...d.fin.map(of('Finish'))];
}

// ---- saved on this device only ----
type State = { done: Record<string, Record<string, number[]>>; log: Record<string, Log> };
const KEY = 'pdpnext:redesign';
let st: State = { done: {}, log: {} };
try { const s = JSON.parse(localStorage.getItem(KEY) || ''); if (s && s.done && s.log) st = s; } catch {}
const subs = new Set<() => void>();
const put = (n: State) => { st = n; try { localStorage.setItem(KEY, JSON.stringify(n)); } catch {} subs.forEach(f => f()); };
export const useStore = () => useSyncExternalStore(f => (subs.add(f), () => { subs.delete(f); }), () => st);
// Days before today start out filled in, so the screens look used. They are marked as samples.
const sampleLog = (k: string): Log | undefined => {
  if (k >= TODAY || k < add(TODAY, -8)) return;
  const d = day(k); return throws(d) ? { t: planned(d) + (parse(k).getDate() % 5), arm: d.int === 'high' ? 7 : 8, pain: 'None', sample: true } : { sample: true, arm: 9, pain: 'None', t: 0 };
};
export const logOf = (s: State, k: string) => s.log[k] || sampleLog(k);
export const saveLog = (k: string, l: Log) => put({ ...st, log: { ...st.log, [k]: { ...l, sample: false, at: Date.now() } } });
export const clearLog = (k: string) => { const log = { ...st.log }; delete log[k]; put({ ...st, log }); };
export const doneOf = (s: State, k: string, it: Item) => s.done[k]?.[it.id] || (sampleLog(k) ? it.drills.map((_, i) => i) : []);
export const isDone = (s: State, k: string, it: Item) => doneOf(s, k, it).length >= it.drills.length;
export const setDone = (k: string, it: Item, list: number[]) => put({ ...st, done: { ...st.done, [k]: { ...st.done[k], [it.id]: list } } });
export const toggle = (k: string, it: Item, i: number) => { const c = doneOf(st, k, it); setDone(k, it, c.includes(i) ? c.filter(x => x !== i) : [...c, i]); };
export const toggleAll = (k: string, it: Item) => setDone(k, it, isDone(st, k, it) ? [] : it.drills.map((_, i) => i));
export const progress = (s: State, k: string) => { const l = items(k); return { done: l.reduce((n, i) => n + doneOf(s, k, i).length, 0), all: l.reduce((n, i) => n + i.drills.length, 0) }; };

// ---- motion ----
export const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
let lenis: Lenis | null = null;
export function useLenis() {
  useEffect(() => {
    if (still()) return;
    const l = (lenis = new Lenis({ lerp: 0.12, prevent: n => !!n.closest?.('[data-lenis-prevent]') }));
    const tick = (t: number) => l.raf(t * 1000);
    l.on('scroll', ScrollTrigger.update); gsap.ticker.add(tick); gsap.ticker.lagSmoothing(0);
    return () => { gsap.ticker.remove(tick); l.destroy(); lenis = null; };
  }, []);
}
export const lock = (on: boolean) => { on ? lenis?.stop() : lenis?.start(); document.documentElement.style.overflow = on ? 'hidden' : ''; };
export const goTo = (to: string | number, offset = 0) => {
  if (lenis) return lenis.scrollTo(to, { offset, duration: 0.9 });
  typeof to === 'number' ? scrollTo(0, to) : document.querySelector(to)?.scrollIntoView();
};

// ---- small shared parts ----
export function TeamLogo({ g, size = 48 }: { g: (typeof games)[0]; size?: number }) {
  if (g.opp === 'Spring Arbor') return <img src="img/arbor.webp" alt="" width={size} height={size} style={{ objectFit: 'contain' }} />;
  if (g.lg == null) return <span className="logo-none" style={{ width: size, height: size }} aria-hidden="true">WHAC</span>;
  return <span aria-hidden="true" style={{ display: 'block', flex: 'none', width: size, height: size, background: 'url(img/logos.webp) no-repeat', backgroundSize: `${size * 6}px ${size * 3}px`, backgroundPosition: `${-(g.lg % 6) * size}px ${-Math.floor(g.lg / 6) * size}px` }} />;
}
export const Play = () => <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><path d="M2 1l9 5-9 5z" fill="currentColor" /></svg>;
export const Video = ({ d, children }: { d: string[]; children?: any }) => (d[2] ? <a className="video" href={d[2]} target="_blank" rel="noopener noreferrer" aria-label={`Watch ${d[0]} on YouTube`}><Play />{children || 'Watch'}</a> : null);
export const PAIN = ['None', 'Shoulder', 'Elbow', 'Other'];
