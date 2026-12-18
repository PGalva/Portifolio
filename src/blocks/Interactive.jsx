import { useEffect, useRef, useState } from 'react';
import { Dots } from '../components/ui.jsx';
import { useTimers, useTypewriter } from '../lib/motion.js';
import { Rich } from '../lib/rich.jsx';

const pad = (i) => String(i + 1).padStart(2, '0');

/** Fade out → swap index → fade in (180 ms), like the canvas. */
function useSwap(initial = 0) {
  const [idx, setIdx] = useState(initial);
  const [swapping, setSwapping] = useState(false);
  const { later, clear } = useTimers();
  const go = (i) => {
    clear();
    setSwapping(true);
    later(() => { setIdx(i); setSwapping(false); }, 180);
  };
  return { idx, swapping, go };
}

/** Keyboard support for role="tablist": arrows / Home / End move between tabs. */
function onTabKey(e, idx, len, go, refs) {
  let next = null;
  if (e.key === 'ArrowDown' || e.key === 'ArrowRight') next = (idx + 1) % len;
  if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') next = (idx - 1 + len) % len;
  if (e.key === 'Home') next = 0;
  if (e.key === 'End') next = len - 1;
  if (next === null) return;
  e.preventDefault();
  go(next);
  refs.current[next]?.focus();
}

/* ---------- Newcomer: phone carousel + terminal that types each feature ---------- */
export function FeatureCarousel({ path = '~/features', items = [] }) {
  const { idx, swapping, go } = useSwap();
  const cur = items[idx] || {};
  const { typed, done } = useTypewriter(cur.body || '', { key: idx, enabled: !swapping });
  const tabRefs = useRef([]);
  const total = String(items.length).padStart(2, '0');
  const move = (d) => go((idx + d + items.length) % items.length);

  return (
    <div className="carousel">
      <div className="carousel__device">
        <div className="phone-frame">
          <img src={cur.src} alt={cur.alt} style={{ opacity: swapping ? 0 : 1, transform: `scale(${swapping ? 0.97 : 1})` }} />
        </div>
        <div className="carousel__controls">
          <button type="button" className="round-btn" onClick={() => move(-1)} aria-label="Previous feature">
            <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M15 6l-6 6 6 6" /></svg>
          </button>
          <div className="carousel__dots" aria-hidden="true">
            {items.map((_, i) => <span key={i} className={i === idx ? 'is-on' : ''} />)}
          </div>
          <button type="button" className="round-btn" onClick={() => move(1)} aria-label="Next feature">
            <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M9 6l6 6-6 6" /></svg>
          </button>
        </div>
      </div>

      <div className="darkterm carousel__term">
        <div className="darkterm__bar"><Dots /><span>{path}</span></div>
        <div role="tablist" aria-label="Features" aria-orientation="vertical" className="tabs tabs--vertical">
          {items.map((f, i) => (
            <button
              key={f.cmd}
              ref={(el) => { tabRefs.current[i] = el; }}
              type="button"
              role="tab"
              id={`feat-tab-${i}`}
              aria-selected={i === idx}
              aria-controls="feat-panel"
              tabIndex={i === idx ? 0 : -1}
              className={`tab ${i === idx ? 'is-on' : ''}`}
              onClick={() => { if (i !== idx) go(i); }}
              onKeyDown={(e) => onTabKey(e, idx, items.length, go, tabRefs)}
            >
              <span className="c-accent">{i === idx ? '➜' : '$'}</span> ./{f.cmd}
            </button>
          ))}
        </div>
        <div id="feat-panel" role="tabpanel" aria-labelledby={`feat-tab-${idx}`} className="darkterm__out">
          <p className="c-dim">{pad(idx)} / {total}</p>
          <p className="darkterm__title">{cur.title}</p>
          <p className="sr-only">{cur.body} Value: {cur.value}</p>
          <p className="c-soft prewrap" aria-hidden="true">{typed}<span className="caret" /></p>
          {done && !swapping && <p className="c-accent" aria-hidden="true">→ value: {cur.value}</p>}
        </div>
      </div>
    </div>
  );
}

/* ---------- Mangerco: research steps as terminal tabs ---------- */
export function TerminalTabs({ label = 'Steps', items = [] }) {
  const { idx, swapping, go } = useSwap();
  const cur = items[idx] || {};
  const { typed, done } = useTypewriter(cur.body || '', { key: idx, enabled: !swapping });
  const tabRefs = useRef([]);
  const total = String(items.length).padStart(2, '0');

  return (
    <div className="darkterm ttabs">
      <div role="tablist" aria-label={label} className="tabs tabs--row">
        {items.map((s, i) => (
          <button
            key={s.cmd}
            ref={(el) => { tabRefs.current[i] = el; }}
            type="button"
            role="tab"
            id={`tt-tab-${i}`}
            aria-selected={i === idx}
            aria-controls="tt-panel"
            tabIndex={i === idx ? 0 : -1}
            className={`tab ${i === idx ? 'is-on' : ''}`}
            onClick={() => { if (i !== idx) go(i); }}
            onKeyDown={(e) => onTabKey(e, idx, items.length, go, tabRefs)}
          >
            <span className="c-accent">{i === idx ? '➜' : '$'}</span> ./{s.cmd}
          </button>
        ))}
      </div>
      <div id="tt-panel" role="tabpanel" aria-labelledby={`tt-tab-${idx}`} className="ttabs__panel">
        <div className="ttabs__text">
          <p className="mono xsmall c-dim">{pad(idx)} / {total}</p>
          <h3 className="darkterm__title">{cur.title}</h3>
          <p className="sr-only">{cur.body} {cur.finding}</p>
          <p className="c-soft ttabs__body" aria-hidden="true">{typed}<span className="caret" /></p>
          {done && !swapping && cur.finding && <p className="mono small c-accent" aria-hidden="true">→ {cur.finding}</p>}
        </div>
        <div className="ttabs__visual" style={{ opacity: swapping ? 0 : 1 }}>
          {cur.src && <img src={cur.src} alt={cur.alt} loading="lazy" />}
          {cur.bars && (
            <div className="bars">
              {cur.bars.map((b) => (
                <div key={b.label}>
                  <div className="bars__row"><span>{b.label}</span><span className="c-orange strong">{b.value}</span></div>
                  <div className="bars__track" aria-hidden="true"><div style={{ width: b.value }} /></div>
                </div>
              ))}
              {cur.note && <p className="bars__note">{cur.note}</p>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ---------- Purr·Shop: five designers, tap to see each sketch ---------- */
export function Sketches({ items = [], hint }) {
  const [open, setOpen] = useState(null);
  const sel = items.find((d) => d.name === open);
  return (
    <>
      <div className="grid sketches" style={{ '--cols': items.length }}>
        {items.map((p) => {
          const on = open === p.name;
          return (
            <button key={p.name} type="button" className={`sketch ${on ? 'is-on' : ''}`} aria-expanded={on} aria-controls="sketch-view" onClick={() => setOpen(on ? null : p.name)}>
              <span aria-hidden="true" className="sketch__band" style={{ background: p.color }} />
              <span className="sketch__inner">
                <span className="sketch__name">{p.name}</span>
                <span className="sketch__focus">{p.focus}</span>
                <img src={p.src} alt="" loading="lazy" className="sketch__thumb" />
              </span>
            </button>
          );
        })}
      </div>
      {hint && <p className="note mono">{hint}</p>}
      <div id="sketch-view" aria-live="polite">
        {sel && (
          <figure className="sketch-view" style={{ borderColor: sel.color }}>
            <img src={sel.src} alt={sel.alt} />
            <figcaption>
              <span><strong>{sel.name}</strong> <span className="muted">— {sel.focus}</span></span>
              <button type="button" className="chipbtn" onClick={() => setOpen(null)}>close sketch</button>
            </figcaption>
          </figure>
        )}
      </div>
    </>
  );
}

/* ---------- Purr·Shop: stat button that opens an explanation dialog ---------- */
export function StatButton({ value, text, dialog = {} }) {
  const ref = useRef(null);
  const open = () => ref.current?.showModal();
  const close = () => ref.current?.close();
  useEffect(() => {
    const d = ref.current;
    const onClick = (e) => { if (e.target === d) d.close(); };
    d?.addEventListener('click', onClick);
    return () => d?.removeEventListener('click', onClick);
  }, []);
  return (
    <div className="center">
      <button type="button" className="statbtn" onClick={open} aria-haspopup="dialog">
        <span className="statbtn__value">{value}</span> {text}
      </button>
      <dialog ref={ref} className="dialog" aria-labelledby="stat-dialog-title">
        <button type="button" className="dialog__x" onClick={close} aria-label="Close">×</button>
        <p className="dialog__value">{value}</p>
        <h3 id="stat-dialog-title" className="card__title">{dialog.title}</h3>
        <p className="card__body"><Rich text={dialog.body} /></p>
        <button type="button" className="btn btn--accent" onClick={close}>{dialog.button || 'Got it'}</button>
      </dialog>
    </div>
  );
}
