import { useEffect, useRef, useState } from 'react';
import { useTimers } from '../lib/motion.js';

const COLOR = { cmd: '#E6EDF3', muted: '#8B949E', accent: '#3FB950', ok: '#7EE787', hello: '#FFFFFF', accentBig: '#3FB950' };

/** Full-screen terminal intro. Steps come from content/site.json → "intro". */
export default function Intro({ steps, onDone }) {
  const [lines, setLines] = useState([]);
  const [opacity, setOpacity] = useState(1);
  const { later, clear } = useTimers();
  const boxRef = useRef(null);
  const finished = useRef(false);

  const finish = () => {
    if (finished.current) return;
    finished.current = true;
    clear();
    onDone();
  };

  useEffect(() => {
    boxRef.current?.focus({ preventScroll: true });
    const buf = [];
    const push = (l) => { buf.forEach((x) => { x.caret = false; }); buf.push(l); setLines(buf.map((x) => ({ ...x }))); };
    const refresh = () => setLines(buf.map((x) => ({ ...x })));

    const run = (k) => {
      if (k >= steps.length) {
        later(() => setOpacity(0), 1200);
        later(finish, 1950);
        return;
      }
      const s = steps[k];
      if (s.type === 'type') {
        const prefix = s.prefix || '';
        const l = { text: prefix, kind: s.kind, caret: true };
        push(l);
        let i = 0;
        const step = () => {
          i++;
          l.text = prefix + s.text.slice(0, i);
          refresh();
          if (i < s.text.length) later(step, 40 + Math.random() * 55);
          else later(() => run(k + 1), 420);
        };
        later(step, 350);
      } else {
        let j = 0;
        const next = () => {
          if (j >= s.lines.length) { later(() => run(k + 1), 300); return; }
          push({ ...s.lines[j++], caret: true });
          later(next, 220);
        };
        next();
      }
    };
    run(0);

    const onKey = (e) => { if (e.key === 'Escape') finish(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div ref={boxRef} tabIndex={-1} className="intro" role="dialog" aria-modal="true" aria-label="Intro" style={{ opacity }}>
      <div className="intro__lines" aria-live="polite">
        {lines.map((l, i) => (
          <div key={i} style={{ color: COLOR[l.kind] || '#E6EDF3', fontWeight: l.kind === 'hello' || l.kind === 'accentBig' ? 600 : 400 }}>
            {l.text}
            {l.caret && <span className="caret" aria-hidden="true" />}
          </div>
        ))}
      </div>
      <button type="button" className="intro__skip" onClick={finish}>skip intro →</button>
    </div>
  );
}
