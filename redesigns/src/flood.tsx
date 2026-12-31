import { useEffect, useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap } from 'gsap';
import RubberSegment from './bits/RubberSegment';
import WakeSlider from './bits/WakeSlider';
import SlideCommit from './bits/SlideCommit';
import Counter from './bits/Counter';
import * as c from './core';
import './flood.css';

const FIELD: Record<string, string> = { high: '#ff4d52', mod: '#ffb21a', light: '#23c37c', none: '#8db8ff', off: '#8db8ff' };
const PITCH = ['#ff4d52', '#ffb21a', '#8db8ff', '#23c37c'];
const TABS = [{ value: 'today', label: 'Today' }, { value: 'week', label: 'Week' }, { value: 'games', label: 'Games' }, { value: 'grips', label: 'Grips' }];
// Short words run wide, long words run condensed, so the day always fills the screen.
const Big = ({ t, as: T = 'h1' }: { t: string; as?: any }) => { const w = Math.max(...t.split(' ').map(x => x.length)); return <T className={`big ${w > 5 ? 'slim' : ''}`} style={{ '--n': w } as any}>{t}</T>; };

export default function Flood() {
  const root = useRef<HTMLDivElement>(null);
  const [k, setK] = useState(c.TODAY), [tab, setTab] = useState('today'), [run, setRun] = useState<number | null>(null), [logging, setLogging] = useState(false);
  const s = c.useStore(), d = c.day(k), color = FIELD[d.int];
  c.useLenis();
  const wipe = (fn: () => void, col: string) => {
    if (c.still()) return fn();
    const w = root.current!.querySelector('.wipe');
    gsap.timeline().set(w, { background: col, clipPath: 'inset(100% 0 0 0)', autoAlpha: 1 }).to(w, { clipPath: 'inset(0% 0 0 0)', duration: 0.34, ease: 'power3.in' }).add(fn).add(() => c.goTo(0)).to(w, { clipPath: 'inset(0 0 100% 0)', duration: 0.42, ease: 'power3.out', delay: 0.06 }).set(w, { autoAlpha: 0 });
  };
  const go = (t: string) => t !== tab && wipe(() => { scrollTo(0, 0); setTab(t); }, t === 'today' ? color : t === 'games' ? '#8db8ff' : '#111');
  const open = (x: string) => wipe(() => { scrollTo(0, 0); setK(x); setTab('today'); }, FIELD[c.day(x).int]);
  return <div className="flood" ref={root} style={{ '--field': color } as any}>
    {tab === 'today' && <Today {...{ k, d, s, open }} start={(i: number) => setRun(i)} log={() => setLogging(true)} />}
    {tab === 'week' && <Week {...{ k, setK, s, open }} />}
    {tab === 'games' && <Games />}
    {tab === 'grips' && <Grips />}
    <div className="wipe" aria-hidden="true" />
    <nav className="tabs" aria-label="Sections"><RubberSegment items={TABS} value={tab} onChange={go} size="lg" radius={16} trackColor="#111" thumbColor={tab === 'games' ? '#8db8ff' : color} textColor="#d9d9d9" activeTextColor="#111" equalSlots aria-label="Sections" /></nav>
    {run !== null && <Session k={k} from={run} color={color} close={() => setRun(null)} finish={() => { setRun(null); setLogging(true); }} />}
    {logging && <LogSheet k={k} d={d} s={s} close={() => setLogging(false)} />}
  </div>;
}

function Today({ k, d, s, open, start, log }: any) {
  const ref = useRef<HTMLElement>(null), list = c.items(k), r = c.rx(d), pr = c.progress(s, k), lg = c.logOf(s, k), mine = lg && !lg.sample;
  const flat = list.flatMap(it => it.drills.map((_, i) => ({ it, i }))), at = flat.findIndex(x => !c.doneOf(s, k, x.it).includes(x.i));
  useGSAP(() => { if (c.still()) return;
    gsap.from('.big', { yPercent: 18, scaleY: 0.4, transformOrigin: '50% 100%', duration: 0.7, ease: 'power4.out' });
    gsap.fromTo('.ball', { rotate: -9, yPercent: 5 }, { rotate: 0, yPercent: 0, duration: 1.1, ease: 'power3.out' });
    gsap.to('.ball', { yPercent: -14, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  }, { scope: ref, dependencies: [k] });
  return <main ref={ref}>
    <section className="hero">
      <img className="ball" src="img/fb886f88.jpg" alt="" />
      <div className="day"><button onClick={() => open(c.add(k, -1))} aria-label="Day before">‹</button><p>{k === c.TODAY ? 'Today, ' : ''}{c.fmt(k, { weekday: 'long', month: 'short', day: 'numeric' })}</p><button onClick={() => open(c.add(k, 1))} aria-label="Day after">›</button></div>
      <Big t={d.label} />
      <div className="facts">{c.throws(d) ? <p><b>{d.pc ? `${d.pc} pitches` : r.vol}</b> out to <b>{r.dist.replace(/'/g, '′')}</b> at <b>{r.rpe}</b></p> : null}<p className="why">{d.why}</p></div>
      {list.length > 0 && <div className="act"><button className="start" onClick={() => at < 0 ? log() : start(at)}>{at < 0 ? (mine ? 'Edit my log' : 'Log the day') : pr.done ? 'Keep going' : 'Start'}</button><p>{at < 0 ? 'Every drill done' : `${pr.all - pr.done} drills left`}</p></div>}
    </section>
    {list.length > 0 && <section className="plan"><h2>The whole day</h2>
      <ol>{list.map(it => { const dn = c.doneOf(s, k, it).length; return <li key={it.id} className={it.phase}><button onClick={() => start(flat.findIndex(x => x.it.id === it.id))}><i style={{ width: `${100 * dn / it.drills.length}%` }} /><strong>{it.id}</strong><span>{it.id === 'Throw' ? it.drills[0][1] : dn === it.drills.length ? 'Done' : `${dn} of ${it.drills.length}`}</span></button></li>; })}</ol>
      {k <= c.TODAY && <button className="start alt" onClick={log}>{mine ? `Logged. Arm ${lg.arm}, ${lg.t} throws` : 'Skip to the log'}</button>}
    </section>}
  </main>;
}

function Week({ k, setK, s, open }: any) {
  const ref = useRef<HTMLElement>(null), w = c.week(k);
  useGSAP(() => { if (!c.still()) gsap.from('.bars button', { scaleX: 0, transformOrigin: '0 50%', stagger: 0.045, duration: 0.55, ease: 'power4.out', delay: 0.3 }); }, { scope: ref, dependencies: [w[0]] });
  return <main ref={ref} className="weekv"><div className="day"><button onClick={() => setK(c.add(k, -7))} aria-label="Week before">‹</button><h1>{c.fmt(w[0], { month: 'short', day: 'numeric' })} to {c.fmt(w[6], { month: 'short', day: 'numeric' })}</h1><button onClick={() => setK(c.add(k, 7))} aria-label="Week after">›</button></div>
    <div className="bars">{w.map(x => { const y = c.day(x), g = c.games.find(q => q.d <= x && (q.e || q.d) >= x), l = c.logOf(s, x); return <button key={x} style={{ background: FIELD[y.int], flexGrow: { high: 3, mod: 2.2, light: 1.5 }[y.int as string] || 1 }} onClick={() => open(x)}>
      <span>{c.fmt(x, { weekday: 'short' })} {c.parse(x).getDate()}{x === c.TODAY ? ', today' : ''}</span><strong>{y.label}</strong><em>{g ? `${g.at === 'away' ? 'at ' : 'vs '}${g.opp}` : l ? `Arm ${l.arm}` : y.pc ? `${y.pc} pitches` : c.throws(y) ? c.rx(y).rpe : ''}</em></button>; })}</div></main>;
}

function Games() {
  const g = c.nextGame;
  return <main className="games"><section className="nx"><p>{c.gameDate(g)}, {c.place(g).toLowerCase()}</p><Big t={g.opp} /><div className="days"><Counter value={Math.max(0, c.until(g.d))} fontSize="clamp(120px,34vw,300px)" fontWeight={900} textColor="#111" gap={0} padding={0} intro /><span>days</span></div></section>
    <ul>{c.games.filter(x => x !== g).map(x => <li key={x.d}><c.TeamLogo g={x} size={44} /><strong>{x.opp}</strong><span>{c.gameDate(x)}<br />{c.place(x)}</span></li>)}</ul></main>;
}

function Grips() {
  return <main className="grips"><h1 className="sr">Grips</h1>{c.grips.map((g, i) => <section key={g.t} style={{ background: PITCH[i % 4] }}><img src={`img/${g.img}.jpg`} alt={`${g.n} grip`} /><div><Big t={g.n} as="h2" /><p>{g.cue}</p></div></section>)}</main>;
}

function Session({ k, from, color, close, finish }: any) {
  const ref = useRef<HTMLDivElement>(null), list = c.items(k), flat = list.flatMap(it => it.drills.map((x, i) => ({ it, x, i })));
  const [n, setN] = useState(Math.max(0, from)), prev = useRef(n), s = c.useStore();
  const cur = flat[n], old = flat[prev.current], shade = (i: number) => (list.indexOf(flat[i].it) % 2 ? '#fff0' : '#0000001c');
  useEffect(() => { c.lock(true); ref.current?.focus(); const f = (e: KeyboardEvent) => e.key === 'Escape' && close(); addEventListener('keydown', f); return () => { c.lock(false); removeEventListener('keydown', f); }; }, []);
  useGSAP(() => { const dir = n >= prev.current ? 1 : -1; if (c.still() || n === prev.current) { prev.current = n; return; }
    gsap.fromTo('.now', { yPercent: 100 * dir }, { yPercent: 0, duration: 0.42, ease: 'power3.out' });
    gsap.fromTo('.old', { yPercent: 0 }, { yPercent: -24 * dir, duration: 0.42, ease: 'power3.out' });
    prev.current = n; }, { scope: ref, dependencies: [n] });
  const step = () => { if (!c.doneOf(s, k, cur.it).includes(cur.i)) c.toggle(k, cur.it, cur.i); n + 1 < flat.length ? setN(n + 1) : finish(); };
  const panel = (f: any, i: number, cls: string) => { const t = c.secs(f.x[1]), last = f.i + 1 === f.it.drills.length; return <div key={cls + i} className={`panel ${cls}`} aria-hidden={cls === 'old' || undefined} style={{ background: `linear-gradient(${shade(i)},${shade(i)}),${color}` }}>
    <p className="in">{f.it.phase === 'Throw' ? 'Time to throw' : `${f.it.id}, ${f.i + 1} of ${f.it.drills.length}`}</p>
    <h2 className={f.x[0].length > 20 ? 'long' : ''}>{f.x[0]}</h2><p className="reps">{f.x[1]}</p>
    {/Tidal Tank/.test(f.x[1]) && <p className="tip">Do every rep both righty and lefty.</p>}
    {f.it.phase === 'Throw' && <p className="tip">{f.it.why}</p>}
    <div className="tools">{t > 0 && <Timer key={i} n={t} />}<c.Video d={f.x}>Watch it</c.Video></div>
    <p className="then">{last ? (flat[i + 1] ? `Next up: ${flat[i + 1].it.id}` : 'Last one') : `Then ${f.it.drills[f.i + 1][0]}`}</p></div>; };
  return <div className="session" ref={ref} role="dialog" aria-modal="true" aria-label="Workout" tabIndex={-1} style={{ background: color }}>
    {old !== cur && panel(old, prev.current, 'old')}{panel(cur, n, 'now')}
    <div className="bar"><div>{list.map(it => <i key={it.id}><b style={{ width: `${100 * c.doneOf(s, k, it).length / it.drills.length}%` }} /></i>)}</div><button onClick={close}>Close</button></div>
    <div className="foot"><button disabled={!n} onClick={() => setN(n - 1)}>Back</button><button className="start" onClick={step}>{n + 1 === flat.length ? 'Finish' : 'Done'}</button></div>
  </div>;
}
function Timer({ n }: { n: number }) {
  const [left, set] = useState<number | null>(null);
  useEffect(() => { if (!left) return; const t = setTimeout(() => { set(left - 1); if (left === 1) navigator.vibrate?.([120, 60, 120]); }, 1000); return () => clearTimeout(t); }, [left]);
  return <button className="timer" onClick={() => set(left ? null : n)}><i style={{ scale: `${left === null ? 0 : 1 - left / n} 1` }} /><span>{left === null ? `Start ${n}s timer` : left ? `${left}s, tap to stop` : 'Time'}</span></button>;
}

function LogSheet({ k, d, s, close }: any) {
  const was = c.logOf(s, k), mine = was && !was.sample ? was : null, ref = useRef<HTMLDivElement>(null);
  const [f, set] = useState<c.Log>(mine || { t: c.planned(d), arm: 8, pain: 'None', n: '' }), up = (p: any) => set(o => ({ ...o, ...p }));
  useEffect(() => { c.lock(true); ref.current?.focus(); const e = (x: KeyboardEvent) => x.key === 'Escape' && close(); addEventListener('keydown', e); return () => { c.lock(false); removeEventListener('keydown', e); }; }, []);
  useGSAP(() => { if (!c.still()) gsap.from(ref.current, { yPercent: 100, duration: 0.45, ease: 'power3.out' }); });
  const word = ['', 'Really sore', 'Very sore', 'Sore', 'Tight', 'OK', 'OK', 'Good', 'Good', 'Great', 'Great'][f.arm!];
  return <div className="session logs" ref={ref} role="dialog" aria-modal="true" aria-label="Log the day" tabIndex={-1} data-lenis-prevent>
    <div className="bar"><p>{c.fmt(k, { weekday: 'long', month: 'short', day: 'numeric' })}</p><button onClick={close}>Close</button></div>
    <h2>How’s the arm?</h2>
    <div className="arm"><Counter value={f.arm!} fontSize={96} fontWeight={900} textColor="#111" gap={0} padding={0} /><strong>{word}</strong></div>
    <WakeSlider value={f.arm} min={1} max={10} step={1} bars={30} height={72} restHeight={26} fillColor="#111" trackColor="#0003" ariaLabel="Arm feel from 1 to 10" onChange={v => up({ arm: Math.round(v) })} />
    <div className="two"><div><h3>Throws</h3><div className="stp"><button aria-label="5 fewer throws" onClick={() => up({ t: Math.max(0, f.t! - 5) })}>−</button><Counter value={f.t!} fontSize={52} fontWeight={900} textColor="#111" gap={0} padding={0} /><button aria-label="5 more throws" onClick={() => up({ t: Math.min(300, f.t! + 5) })}>+</button></div></div>
      <div><h3>Pain</h3><div className="opts">{c.PAIN.map(p => <button key={p} aria-pressed={f.pain === p} onClick={() => up({ pain: p })}>{p}</button>)}</div></div></div>
    <label>Note for coach<textarea id="f-note" rows={2} value={f.n} onChange={e => up({ n: e.target.value })} /></label>
    <SlideCommit label="Slide to save" doneLabel="Saved" trackColor="#111" handleColor={FIELD[d.int]} successColor="#111" width={Math.min(innerWidth - 40, 520)} height={68} radius={18} onConfirm={() => { c.saveLog(k, f); }} onDone={() => setTimeout(close, 500)} />
  </div>;
}
