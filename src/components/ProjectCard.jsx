import { forwardRef, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Dots, Visual, extProps } from './ui.jsx';
import { prefersReducedMotion } from '../lib/motion.js';

/** Home card: visual on the left, info + a mini terminal that types problem / my take / result. */
const ProjectCard = forwardRef(function ProjectCard({ project, focused }, ref) {
  const c = project.card || {};
  const problem = c.problem || '';
  const take = c.take || '';
  const result = c.result || '';
  const a = problem.length;
  const b = take.length;
  const total = a + b + result.length;

  const termRef = useRef(null);
  const [n, setN] = useState(0);

  useEffect(() => {
    let started = false;
    let t;
    const start = () => {
      if (started) return;
      started = true;
      if (prefersReducedMotion()) { setN(total); return; }
      let i = 0;
      const step = () => {
        i = Math.min(total, i + 2);
        setN(i);
        if (i < total) t = setTimeout(step, 16);
      };
      t = setTimeout(step, 300);
    };
    let io;
    if (prefersReducedMotion() || typeof IntersectionObserver === 'undefined' || !termRef.current) start();
    else {
      io = new IntersectionObserver((entries) => {
        entries.forEach((en) => { if (en.isIntersecting) { start(); io.disconnect(); } });
      }, { threshold: 0.35 });
      io.observe(termRef.current);
    }
    return () => { io?.disconnect(); clearTimeout(t); };
  }, [total]);

  return (
    <article ref={ref} className={`pcard ${focused ? 'is-focused' : ''}`} id={`project-${project.slug}`} tabIndex={-1} aria-labelledby={`pcard-${project.slug}`}>
      <div className="pcard__visual">
        <Visual visual={c.visual} variant="card" />
      </div>
      <div className="pcard__body">
        <p className="mono accent small">~/projects/{project.slug}</p>
        <h3 id={`pcard-${project.slug}`} className="pcard__name">{project.name}</h3>
        <p className="pcard__tagline">{c.tagline}</p>
        <ul className="tags" aria-label="Tags">
          {(c.tags || []).map((t) => <li key={t}>{t}</li>)}
        </ul>

        <p className="sr-only">Problem: {problem} My take: {take} Result: {result}</p>
        <div ref={termRef} className="miniterm">
          <div className="miniterm__bar"><Dots size={10} /><span>$ cat {project.slug}/summary.md</span></div>
          <div className="miniterm__body" aria-hidden="true">
            <p className="c-dim"># problem</p>
            <p className="c-soft">{problem.slice(0, n)}{n < a && <span className="caret" />}</p>
            {n >= a && (<>
              <p className="c-dim gap"># my take</p>
              <p className="c-green">{take.slice(0, Math.max(0, n - a))}{n < a + b && <span className="caret" />}</p>
            </>)}
            {n >= a + b && (<>
              <p className="c-dim gap"># result</p>
              <p className="c-white">{result.slice(0, Math.max(0, n - a - b))}<span className="caret" /></p>
            </>)}
          </div>
        </div>

        <div className="pcard__links">
          <Link to={`/projects/${project.slug}`} className="textlink">VIEW CASE STUDY <ArrowUpRight /><span className="sr-only">: {project.name}</span></Link>
          {(c.links || []).map((l) => (
            <a key={l.href} href={l.href} className="textlink" {...extProps(l.href)}>{l.label} <ArrowUpRight /><span className="sr-only">: {project.name} (opens in a new tab)</span></a>
          ))}
        </div>
      </div>
    </article>
  );
});

export default ProjectCard;
