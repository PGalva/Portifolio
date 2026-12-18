import { useTheme } from '../lib/theme.jsx';

export function ThemeToggle() {
  const { theme, toggle } = useTheme();
  const dark = theme === 'dark';
  return (
    <button type="button" className="icon-btn" onClick={toggle} aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}>
      {dark ? (
        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>
      ) : (
        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" /></svg>
      )}
    </button>
  );
}

export function Dots({ size = 12 }) {
  return (
    <>
      <span aria-hidden="true" className="dot" style={{ width: size, height: size, background: '#FF5F57' }} />
      <span aria-hidden="true" className="dot" style={{ width: size, height: size, background: '#FEBC2E' }} />
      <span aria-hidden="true" className="dot" style={{ width: size, height: size, background: '#28C840' }} />
    </>
  );
}

export function Caret() {
  return <span className="caret" aria-hidden="true" />;
}

export function ArrowUpRight({ size = 14, width = 2 }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={width}><path d="M7 17L17 7M8 7h9v9" /></svg>
  );
}

export function isExternal(href) {
  return /^https?:\/\//.test(href || '');
}

export function extProps(href) {
  return isExternal(href) ? { target: '_blank', rel: 'noopener noreferrer' } : {};
}

/**
 * A project visual: either one image, or a row of phone screenshots on a gradient.
 * { "type": "image", "src", "alt" } | { "type": "phones", "background", "images": [{ src, alt, shift }] }
 */
export function Visual({ visual, variant = 'card' }) {
  if (!visual) return null;
  if (visual.type === 'phones') {
    return (
      <div className={`phones phones--${variant} ${visual.size === 'lg' ? 'phones--lg' : ''}`} style={{ background: visual.background }}>
        {(visual.images || []).map((img, i) => (
          <img key={i} src={img.src} alt={img.alt} loading={variant === 'hero' ? 'eager' : 'lazy'} style={{ transform: `translateY(${img.shift || '0px'})` }} />
        ))}
      </div>
    );
  }
  return <img className={`visual-img visual-img--${variant}`} src={visual.src} alt={visual.alt} loading={variant === 'hero' ? 'eager' : 'lazy'} />;
}
