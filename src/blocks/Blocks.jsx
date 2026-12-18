// Renders the "blocks" of a case-study section. Every block is { "type": "...", ...fields }.
// See CONTENT.md for the list of block types and their fields.
import { Rich } from '../lib/rich.jsx';
import { ArrowUpRight, extProps } from '../components/ui.jsx';
import { FeatureCarousel, Sketches, StatButton, TerminalTabs } from './Interactive.jsx';

const pad = (i) => String(i + 1).padStart(2, '0');

function Paragraph({ p, size }) {
  const item = typeof p === 'string' ? { text: p } : p;
  return <p className={`para para--${size || 'md'} ${item.tone === 'ink' ? 'ink' : ''}`}><Rich text={item.text} /></p>;
}

function Text({ paragraphs = [], align, size }) {
  return (
    <div className={`text-block ${align === 'center' ? 'center narrow-text' : ''}`}>
      {paragraphs.map((p, i) => <Paragraph key={i} p={p} size={size} />)}
    </div>
  );
}

function Quote({ label, labelTone, text, cite, align, size }) {
  return (
    <blockquote className={`quote ${align === 'center' ? 'quote--center' : ''} ${size === 'md' ? 'quote--md' : ''}`}>
      {label && <p className={`mono xsmall ${labelTone === 'warn' ? 'c-warn' : 'c-accent'}`}>{label}</p>}
      <p className="quote__text"><Rich text={text} /></p>
      {cite && <footer className="mono xsmall c-dim">{cite}</footer>}
    </blockquote>
  );
}

function Stats({ items = [], columns = 3, size }) {
  return (
    <div className="grid" style={{ '--cols': columns }}>
      {items.map((s, i) => (
        <div key={i} className={`card card--panel stat ${size === 'lg' ? 'stat--lg' : ''}`}>
          <p className="stat__value">{s.value}</p>
          <p className="stat__label"><Rich text={s.label} /></p>
          {s.note && <p className="stat__note">{s.note}</p>}
        </div>
      ))}
    </div>
  );
}

function Cards({ items = [], columns = 3, variant = 'outline', size, numbered }) {
  return (
    <div className={`grid ${columns === 1 ? 'grid--stack' : ''}`} style={{ '--cols': columns }}>
      {items.map((c, i) => {
        const tone = c.tone === 'accent' ? 'card--accent' : c.tone === 'mark' ? 'card--mark' : '';
        const kicker = c.kicker || (numbered ? pad(i) : null);
        const kTone = c.kickerTone === 'warn' ? 'c-warn' : c.kickerTone === 'muted' ? 'muted' : 'accent';
        return (
          <div key={i} className={`card card--${variant} card--${size || 'md'} ${tone}`}>
            {c.value && (<>
              <p className="card__value">{c.value}</p>
              {c.valueLabel && <p className="card__value-label">{c.valueLabel}</p>}
            </>)}
            {c.label && <p className="label">{c.label}</p>}
            {kicker && <p className={`mono card__kicker ${kTone}`}>{kicker}</p>}
            {c.swatches && (
              <div className="swatches" aria-hidden="true">
                {c.swatches.map((hex) => <span key={hex} style={{ background: hex }} />)}
              </div>
            )}
            {c.title && <h3 className="card__title"><Rich text={c.title} /></h3>}
            {c.tag && <p className="label label--sm">{c.tag}</p>}
            {c.badge && <span className="badge">→ {c.badge}</span>}
            {c.body && <p className={`card__body ${c.swatches ? 'ink' : ''}`}><Rich text={c.body} /></p>}
            {c.note && <p className="card__note">{c.note}</p>}
            {c.bullets && <ul className="bullets">{c.bullets.map((b, j) => <li key={j}><Rich text={b} /></li>)}</ul>}
            {c.chips && <ul className="mini-chips">{c.chips.map((ch) => <li key={ch}>{ch}</li>)}</ul>}
            {c.answer && <p className="card__answer"><span className="accent">→</span> <Rich text={c.answer} /></p>}
          </div>
        );
      })}
    </div>
  );
}

function Steps({ items = [], columns = 3, connector }) {
  return (
    <ol className="grid steps" style={{ '--cols': columns }}>
      {items.map((s, i) => (
        <li key={i} className="card card--panel">
          <div className="steps__head">
            <span className="num-badge">{s.n || (connector ? pad(i) : i + 1)}</span>
            {connector && i < items.length - 1 && <span className="steps__line" aria-hidden="true" />}
          </div>
          <h3 className="card__title">{s.title}</h3>
          <p className="card__body">{s.body}</p>
        </li>
      ))}
    </ol>
  );
}

function Chips({ label, items = [] }) {
  return (
    <div className="chips-row">
      {label && <span className="mono xsmall accent strong">{label}</span>}
      <ul>{items.map((c) => <li key={c}>{c}</li>)}</ul>
    </div>
  );
}

function Banner({ eyebrow, title, body, background, color, font }) {
  return (
    <div className="banner" style={{ background, color }}>
      {eyebrow && <p className="mono xsmall strong">{eyebrow}</p>}
      <p className="banner__title" style={font ? { fontFamily: `'${font}', sans-serif` } : undefined}><Rich text={title} /></p>
      {body && <p className="banner__body"><Rich text={body} /></p>}
    </div>
  );
}

function Callout({ label, text, italic }) {
  return (
    <div className="callout">
      <p className="mono xsmall accent strong">{label}</p>
      <p className={`callout__text ${italic ? 'italic' : ''}`}><Rich text={text} /></p>
    </div>
  );
}

function Figure({ src, alt, caption, background, maxWidth }) {
  return (
    <figure className="figure" style={maxWidth ? { maxWidth } : undefined}>
      <img src={src} alt={alt || ''} loading="lazy" style={background ? { background } : undefined} />
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}

function Gallery({ items = [], columns = 2 }) {
  return (
    <div className="grid" style={{ '--cols': columns }}>
      {items.map((it, i) => <Figure key={i} {...it} />)}
    </div>
  );
}

function Split({ left = [], right = [], align, balance }) {
  return (
    <div className={`split ${align === 'center' ? 'split--center' : ''} ${balance === 'even' ? 'split--even' : ''}`}>
      <div className="split__left"><Blocks blocks={left} /></div>
      <div className="split__right"><Blocks blocks={right} /></div>
    </div>
  );
}

function List({ label, items = [], tone }) {
  return (
    <div className="card card--panel">
      {label && <p className="label">{label}</p>}
      <ol className="numlist">
        {items.map((t, i) => <li key={i}><span className={`mono ${tone === 'warn' ? 'c-warn' : 'accent'}`}>{pad(i)}</span><span><Rich text={t} /></span></li>)}
      </ol>
    </div>
  );
}

function IconList({ label, items = [] }) {
  return (
    <div>
      {label && <p className="label">{label}</p>}
      <ul className="iconlist">
        {items.map((f, i) => (
          <li key={i} className="card card--panel">
            <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="c-warn"><path d="M4 21V4h11l-1 4h6v9H9l1-4H4" /></svg>
            <div><h3 className="card__title sm">{f.title}</h3><p className="card__body">{f.body}</p></div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function BigStat({ value, label, tone, size }) {
  return (
    <div className={`bigstat ${size === 'xl' ? 'bigstat--xl' : ''}`}>
      <p className={`bigstat__value ${tone === 'warn' ? 'c-warn-theme' : 'accent'}`}>{value}</p>
      {label && <p className="bigstat__label">{label}</p>}
    </div>
  );
}

function Palette({ label, colors = [] }) {
  return (
    <div className="card card--panel">
      {label && <p className="label">{label}</p>}
      <ul className="palette" style={{ '--cols': colors.length }}>
        {colors.map((c) => (
          <li key={c.hex}><span className="palette__swatch" style={{ background: c.hex }} aria-hidden="true" /><p className="palette__name">{c.name}</p><p className="mono palette__hex">{c.hex}</p></li>
        ))}
      </ul>
    </div>
  );
}

function TypeScale({ label, samples = [] }) {
  return (
    <div className="card card--panel">
      {label && <p className="label">{label}</p>}
      {samples.map((s, i) => (
        <div key={i} className="typesample">
          <p style={{ fontFamily: `'${s.font}', serif`, fontSize: s.size, fontWeight: s.weight }}>{s.text}</p>
          <p className="mono palette__hex">{s.note}</p>
        </div>
      ))}
    </div>
  );
}

function TerminalPanel({ command, title, quote, checks, button }) {
  return (
    <div className="tpanel">
      {command && <p className="mono small c-accent">{command}</p>}
      {title && <p className="tpanel__title"><Rich text={title} /></p>}
      {quote && <blockquote className="tpanel__quote"><Rich text={quote} /></blockquote>}
      {checks && (
        <ul className="checks">
          {checks.map((c) => (
            <li key={c}><svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#3FB950" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12l5 5L20 7" /></svg>{c}</li>
          ))}
        </ul>
      )}
      {button && (
        <a className="tpanel__btn" href={button.href} style={{ background: button.background || '#3FB950', color: button.color || '#04260F' }} {...extProps(button.href)}>
          {button.label} <ArrowUpRight size={16} width={2.4} />
          {extProps(button.href).target && <span className="sr-only"> (opens in a new tab)</span>}
        </a>
      )}
    </div>
  );
}

function Table({ columns = [], rows = [], highlightLast }) {
  return (
    <div className="table-wrap" role="region" aria-label="Table" tabIndex={0}>
      <table>
        <thead><tr>{columns.map((c) => <th key={c} scope="col">{c}</th>)}</tr></thead>
        <tbody>
          {rows.map((r, i) => {
            const hl = highlightLast && i === rows.length - 1;
            return (
              <tr key={i} className={hl ? 'is-hl' : ''}>
                {r.map((cell, j) => {
                  const Tag = j === 0 ? 'th' : 'td';
                  const props = j === 0 ? { scope: 'row' } : {};
                  if (cell && typeof cell === 'object') {
                    const color = cell.tone === 'warn' ? 'var(--warn)' : 'var(--accent)';
                    return (
                      <Tag key={j} {...props}>
                        <span className="cell-pct" style={{ color }}>{cell.value}</span>
                        {cell.bar && <span className="cell-bar" aria-hidden="true"><span style={{ width: cell.value, background: color }} /></span>}
                      </Tag>
                    );
                  }
                  return <Tag key={j} {...props}><Rich text={cell} /></Tag>;
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function BeforeAfter({ items = [], columns = 2 }) {
  return (
    <div className="grid" style={{ '--cols': columns }}>
      {items.map((it, i) => (
        <div key={i} className="card card--outline">
          <div className="ba">
            <div className="ba__before"><p className="mono xsmall c-warn-theme">- before</p><p><s>{it.before}</s></p></div>
            <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="accent"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
            <div className="ba__after"><p className="mono xsmall accent">+ after</p><p className="strong">{it.after}</p></div>
          </div>
          <p className="card__body">{it.why}</p>
        </div>
      ))}
    </div>
  );
}

function Note({ text }) {
  return <p className="note mono">{text}</p>;
}

const MAP = {
  text: Text,
  quote: Quote,
  stats: Stats,
  cards: Cards,
  steps: Steps,
  chips: Chips,
  banner: Banner,
  callout: Callout,
  image: Figure,
  gallery: Gallery,
  split: Split,
  list: List,
  iconList: IconList,
  bigStat: BigStat,
  palette: Palette,
  typeScale: TypeScale,
  terminalPanel: TerminalPanel,
  table: Table,
  beforeAfter: BeforeAfter,
  note: Note,
  featureCarousel: FeatureCarousel,
  terminalTabs: TerminalTabs,
  sketches: Sketches,
  statButton: StatButton,
};

export const BLOCK_TYPES = Object.keys(MAP);

export default function Blocks({ blocks = [] }) {
  return (
    <div className="blocks">
      {blocks.map((b, i) => {
        const C = MAP[b.type];
        if (!C) {
          if (import.meta.env.DEV) console.warn(`Unknown block type "${b.type}"`);
          return null;
        }
        const { type, ...rest } = b;
        return <C key={i} {...rest} />;
      })}
    </div>
  );
}
