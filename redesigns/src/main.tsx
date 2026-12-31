import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './base.css';
import Night from './night';
import Flood from './flood';
import Seam from './seam';
import { lock } from './core';

const DESIGNS = [['night', 'Night Game', Night], ['flood', 'Flood', Flood], ['seam', 'The Seam', Seam]] as const;
const pick = () => DESIGNS.find(d => d[0] === location.hash.slice(1)) || DESIGNS[0];

function App() {
  const [on, set] = useState(pick);
  useEffect(() => { const f = () => { lock(false); scrollTo(0, 0); set(pick()); }; addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); }, []);
  useEffect(() => { document.documentElement.dataset.design = on[0]; document.fonts?.ready.then(() => ScrollTrigger.refresh()); }, [on]);
  const Design = on[2];
  return <>
    <nav className="switch" aria-label="Choose a design">{DESIGNS.map(d => <a key={d[0]} href={`#${d[0]}`} aria-current={d === on ? 'page' : undefined}>{d[1]}</a>)}</nav>
    <Design key={on[0]} />
  </>;
}
createRoot(document.getElementById('root')!).render(<App />);
