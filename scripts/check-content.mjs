// Validates /content before every build, so a typo in a JSON file
// fails with a clear message instead of a broken page.
// Run it yourself with: npm run check
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const dir = join(root, 'content/projects');
const errors = [];
const warnings = [];

const BLOCKS = ['text', 'quote', 'stats', 'cards', 'steps', 'chips', 'banner', 'callout', 'image', 'gallery', 'split', 'list', 'iconList', 'bigStat', 'palette', 'typeScale', 'terminalPanel', 'table', 'beforeAfter', 'note', 'featureCarousel', 'terminalTabs', 'sketches', 'statButton'];
const FORBIDDEN_KEYS = ['date', 'dates', 'duration', 'year', 'timeline', 'period'];
const DURATION = /\b\d+\s*(?:-\s*)?(?:days?|weeks?|months?)\b|\b(?:one|two|three|four|five|six|seven|eight|nine|ten)[\s-](?:days?|weeks?|months?)\b/i;

function read(file) {
  try { return JSON.parse(readFileSync(file, 'utf8')); }
  catch (e) { errors.push(`${file.replace(root, '')}: invalid JSON — ${e.message}`); return null; }
}

function checkImage(where, src, alt) {
  if (!src) { errors.push(`${where}: image without "src"`); return; }
  if (!/^https?:\/\//.test(src) && !existsSync(join(root, 'public', src))) errors.push(`${where}: image not found: public${src}`);
  if (alt === undefined || alt === null) errors.push(`${where}: image ${src} needs "alt" (use "" only if purely decorative)`);
}

function walk(where, node, path = '') {
  if (Array.isArray(node)) { node.forEach((n, i) => walk(where, n, `${path}[${i}]`)); return; }
  if (node && typeof node === 'object') {
    for (const [k, v] of Object.entries(node)) {
      if (FORBIDDEN_KEYS.includes(k.toLowerCase())) errors.push(`${where}: "${k}" field at ${path} — projects must not show dates or durations`);
      walk(where, v, `${path}.${k}`);
    }
    return;
  }
  if (typeof node === 'string' && DURATION.test(node)) warnings.push(`${where}: looks like a duration at ${path}: "${node.match(DURATION)[0]}" (rule: no dates/durations on projects)`);
}

function checkBlocks(where, blocks = []) {
  blocks.forEach((b, i) => {
    const w = `${where} › block ${i + 1} (${b.type})`;
    if (!BLOCKS.includes(b.type)) { errors.push(`${w}: unknown block type. Valid: ${BLOCKS.join(', ')}`); return; }
    if (b.type === 'image') checkImage(w, b.src, b.alt);
    if (b.type === 'gallery') (b.items || []).forEach((it) => checkImage(w, it.src, it.alt));
    if (b.type === 'featureCarousel' || b.type === 'sketches') (b.items || []).forEach((it) => checkImage(w, it.src, it.alt));
    if (b.type === 'terminalTabs') (b.items || []).forEach((it) => it.src && checkImage(w, it.src, it.alt));
    if (b.type === 'split') { checkBlocks(`${w} left`, b.left); checkBlocks(`${w} right`, b.right); }
  });
}

function checkVisual(where, v) {
  if (!v) return;
  if (v.type === 'phones') (v.images || []).forEach((img) => checkImage(where, img.src, img.alt));
  else checkImage(where, v.src, v.alt);
}

const index = read(join(dir, 'index.json'));
const files = readdirSync(dir).filter((f) => f.endsWith('.json') && f !== 'index.json' && !f.startsWith('_'));
const slugs = new Set(files.map((f) => f.replace(/\.json$/, '')));

if (index) {
  if (!Array.isArray(index.projects)) errors.push('index.json: "projects" must be a list');
  for (const p of index.projects || []) {
    if (!slugs.has(p.slug)) errors.push(`index.json: no file content/projects/${p.slug}.json`);
  }
  for (const s of slugs) if (!(index.projects || []).some((p) => p.slug === s)) warnings.push(`${s}.json is not listed in index.json, so it is hidden`);
}

for (const f of files) {
  const data = read(join(dir, f));
  if (!data) continue;
  const where = `content/projects/${f}`;
  const slug = f.replace(/\.json$/, '');
  if (data.slug && data.slug !== slug) errors.push(`${where}: "slug" is "${data.slug}" but the file name says "${slug}"`);
  if (!/^[a-z0-9-]+$/.test(slug)) errors.push(`${where}: file name must be lowercase letters, numbers and dashes`);
  if (!data.name) errors.push(`${where}: missing "name"`);
  if (!data.card) errors.push(`${where}: missing "card"`);
  else {
    for (const k of ['tagline', 'problem', 'take', 'result']) if (!data.card[k]) warnings.push(`${where}: card.${k} is empty`);
    checkVisual(`${where} › card.visual`, data.card.visual);
  }
  if (!data.page) errors.push(`${where}: missing "page"`);
  else {
    checkVisual(`${where} › page.hero`, data.page.hero);
    const ids = new Set();
    (data.page.sections || []).forEach((s, i) => {
      const w = `${where} › section ${i + 1}`;
      if (!s.id) errors.push(`${w}: missing "id"`);
      else if (ids.has(s.id)) errors.push(`${w}: duplicate id "${s.id}"`);
      ids.add(s.id);
      if (!s.label) warnings.push(`${w}: missing "label" (used in the section index)`);
      checkBlocks(`${w} (${s.id})`, s.blocks);
    });
    if (data.page.jump && !ids.has(data.page.jump.to)) errors.push(`${where}: page.jump.to "${data.page.jump.to}" is not a section id`);
  }
  walk(where, data);
}

warnings.forEach((w) => console.warn(`⚠  ${w}`));
if (errors.length) {
  errors.forEach((e) => console.error(`✖  ${e}`));
  console.error(`\n${errors.length} content error(s). Fix them and run again.`);
  process.exit(1);
}
console.log(`✔  content ok — ${slugs.size} project file(s), ${(index?.projects || []).filter((p) => p.enabled !== false).length} enabled`);
