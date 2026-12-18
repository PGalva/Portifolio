import { Fragment } from 'react';

// Tiny formatter for content strings:
//   **bold**   ==highlight (green mark)==   line breaks with \n
const TOKEN = /(\*\*[^*]+\*\*|==[^=]+==|\n)/g;

export function Rich({ text }) {
  if (text == null) return null;
  const parts = String(text).split(TOKEN).filter((p) => p !== '');
  return parts.map((part, i) => {
    if (part === '\n') return <br key={i} />;
    if (part.startsWith('**') && part.endsWith('**')) return <strong key={i}>{part.slice(2, -2)}</strong>;
    if (part.startsWith('==') && part.endsWith('==')) return <mark key={i}>{part.slice(2, -2)}</mark>;
    return <Fragment key={i}>{part}</Fragment>;
  });
}

/** Plain text version (for alt text, aria labels, screen-reader summaries). */
export function plain(text) {
  return String(text || '').replace(/\*\*|==/g, '').replace(/\n/g, ' ');
}
