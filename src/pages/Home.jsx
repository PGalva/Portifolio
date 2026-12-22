import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Intro from '../components/Intro.jsx';
import ProjectCard from '../components/ProjectCard.jsx';
import ContactSection, { ContactButtons } from '../components/Contact.jsx';
import { Dots, ThemeToggle } from '../components/ui.jsx';
import { projects, site } from '../lib/content.js';
import { Rich } from '../lib/rich.jsx';
import { prefersReducedMotion, useTimers } from '../lib/motion.js';
import { useTheme } from '../lib/theme.jsx';

const INTRO_KEY = 'introSeen';

function shouldShowIntro() {
  if (prefersReducedMotion()) return false;
  try { return sessionStorage.getItem(INTRO_KEY) !== '1'; } catch (e) { return true; }
}

export default function Home() {
  const navigate = useNavigate();
  const { theme, setTheme } = useTheme();
  const [showIntro, setShowIntro] = useState(shouldShowIntro);
  const [history, setHistory] = useState([]);
  const [input, setInput] = useState('');
  const [view, setView] = useState('projects');
  const [focus, setFocus] = useState(null);
  const boot = useTimers();
  const cardRefs = useRef({});
  const sectionRef = useRef(null);
  const contactRef = useRef(null);
  const names = projects.map((p) => p.slug);

  useEffect(() => { document.title = site.meta.title; }, []);

  const out = (cmd, lines) => setHistory((h) => h.concat([{ cmd, lines }]).slice(-5));

  const run = (raw) => {
    const cmd = (raw || '').trim().toLowerCase().replace(/\s+/g, ' ');
    if (!cmd) return;
    if (cmd === 'clear') { setHistory([]); return; }
    if (cmd === 'help') {
      out(cmd, [
        'whoami          who I am',
        'ls projects     selected work',
        `open <name>     ${names.join(' · ')}`,
        'cd <name>       go to a case study',
        'contact         get in touch',
        'theme           switch light / dark',
        'clear           clear the screen',
      ].map((text) => ({ text, kind: 'muted' })));
      return;
    }
    if (cmd === 'whoami') {
      out(cmd, site.whoamiLines.map((text, i) => ({ text, kind: i === 0 ? 'ink' : 'muted' })));
      setView('about');
      return;
    }
    if (cmd === 'ls projects' || cmd === 'ls' || cmd === 'ls projects/') {
      out(cmd, [{ text: names.map((n) => `${n}/`).join('   '), kind: 'accent' }]);
      setView('projects');
      setFocus(null);
      return;
    }
    if (cmd.startsWith('open ') || cmd.startsWith('cd ')) {
      const isCd = cmd.startsWith('cd ');
      const name = cmd.slice(isCd ? 3 : 5).trim().replace(/\/$/, '').replace(/^projects\//, '');
      if (isCd && (name === '~' || name === '..' || name === '')) { out(cmd, []); return; }
      if (names.includes(name)) {
        if (isCd) { out(cmd, [{ text: `cd ${name}/ …`, kind: 'accent' }]); navigate(`/projects/${name}`); return; }
        out(cmd, [{ text: `opening ${name}/ …`, kind: 'accent' }, { text: `tip: cd ${name} opens the case study`, kind: 'muted' }]);
        setView('projects');
        setFocus(name);
        setTimeout(() => {
          const el = cardRefs.current[name];
          if (!el) return;
          el.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'center' });
          el.focus({ preventScroll: true });
        }, 60);
        return;
      }
      out(cmd, [{ text: `${isCd ? 'cd' : 'open'}: no such project: ${name}`, kind: 'muted' }]);
      return;
    }
    if (cmd === 'contact') {
      out(cmd, [{ text: 'opening a channel…', kind: 'accent' }, { text: site.contact.email, kind: 'ink' }]);
      setTimeout(() => {
        contactRef.current?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
        contactRef.current?.querySelector('section')?.focus({ preventScroll: true });
      }, 60);
      return;
    }
    if (cmd === 'theme') {
      const next = theme === 'dark' ? 'light' : 'dark';
      out(cmd, [{ text: `theme → ${next}`, kind: 'accent' }]);
      setTheme(next);
      return;
    }
    out(cmd, [{ text: `command not found: ${cmd} — try help`, kind: 'muted' }]);
  };

  // Types a command into the prompt, then runs it (used by the boot sequence).
  const typeCmd = (cmd, done) => {
    let i = 0;
    const step = () => {
      i++;
      setInput(cmd.slice(0, i));
      if (i < cmd.length) boot.later(step, 75);
      else boot.later(() => { run(cmd); setInput(''); done?.(); }, 380);
    };
    boot.later(step, 600);
  };
  const bootTerminal = () => {
    if (prefersReducedMotion()) { run('whoami'); run('ls projects'); return; }
    typeCmd('whoami', () => typeCmd('ls projects'));
  };

  useEffect(() => {
    if (!showIntro) bootTerminal();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const introDone = () => {
    try { sessionStorage.setItem(INTRO_KEY, '1'); } catch (e) { /* ignore */ }
    setShowIntro(false);
    bootTerminal();
  };
  const replayIntro = () => {
    boot.clear();
    setHistory([]); setInput(''); setView('projects'); setFocus(null);
    window.scrollTo(0, 0);
    setShowIntro(true);
  };

  const exec = (c, scroll) => () => {
    boot.clear();
    setInput('');
    run(c);
    if (scroll && c !== 'contact') setTimeout(() => sectionRef.current?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' }), 60);
  };

  const termColor = { ink: '#E6EDF3', muted: '#8B949E', accent: '#3FB950' };
  const nav = [
    { label: 'whoami', cmd: 'whoami', on: view === 'about' },
    { label: 'ls projects', cmd: 'ls projects', on: view === 'projects' },
  ];
  const tryCmds = ['help', 'whoami', 'ls projects', names[0] ? `open ${names[0]}` : null, 'theme'].filter(Boolean);
  const hero = site.hero;

  return (
    <>
      {showIntro && <Intro steps={site.intro} onDone={introDone} />}
      <a href="#main" className="skip-link">Skip to content</a>

      <header className="site-header wrap">
        <a href="#top" className="prompt-link"><span className="accent">{site.prompt}</span>:~$</a>
        <nav aria-label="Primary" className="site-nav">
          {nav.map((n) => (
            <button key={n.cmd} type="button" className={`pill ${n.on ? 'is-on' : ''}`} aria-pressed={n.on} onClick={exec(n.cmd, true)}>{n.label}</button>
          ))}
          <button type="button" className="pill" onClick={exec('contact', true)}>contact</button>
          <a className="pill pill--accent" href={site.contact.resume} target="_blank" rel="noopener noreferrer">résumé<span className="sr-only"> (PDF, opens in a new tab)</span></a>
          <ThemeToggle />
        </nav>
      </header>

      <main id="main" className="wrap main" tabIndex={-1}>
        <span id="top" />
        <section aria-labelledby="hero-name" className="hero">
          <h1 id="hero-name" className="hero__name"><Rich text={hero.name} /></h1>
          <div className="rule" />
          <dl className="meta-grid" style={{ '--cols': hero.meta.length }}>
            {hero.meta.map((m) => (<div key={m.label}><dt>{m.label}</dt><dd>{m.value}</dd></div>))}
          </dl>
          <div className="hero__intro">
            <img className="hero__photo" src={hero.photo.src} alt={hero.photo.alt} width="240" height="240" />
            <div className="hero__copy">
              <p className="hero__text"><Rich text={hero.text} /></p>
              <ContactButtons className="hero__ctas" />
            </div>
          </div>
        </section>

        <section aria-label="Terminal navigation" className="navterm">
          <div className="term">
            <div className="term__bar"><Dots /><span>{site.prompt}: ~/portfolio</span></div>
            <div className="term__body" aria-live="polite">
              {history.map((h, i) => (
                <div key={i} className="term__entry">
                  <div><span className="c-accent">➜</span> <span className="c-dim">~</span> {h.cmd}</div>
                  {h.lines.map((l, j) => <div key={j} style={{ color: termColor[l.kind] || termColor.ink, whiteSpace: 'pre-wrap' }}>{l.text}</div>)}
                </div>
              ))}
              <form className="term__form" onSubmit={(e) => { e.preventDefault(); const v = input; setInput(''); run(v); }}>
                <span aria-hidden="true" className="c-accent">➜</span><span aria-hidden="true" className="c-dim">~</span>
                <label htmlFor="cmd" className="sr-only">Type a command, for example help</label>
                <input id="cmd" type="text" value={input} onChange={(e) => { boot.clear(); setInput(e.target.value); }} autoComplete="off" autoCapitalize="off" spellCheck="false" placeholder="type help" />
              </form>
            </div>
          </div>
          <div className="trycmds">
            <span>try:</span>
            {tryCmds.map((c) => <button key={c} type="button" className="chipbtn" onClick={exec(c)}>{c}</button>)}
          </div>
        </section>

        <div ref={sectionRef} className="home-view">
          {view === 'projects' && (
            <section aria-labelledby="projects-title" className="home-section">
              <p className="mono accent center small">$ ls projects</p>
              <h2 id="projects-title" className="display center">{site.projectsTitle}</h2>
              <div className="pcards">
                {projects.map((p) => (
                  <ProjectCard key={p.slug} project={p} focused={focus === p.slug} ref={(el) => { cardRefs.current[p.slug] = el; }} />
                ))}
              </div>
            </section>
          )}

          {view === 'about' && (
            <section aria-labelledby="about-title" className="home-section narrow">
              <p className="mono accent center small">$ whoami</p>
              <h2 id="about-title" className="display center">{site.whoami.title}</h2>
              <div className="grid" style={{ '--cols': 3 }}>
                {site.whoami.items.map((it, i) => (
                  <div key={it.label} className="card card--outline">
                    <p className="mono accent xsmall">{String(i + 1).padStart(2, '0')} · {it.label}</p>
                    <p className="card__body ink"><Rich text={it.body} /></p>
                  </div>
                ))}
              </div>
            </section>
          )}

        </div>

        <div ref={contactRef}><ContactSection /></div>
      </main>

      <footer className="site-footer wrap">
        <span>{site.footer}</span>
        <button type="button" className="linkbtn" onClick={replayIntro}>./intro --replay</button>
      </footer>
    </>
  );
}
