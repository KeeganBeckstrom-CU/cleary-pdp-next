import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import SplitText from './bits/SplitText';
import SpringCheck from './bits/SpringCheck';
import CometDial from './bits/CometDial';
import FlipCard from './bits/FlipCard';
import * as c from './core';
import './seam.css';

type St = { d: string; y: number; at: number };
const NS = 'http://www.w3.org/2000/svg';
const pathOf = (d: string) => { const p = document.createElementNS(NS, 'path'); p.setAttribute('d', d); return p; };
// Turns any curve into baseball stitching: a pair of slanted threads every few pixels.
function sew(d: string, gap = 15, a = 4, b = 14, lean = 6): St[] {
  const p = pathOf(d), L = p.getTotalLength(), out: St[] = [];
  for (let l = gap / 2; l < L; l += gap) {
    const q = p.getPointAtLength(l), r = p.getPointAtLength(Math.min(L, l + 1)), z = p.getPointAtLength(Math.max(0, l - 1));
    const h = Math.hypot(r.x - z.x, r.y - z.y) || 1, tx = (r.x - z.x) / h, ty = (r.y - z.y) / h;
    const s = (m: number) => `M${(q.x - ty * m * a).toFixed(1)} ${(q.y + tx * m * a).toFixed(1)}L${(q.x - ty * m * b - tx * lean).toFixed(1)} ${(q.y + tx * m * b - ty * lean).toFixed(1)}`;
    out.push({ d: s(1) + s(-1), y: q.y, at: l / L });
  }
  return out;
}
const LEFT = 'M62 60C124 128 124 272 62 340', RIGHT = 'M338 60C276 128 276 272 338 340';
const marks = (d: c.Day) => ({ high: 3, mod: 2, light: 1 } as any)[d.int] || 0;

export default function Seam() {
  const root = useRef<HTMLDivElement>(null), [k, setK] = useState(c.TODAY), [open, setOpen] = useState<string | null>(null);
  const s = c.useStore(), d = c.day(k), list = useMemo(() => c.items(k), [k]), r = c.rx(d), pr = c.progress(s, k), log = c.logOf(s, k);
  const sides = useMemo(() => [...sew(LEFT, 13, 3, 13, 7), ...sew(RIGHT, 13, 3, 13, 7)], []);
  const next = list.find(i => !c.isDone(s, k, i));
  c.useLenis();
  useGSAP(() => { if (c.still()) return;
    gsap.from('.ball .st', { opacity: 0, duration: 0.1, stagger: 0.012, delay: 0.1 });
    gsap.to('.ball', { rotate: 14, yPercent: 16, ease: 'none', scrollTrigger: { trigger: '.top', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.from('.patch', { scale: 0.86, stagger: 0.03, duration: 0.5, ease: 'back.out(2)', scrollTrigger: { trigger: '.patches', start: 'top 88%' } });
  }, { scope: root });
  const [first, ...rest] = d.label === 'Pen/Live' ? ['Pen', 'and live'] : /^(Light|Moderate|Live|Off)$/.test(d.label) ? [d.label, 'day'] : [d.label.replace('Marty’s ', ''), ''];
  return <div className="seam" ref={root}>
    <header className="top" id="s-top">
      <div className="ball"><svg viewBox="0 0 400 400" aria-hidden="true"><defs><radialGradient id="hide" cx=".36" cy=".28" r=".85"><stop offset="0" stopColor="#c02a4b" /><stop offset=".55" stopColor="#8f1534" /><stop offset="1" stopColor="#4a0a1d" /></radialGradient></defs>
        <circle cx="200" cy="200" r="196" fill="url(#hide)" /><g fill="none" stroke="#4a0a1d" strokeWidth="3"><path d={LEFT} /><path d={RIGHT} /></g><g stroke="#ead8b7" strokeWidth="4" strokeLinecap="round" fill="none">{sides.map((x, i) => <path key={i} className="st" d={x.d} />)}</g></svg></div>
      <div className="stamp"><p>{k === c.TODAY ? 'Today' : c.fmt(k, { weekday: 'long' })}</p>
        <h1 className={first.length > 6 ? 'sm' : ''} key={k}><SplitText text={first} tag="span" splitType="chars" trigger="load" effect="pop" delay={35} duration={0.5} />{rest[0] && <span>{rest[0]}</span>}</h1>
        <p>{c.fmt(k, { month: 'long', day: 'numeric' })}</p></div>
      <div className="under">{c.throws(d) && <p className="rx">{d.pc ? `${d.pc} pitches` : r.vol}, {r.dist.replace(/'/g, '′')}, {r.rpe} effort</p>}<p>{d.why}</p></div>
    </header>

    <nav className="days" aria-label="Pick a day"><button onClick={() => setK(c.add(k, -7))} aria-label="Week before">‹</button>{c.week(k).map(x => { const y = c.day(x); return <button key={x} aria-pressed={x === k} onClick={() => { setK(x); setOpen(null); }} aria-label={`${c.fmt(x, { weekday: 'long', month: 'long', day: 'numeric' })}, ${y.label}`}><span>{c.fmt(x, { weekday: 'narrow' })}</span><b>{c.parse(x).getDate()}</b><i>{Array.from({ length: marks(y) }, (_, i) => <u key={i} />)}</i></button>; })}<button onClick={() => setK(c.add(k, 7))} aria-label="Week after">›</button></nav>
    <p className="key">Stitches show how hard the day is: one is light, three is high.</p>

    {list.length > 0 ? <Trail key={k} {...{ k, list, s, open, setOpen, next }} /> : <p className="none">Nothing to sew today. Rest up.</p>}
    <LogBox key={`l${k}`} k={k} d={d} log={log} pr={pr} />

    <section className="gm" id="s-games"><h2>Season</h2><p className="nx"><b>{Math.max(0, c.until(c.nextGame.d))}</b> days until {c.nextGame.opp}</p>
      <ul className="patches">{c.games.map(g => <li key={g.d} className={`patch ${g.at} ${g === c.nextGame ? 'is' : ''}`}><c.TeamLogo g={g} size={58} /><strong>{g.opp}</strong><span>{c.gameDate(g)}</span><span>{c.place(g)}</span></li>)}</ul></section>
    <Cards />
    <nav className="tag" aria-label="Sections">{[['top', 'Today'], ['work', 'Work'], ['log', 'Log'], ['games', 'Season'], ['grips', 'Grips']].map(x => <button key={x[0]} onClick={() => c.goTo(`#s-${x[0]}`, x[0] === 'top' ? -60 : 0)}>{x[1]}</button>)}</nav>
  </div>;
}

function Trail({ k, list, s, open, setOpen, next }: any) {
  const box = useRef<HTMLElement>(null), rider = useRef<SVGGElement>(null), [g, setG] = useState<{ d: string; st: (St & { seg: number; u: number })[]; h: number; w: number } | null>(null);
  useLayoutEffect(() => {
    const el = box.current!; let last = '';
    const draw = () => { // the seam runs through every marker, wherever the layout puts it
      const o = el.getBoundingClientRect(), pts = [...el.querySelectorAll('.pin')].map(p => { const b = p.getBoundingClientRect(); return [b.left - o.left + b.width / 2, b.top - o.top + b.height / 2]; });
      const wide = innerWidth >= 820, end = [pts[pts.length - 1][0], o.height]; const all = [[pts[0][0], 0], ...pts, end];
      const d = all.slice(1).reduce((t, p, i) => { const q = all[i], m = (p[1] - q[1]) / 2, sway = wide ? 0 : (i % 2 ? 12 : -12); return `${t}C${q[0] + sway} ${q[1] + m} ${p[0] + sway} ${p[1] - m} ${p[0]} ${p[1]}`; }, `M${all[0][0]} ${all[0][1]}`);
      if (d === last) return; last = d;
      const ys = pts.map(p => p[1]);
      const st = sew(d, wide ? 16 : 14, 4, wide ? 15 : 12).map(x => { let seg = -1; while (seg + 1 < ys.length && ys[seg + 1] <= x.y) seg++; const a = ys[seg] ?? 0, b = ys[seg + 1] ?? o.height; return { ...x, seg, u: (x.y - a) / (b - a || 1) }; });
      setG({ d, st, h: o.height, w: o.width });
    };
    draw(); const ro = new ResizeObserver(draw); ro.observe(el); document.fonts?.ready.then(draw); return () => ro.disconnect();
  }, []);
  useGSAP(() => { if (!g) return; const p = pathOf(g.d), L = p.getTotalLength();
    const place = (y: number) => { let a = 0, b = L; for (let i = 0; i < 14; i++) { const m = (a + b) / 2; p.getPointAtLength(m).y < y ? (a = m) : (b = m); } const q = p.getPointAtLength(a); gsap.set(rider.current, { x: q.x, y: q.y, rotation: a * 1.6, svgOrigin: '0 0' }); };
    const t = ScrollTrigger.create({ trigger: box.current, start: 'top 55%', end: 'bottom 55%', onUpdate: x => place(x.progress * g.h), onRefresh: x => place(x.progress * g.h) });
    place(t.progress * g.h); ScrollTrigger.refresh(); return () => t.kill(); }, { dependencies: [g] });
  const part = list.map((it: c.Item) => c.doneOf(s, k, it).length / it.drills.length);
  return <section className="trail" id="s-work" ref={box}>
    <h2 className="sr">Today’s work</h2>
    {g && <svg className="line" width={g.w} height={g.h} aria-hidden="true"><path d={g.d} className="groove" />{g.st.map((x, i) => <path key={i} d={x.d} className={x.seg < 0 || x.u <= part[x.seg] ? 'sewn' : 'hole'} style={{ transitionDelay: x.seg < 0 ? '0s' : `${(x.u * 0.45).toFixed(2)}s` }} />)}
      <g ref={rider}><circle r="17" fill="#ead8b7" /><path d="M-9-14C-2-6-2 6-9 14M9-14C2-6 2 6 9 14" fill="none" stroke="#b40839" strokeWidth="2.5" strokeDasharray="3 2.5" /></g></svg>}
    <ol>{list.map((it: c.Item, n: number) => { const dn = c.doneOf(s, k, it), full = dn.length === it.drills.length, op = open === it.id; return <li key={it.id} className={`${it.phase} ${full ? 'full' : ''} ${it === next ? 'up' : ''}`}><span className="pin" />
      <div className="tab"><div className="hd"><button aria-expanded={op} onClick={() => setOpen(op ? null : it.id)}><strong>{it.id === 'Throw' ? it.drills[0][0] : it.id}</strong><span>{it.id === 'Throw' ? it.drills[0][1] : full ? 'Sewn up' : dn.length ? `${dn.length} of ${it.drills.length} drills` : `${it.drills.length} drills`}</span></button>
        <button className="all" aria-pressed={full} aria-label={`Mark all of ${it.id} ${full ? 'not done' : 'done'}`} onClick={() => c.toggleAll(k, it)}><svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></svg></button></div>
        {op && <div className="in"><p>{it.why}{it.need.length ? ` You need: ${it.need.join(', ').toLowerCase()}.` : ''}</p>{it.drills.map((x, i) => <div className="dr" key={x[0]}><SpringCheck key={String(dn.includes(i))} checked={dn.includes(i)} onChange={() => c.toggle(k, it, i)} label={x[0]} color="#f3e6cc" fillColor="#ead8b7" checkColor="#7a1029" boxSize={30} boxRadius={15} fontSize={17} /><span>{x[1]}</span><c.Video d={x} /></div>)}</div>}
      </div></li>; })}</ol>
  </section>;
}

function LogBox({ k, d, log, pr }: any) {
  const mine = log && !log.sample ? log : null, [f, set] = useState<c.Log>(mine || { t: c.planned(d), arm: 8, pain: 'None', n: '' }), up = (p: any) => set(o => ({ ...o, ...p })), box = useRef<HTMLElement>(null);
  const word = ['', 'Really sore', 'Very sore', 'Sore', 'Tight', 'OK', 'OK', 'Good', 'Good', 'Great', 'Great'][f.arm!];
  if (k > c.TODAY) return <section className="lg" id="s-log"><h2>Log</h2><p>You can log this day once it gets here.</p></section>;
  const save = () => { c.saveLog(k, f); if (!c.still()) gsap.fromTo(box.current!.querySelector('.save rect'), { strokeDashoffset: 600 }, { strokeDashoffset: 0, duration: 0.9, ease: 'power2.inOut' }); };
  return <section className="lg" id="s-log" ref={box}><div className="hdr"><h2>{mine ? 'Tied off' : 'Tie it off'}</h2><p>{mine ? `Logged: ${mine.t} throws, arm ${mine.arm} out of 10. Change anything and save again.` : pr.all ? `${pr.done} of ${pr.all} drills done. How did your arm feel?` : 'How does your arm feel?'}</p></div>
    <div className="dial"><CometDial value={f.arm} min={1} max={10} step={1} unit="" label={`Arm feel: ${word}`} accent="#ead8b7" ink="#fff6e2" size={260} thickness={7} speed={14} onChange={v => up({ arm: Math.round(v) })} /></div>
    <div className="rest"><fieldset><legend>Throws</legend><div className="stp"><button aria-label="5 fewer throws" onClick={() => up({ t: Math.max(0, f.t! - 5) })}>−</button><input id="s-throws" aria-label="Throws" inputMode="numeric" value={f.t} onChange={e => up({ t: Math.min(300, +e.target.value.replace(/\D/g, '') || 0) })} /><button aria-label="5 more throws" onClick={() => up({ t: Math.min(300, f.t! + 5) })}>+</button></div></fieldset>
      <fieldset><legend>Pain</legend><div className="opts">{c.PAIN.map(p => <button key={p} aria-pressed={f.pain === p} onClick={() => up({ pain: p })}>{p}</button>)}</div></fieldset>
      <label>Note for coach<textarea id="s-note" rows={2} value={f.n} onChange={e => up({ n: e.target.value })} /></label>
      <button className="save" onClick={save}><svg aria-hidden="true"><rect x="7" y="7" rx="26" pathLength={600} /></svg><span>{mine ? 'Saved. Save again' : 'Save my log'}</span></button></div></section>;
}

function Cards() {
  const w = Math.min(250, (Math.min(innerWidth, 1120) - 54) / 2), h = w * 1.36;
  return <section className="gr" id="s-grips"><h2>Grips</h2><p>Tap a card to turn it over.</p><div className="cards">{c.grips.map(g => <FlipCard key={g.t} width={w} height={h} radius={12} background="#0b2a5b" color="#f3e6cc" glare={false} tiltMax={6} draggable={false} ariaLabel={`${g.n} grip card`}
    front={<div className="cf"><img src={`img/${g.img}.jpg`} alt="" loading="lazy" /><strong>{g.n}</strong></div>} back={<div className="cb"><strong>{g.n}</strong><p>{g.cue}</p></div>} />)}</div></section>;
}
