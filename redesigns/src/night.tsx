import { useMemo, useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap } from 'gsap';
import LightRays from './bits/LightRays';
import SplitFlapText from './bits/SplitFlapText';
import SpringCheck from './bits/SpringCheck';
import HoldButton from './bits/HoldButton';
import CountUp from './bits/CountUp';
import * as c from './core';
import './night.css';

const Bank = ({ x }: { x: number }) => <g transform={`translate(${x} 0)`}>
  <path d="M-3 60h6l5 330h-16z" fill="#0b1930" />
  <rect x="-46" y="6" width="92" height="58" rx="4" fill="#13294d" />
  {Array.from({ length: 15 }, (_, i) => <circle key={i} className="bulb" cx={-36 + (i % 5) * 18} cy={16 + Math.floor(i / 5) * 19} r="7" fill="#fffbe9" />)}
</g>;

export default function Night() {
  const root = useRef<HTMLDivElement>(null);
  const [k, setK] = useState(c.TODAY);
  const [open, setOpen] = useState<string | null>(null);
  const s = c.useStore();
  c.useLenis();
  const d = c.day(k), list = useMemo(() => c.items(k), [k]), pr = c.progress(s, k), log = c.logOf(s, k), r = c.rx(d);
  const next = list.find(i => !c.isDone(s, k, i));

  useGSAP(() => {
    if (c.still()) return;
    gsap.from('.bulb', { opacity: 0.08, duration: 0.05, stagger: { each: 0.045, from: 'random' }, delay: 0.15 });
    gsap.from('.board', { y: 26, duration: 0.9, ease: 'power3.out' });
    const t = { trigger: '.park', start: 'top top', end: 'bottom top', scrub: true };
    gsap.to('.towers', { yPercent: 26, ease: 'none', scrollTrigger: t });
    gsap.to('.field', { yPercent: -10, ease: 'none', scrollTrigger: t });
    gsap.utils.toArray<HTMLElement>('.shot img').forEach(e => gsap.fromTo(e, { xPercent: -5 }, { xPercent: 5, ease: 'none', scrollTrigger: { trigger: e, start: 'top bottom', end: 'bottom top', scrub: true } }));
  }, { scope: root });
  useGSAP(() => { if (!c.still()) gsap.fromTo('.lineup > li', { x: -18, opacity: 0.3 }, { x: 0, opacity: 1, stagger: 0.05, duration: 0.45, ease: 'power2.out' }); }, { scope: root, dependencies: [k] });

  return <div className="night" ref={root}>
    <header className="park" id="n-today">
      <div className="rays" aria-hidden="true"><LightRays raysOrigin="top-center" raysColor="#fff3d6" lightSpread={1.3} rayLength={1.6} intensity={0.75} raysSpeed={0.4} followMouse={false} opacity={0.75} /></div>
      <svg className="towers" viewBox="0 0 800 400" preserveAspectRatio="xMidYMin slice" aria-hidden="true"><Bank x={290} /><Bank x={510} /><Bank x={60} /><Bank x={740} /></svg>
      <section className="board" aria-label="Scoreboard">
        <div className="top"><img src="img/cu.svg" alt="Cleary University" width="64" height="37" /><p>{k === c.TODAY ? 'Today, ' : ''}{c.fmt(k, { weekday: 'long', month: 'short', day: 'numeric' })}</p></div>
        <h1><span className="sr">{d.label} day</span><span aria-hidden="true"><SplitFlapText text={d.label.toUpperCase()} loop={false} padTo={Math.max(7, d.label.length)} align="center" fontSize="clamp(30px, 10vw, 78px)" gap={3} tileRadius={3} tileColor="#06152c" textColor="#fff3d6" flipsPerChar={5} stagger={0.05} /></span></h1>
        {c.throws(d) ? <dl className="figs">
          <div><dt>Effort</dt><dd>{r.rpe}</dd></div><div><dt>Distance</dt><dd>{r.dist.replace(/'/g, '′')}</dd></div><div><dt>{d.pc ? 'Pitches' : 'Throws'}</dt><dd>{d.pc || r.vol.replace(' throws', '')}</dd></div>
        </dl> : <p className="rest">{d.why}</p>}
        <div className="week" role="group" aria-label="Pick a day">
          <button className="arrow" onClick={() => setK(c.add(k, -7))} aria-label="Week before">‹</button>
          {c.week(k).map(x => { const y = c.day(x), l = c.logOf(s, x); return <button key={x} className={`inn ${y.int}`} aria-pressed={x === k} aria-label={`${c.fmt(x, { weekday: 'long', month: 'long', day: 'numeric' })}, ${y.label}${l ? `, ${l.t ?? 0} throws logged` : ''}`} onClick={() => setK(x)}>
            <span>{c.fmt(x, { weekday: 'short' })}</span><b>{l ? l.t ?? 0 : c.throws(y) ? '–' : '0'}</b><i /></button>; })}
          <button className="arrow" onClick={() => setK(c.add(k, 7))} aria-label="Week after">›</button>
        </div>
        <p className="cap">Throws per day. {(['high', 'mod', 'light'] as const).map(x => <span key={x} className={x}><i />{{ high: 'High', mod: 'Moderate', light: 'Light' }[x]}</span>)}</p>
      </section>
      <div className="field" aria-hidden="true"><svg viewBox="0 0 1200 260" preserveAspectRatio="xMidYMax slice">
        <path d="M0 40Q600-6 1200 40V260H0z" fill="#0e2c5a" /><path d="M0 40Q600-6 1200 40v9Q600 3 0 49z" fill="#e8c35a" />
        <path d="M0 118Q600 70 1200 118V260H0z" fill="#1c4a34" />{[0, 1, 2, 3, 4, 5, 6].map(i => <path key={i} d={`M${600 + (i - 3) * 60} 92 L${600 + (i - 3) * 330} 260h165L${630 + (i - 3) * 60} 92z`} fill="#225a3e" />)}
        <path d="M430 260Q600 176 770 260z" fill="#8a4f31" /><rect x="568" y="226" width="64" height="8" rx="2" fill="#f6efdf" />
      </svg></div>
      <div className="wall"><p>{pr.all ? (pr.done === pr.all ? 'Every drill is done.' : `${pr.done} of ${pr.all} drills done`) : 'No work today'}</p>
        {next ? <button className="go" onClick={() => { setOpen(next.id); setTimeout(() => c.goTo('#n-work', -8), 30); }}>{pr.done ? 'Keep going' : 'Start warm-up'}</button> : <button className="go" onClick={() => c.goTo('#n-log')}>{log && !log.sample ? 'See my log' : 'Log the day'}</button>}</div>
    </header>

    <section className="band work" id="n-work">
      <div className="lead"><h2>{!list.length ? 'Day off' : k === c.TODAY ? 'Today’s lineup' : `${c.fmt(k, { weekday: 'long' })}’s lineup`}</h2><p>{d.why}</p></div>
      <ol className="lineup">{list.map((it, n) => { const dn = c.doneOf(s, k, it), full = dn.length >= it.drills.length, op = open === it.id;
        return <li key={it.id} className={`${full ? 'full' : ''} ${it.phase}`}>
          <div className="row"><button className="name" aria-expanded={op} onClick={() => setOpen(op ? null : it.id)}><b>{n + 1}</b><span><strong>{it.id === 'Throw' ? it.drills[0][0] : it.id}</strong><small>{it.id === 'Throw' ? it.drills[0][1] : `${it.drills.length} drills${it.need.length ? `. ${it.need.slice(0, 2).join(', ')}` : ''}`}</small></span></button>
            <button className="stat" aria-pressed={full} aria-label={`Mark all of ${it.id} ${full ? 'not done' : 'done'}`} onClick={() => c.toggleAll(k, it)}><span>{dn.length}<em>/{it.drills.length}</em></span></button></div>
          {op && <div className="drills"><p>{it.why}</p>{it.drills.map((x, i) => <div className="drill" key={x[0]}>
            <SpringCheck key={`${k}${dn.includes(i)}`} checked={dn.includes(i)} onChange={() => c.toggle(k, it, i)} label={x[0]} color="#fff3d6" fillColor="#d3123f" checkColor="#fff" boxSize={30} boxRadius={4} fontSize={18} />
            <span className="reps">{x[1]}</span><c.Video d={x} /></div>)}</div>}
        </li>; })}</ol>
    </section>

    <Post key={k} k={k} log={log} d={d} />

    <section className="band season" id="n-games">
      <div className="next"><p>Next game</p><h2>{c.nextGame.at === 'away' ? 'at ' : ''}{c.nextGame.opp}</h2><div className="count"><CountUp to={Math.max(0, c.until(c.nextGame.d))} duration={1.2} className="n" /><span>days away<br />{c.gameDate(c.nextGame)}</span></div></div>
      <ul className="oot">{c.games.map(g => <li key={g.d} className={g === c.nextGame ? 'is' : ''}><c.TeamLogo g={g} size={40} /><b>{g.opp}</b><span>{c.place(g)}</span><time>{c.gameDate(g)}</time></li>)}</ul>
    </section>

    <section className="band pitches" id="n-grips"><h2>Grips</h2>
      <div className="reel" data-lenis-prevent tabIndex={0} aria-label="Grips, scroll sideways">{c.grips.map(g => <figure key={g.t}><div className="shot"><img src={`img/${g.img}.jpg`} alt={`${g.n} grip`} loading="lazy" /></div><figcaption><h3>{g.n}</h3><p>{g.cue}</p></figcaption></figure>)}</div>
    </section>
    <nav className="dock" aria-label="Sections">{[['today', 'Board'], ['work', 'Lineup'], ['log', 'Log'], ['games', 'Games'], ['grips', 'Grips']].map(x => <button key={x[0]} onClick={() => c.goTo(`#n-${x[0]}`)}>{x[1]}</button>)}</nav>
  </div>;
}

function Post({ k, log, d }: { k: string; log?: c.Log; d: c.Day }) {
  const mine = log && !log.sample ? log : undefined;
  const [f, set] = useState<c.Log>(mine || { t: c.planned(d), arm: 8, pain: 'None', n: '' });
  const up = (p: Partial<c.Log>) => set({ ...f, ...p });
  const future = k > c.TODAY;
  return <section className="band post" id="n-log"><div className="lead"><h2>{future ? 'Not played yet' : mine ? 'Final' : 'How did it go?'}</h2>
    <p>{future ? 'You can log this day once it gets here.' : mine ? `Logged ${mine.t} throws, arm ${mine.arm} out of 10${mine.pain !== 'None' ? `, ${mine.pain!.toLowerCase()} pain` : ''}.` : 'Set your arm and your throws, then hold the button to post it to the board.'}</p></div>
    {!future && <div className="form">
      <fieldset><legend>Arm feel <b>{f.arm}</b></legend><div className="bulbs">{Array.from({ length: 10 }, (_, i) => <button key={i} className={i < f.arm! ? 'lit' : ''} aria-pressed={f.arm === i + 1} aria-label={`${i + 1} out of 10`} onClick={() => up({ arm: i + 1 })} />)}</div><p className="ends"><span>Really sore</span><span>Great</span></p></fieldset>
      <fieldset><legend>Throws</legend><div className="step"><button aria-label="5 fewer throws" onClick={() => up({ t: Math.max(0, f.t! - 5) })}>−</button><input id="n-throws" aria-label="Throws" inputMode="numeric" value={f.t} onChange={e => up({ t: Math.min(300, +e.target.value.replace(/\D/g, '') || 0) })} /><button aria-label="5 more throws" onClick={() => up({ t: f.t! + 5 })}>+</button></div></fieldset>
      <fieldset><legend>Pain</legend><div className="opts">{c.PAIN.map(p => <button key={p} aria-pressed={f.pain === p} onClick={() => up({ pain: p })}>{p}</button>)}</div></fieldset>
      <label className="note">Note for coach<textarea id="n-note" rows={2} value={f.n} onChange={e => up({ n: e.target.value })} /></label>
      <div className="hold"><HoldButton holdTime={900} radius={4} size="lg" backgroundColor="#d3123f" fillColor="#fff3d6" textColor="#fff" fillTextColor="#0a2146" doneLabel="On the board" glow={false} resetAfter={1600} onHold={() => { c.saveLog(k, f); setTimeout(() => c.goTo('#n-today'), 900); }}>{mine ? 'Hold to update' : 'Hold to post it'}</HoldButton></div>
    </div>}</section>;
}
