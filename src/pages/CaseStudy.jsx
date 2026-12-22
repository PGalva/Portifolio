import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Dots, ThemeToggle, Visual } from '../components/ui.jsx';
import { getProject, nextProject, site } from '../lib/content.js';
import { Rich, plain } from '../lib/rich.jsx';
import Blocks from '../blocks/Blocks.jsx';
import NotFound from './NotFound.jsx';
import ContactSection from '../components/Contact.jsx';

export default function CaseStudy() {
  const { slug } = useParams();
  const project = getProject(slug);

  useEffect(() => {
    if (project) document.title = `${project.name} — ${plain(project.page?.title)}`;
  }, [project]);

  if (!project || !project.page) return <NotFound />;

  const page = project.page;
  const sections = page.sections || [];
  const next = nextProject(project.slug);
  const pad = (i) => String(i + 1).padStart(2, '0');

  return (
    <>
      <a href="#main" className="skip-link">Skip to content</a>
      <header className="site-header wrap">
        <Link to="/" className="prompt-link"><span className="accent">{site.prompt}</span>:~/projects/{project.slug}$</Link>
        <nav aria-label="Case study" className="site-nav">
          <Link to="/" className="pill">cd ~</Link>
          {page.jump && <a href={`#${page.jump.to}`} className="pill">{page.jump.label}</a>}
          <a className="pill pill--accent" href={site.contact.resume} target="_blank" rel="noopener noreferrer">résumé<span className="sr-only"> (PDF, opens in a new tab)</span></a>
          <ThemeToggle />
        </nav>
      </header>

      <main id="main" className="wrap main" tabIndex={-1}>
        <section aria-labelledby="cs-title" className="cs-hero">
          <p className="mono accent small">{page.kicker || `$ cat ${project.slug}/README.md · case study`}</p>
          <h1 id="cs-title" className="cs-hero__title"><Rich text={page.title} /></h1>
          {page.subtitle && <p className="cs-hero__subtitle"><Rich text={page.subtitle} /></p>}
          <div className="rule rule--lg" />
          {page.meta?.length > 0 && (
            <dl className="meta-grid" style={{ '--cols': page.meta.length }}>
              {page.meta.map((m) => (<div key={m.label}><dt>{m.label}</dt><dd>{m.value}</dd></div>))}
            </dl>
          )}
          <div className="cs-hero__visual"><Visual visual={page.hero} variant="hero" /></div>
        </section>

        {sections.length > 1 && (
          <nav aria-labelledby="toc-title" className="toc">
            <div className="toc__bar"><Dots /><h2 id="toc-title">$ ls ./sections</h2></div>
            <ol style={{ '--cols': page.tocColumns || 3 }}>
              {sections.map((s, i) => (
                <li key={s.id}><a href={`#${s.id}`}><span className="accent">{pad(i)}</span>{s.label}</a></li>
              ))}
            </ol>
          </nav>
        )}

        {sections.map((s, i) => (
          <section key={s.id} id={s.id} aria-labelledby={`${s.id}-title`} className={`cs-section ${s.align === 'center' ? 'cs-section--center' : ''}`}>
            <p className="mono accent small">{pad(i)} · {s.kicker || s.label}</p>
            <h2 id={`${s.id}-title`} className={`cs-section__title ${s.titleSize === 'md' ? 'cs-section__title--md' : ''}`}><Rich text={s.title} /></h2>
            {s.intro && <p className="cs-section__intro"><Rich text={s.intro} /></p>}
            <Blocks blocks={s.blocks} />
          </section>
        ))}

        <ContactSection id="cs-contact" />

        <nav aria-label="More work" className="morework">
          <Link to="/">← cd ~ (home)</Link>
          {next && <Link to={`/projects/${next.slug}`} className="accent">open {next.slug} →</Link>}
        </nav>
      </main>
    </>
  );
}
