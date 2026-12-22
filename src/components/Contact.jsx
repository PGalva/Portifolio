import { site } from '../lib/content.js';
import { Rich } from '../lib/rich.jsx';

/** Buttons recruiters need: email, résumé, LinkedIn, GitHub. Shared by the hero, the contact section and case studies. */
export function ContactButtons({ className = '' }) {
  const c = site.contact;
  return (
    <div className={`btn-row ${className}`}>
      <a className="btn btn--accent-solid" href={`mailto:${c.email}`}>{c.emailLabel}</a>
      {c.resume && (
        <a className="btn btn--outline" href={c.resume} target="_blank" rel="noopener noreferrer">
          Résumé (PDF)<span className="sr-only"> (opens in a new tab)</span>
        </a>
      )}
      <a className="btn btn--outline" href={c.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn<span className="sr-only"> (opens in a new tab)</span></a>
      {c.github && (
        <a className="btn btn--outline" href={c.github} target="_blank" rel="noopener noreferrer">GitHub<span className="sr-only"> (opens in a new tab)</span></a>
      )}
    </div>
  );
}

/** Closing contact section, always on the page (Home bottom and end of each case study). */
export default function ContactSection({ id = 'contact', headingLevel = 2 }) {
  const c = site.contact;
  const H = `h${headingLevel}`;
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="home-section narrow center contact-section" tabIndex={-1}>
      <p className="mono accent small">$ contact</p>
      <H id={`${id}-title`} className="display">{c.title}</H>
      {c.body && <p className="contact-section__body"><Rich text={c.body} /></p>}
      <ContactButtons />
      <p className="mono small muted contact-section__email">
        <a href={`mailto:${c.email}`}>{c.email}</a>
      </p>
    </section>
  );
}
