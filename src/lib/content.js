// Loads everything in /content at build time.
// Layout never hard-codes text: edit the JSON files, not this code.
import site from '../../content/site.json';
import index from '../../content/projects/index.json';

// Every content/projects/*.json except index.json and files starting with "_"
const files = import.meta.glob(['../../content/projects/*.json', '!../../content/projects/index.json', '!../../content/projects/_*.json'], {
  eager: true,
  import: 'default',
});

const bySlug = {};
for (const [path, data] of Object.entries(files)) {
  const slug = path.split('/').pop().replace(/\.json$/, '');
  bySlug[slug] = { ...data, slug };
}

/** Projects listed in index.json with enabled !== false, in that order. */
export const projects = (index.projects || [])
  .filter((p) => p.enabled !== false && bySlug[p.slug])
  .map((p) => bySlug[p.slug]);

export function getProject(slug) {
  return projects.find((p) => p.slug === slug) || null;
}

/** The project after this one (wraps around), for the "open next →" link. */
export function nextProject(slug) {
  if (projects.length < 2) return null;
  const i = projects.findIndex((p) => p.slug === slug);
  return projects[(i + 1) % projects.length];
}

/** Lowercase command name used in the terminal: "Purr·Shop" -> "purr-shop". */
export function cmdName(project) {
  return project.slug.toLowerCase();
}

export { site };
