# Editing the portfolio content

All text and images live outside the layout. You never need to touch `src/` to change words, add a project or hide one.

```
content/
  site.json               Home: hero, intro, whoami, contact, footer
  projects/
    index.json            which projects appear, and in what order
    _template.json        copy this to start a new project
    mangerco.json         one file per project
    newcomer.json
    cafeclub.json
    purr-shop.json        (enabled: false → hidden)
public/
  pedro.jpg
  projects/<slug>/        images for each project
```

## Edit straight from GitHub

1. Open the file on github.com (e.g. `content/projects/mangerco.json`) and click the pencil.
2. Change the text inside the quotes. Keep the quotes, commas and brackets as they are.
3. Click **Commit changes**. Vercel rebuilds and publishes in about a minute.

If a JSON file is broken, the build stops with a message saying which file and what is wrong, and the live site stays on the previous version. Nothing breaks in public.

### Text formatting

Works in titles, paragraphs, card bodies, quotes and most other text:

| Write | Get |
| --- | --- |
| `**words**` | **bold** |
| `==words==` | green highlight (the "mark") |
| `\n` | line break (used in big titles) |

### Rules

- No dates or durations on projects. The build refuses fields called `date`, `duration`, `year`, `timeline` or `period`, and warns about text like "5 days".
- Every image needs `alt` text (what the image shows, for screen readers). The build fails without it.

## Show, hide or reorder projects

`content/projects/index.json`:

```json
{ "slug": "purr-shop", "enabled": false }
```

Set `enabled` to `true` to show it. The order of the list is the order on the Home page, in the terminal (`ls projects`, `open`, `cd`) and in the "open next →" link at the bottom of each case study. A hidden project's page returns 404.

## Add a new project

1. Upload images to `public/projects/<slug>/` (on GitHub: open the folder → **Add file → Upload files**). Use lowercase names without spaces, e.g. `cover.jpg`.
2. Copy `content/projects/_template.json` to `content/projects/<slug>.json`. The slug is lowercase with dashes (`my-app`) and becomes the URL: `/projects/my-app`.
3. Fill in the text. Image paths start with `/projects/<slug>/…`.
4. Add `{ "slug": "<slug>", "enabled": true }` to `index.json`.

## Project file structure

```jsonc
{
  "slug": "mangerco",
  "name": "Mangerco",
  "card": {                       // the card on the Home page
    "tagline": "...",
    "tags": ["..."],
    "problem": "...",             // typed in the mini terminal: # problem
    "take": "...",                // # my take
    "result": "...",              // # result
    "visual": { ... },            // see "Visuals"
    "links": [{ "label": "VIEW PROTOTYPE", "href": "https://..." }]   // extra links next to VIEW CASE STUDY
  },
  "page": {                       // the case-study page
    "kicker": "$ cat mangerco/README.md · case study",   // optional, this is the default
    "title": "Healthy eating,\n==without privilege.==",
    "subtitle": "...",
    "meta": [{ "label": "ROLE", "value": "..." }],       // 3 or 4 items look best
    "hero": { ... },              // see "Visuals"
    "jump": { "label": "jump to takeaways", "to": "takeaways" },   // header shortcut to a section id
    "tocColumns": 3,              // optional, columns in "$ ls ./sections"
    "sections": [
      {
        "id": "context",          // used in the URL (#context); unique, lowercase
        "label": "context",       // shown in the index and as "01 · context"
        "kicker": "phase a · internal",   // optional, replaces the label after the number
        "title": "...",
        "intro": "...",           // optional grey paragraph under the title
        "align": "center",        // optional, centred section
        "titleSize": "md",        // optional, smaller title
        "blocks": [ ... ]
      }
    ]
  }
}
```

Section numbers (01, 02…) and the index are generated from the order of `sections`.

### Visuals (card.visual and page.hero)

```json
{ "type": "image", "src": "/projects/x/cover.jpg", "alt": "..." }
```

```json
{ "type": "phones", "background": "linear-gradient(135deg, #FF9A62 0%, #C9B3F2 100%)",
  "images": [{ "src": "/projects/x/screen-1.png", "alt": "...", "shift": "40px" }] }
```

`shift` pushes a phone down so the middle one can sit higher. Add `"size": "lg"` on the hero.

## Block types

Each block is `{ "type": "...", ...fields }`. Fields marked `?` are optional.

| type | fields | looks like |
| --- | --- | --- |
| `text` | `paragraphs` (strings, or `{ "text", "tone": "ink" }` for full colour), `align?: "center"`, `size?: "lg" \| "statement"` | paragraphs |
| `quote` | `text`, `label?`, `labelTone?: "warn"`, `cite?`, `align?: "center"`, `size?: "md"` | dark quote box |
| `stats` | `items: [{ value, label, note? }]`, `columns?`, `size?: "lg"` | big green numbers |
| `cards` | `items`, `columns?`, `variant?: "panel" \| "outline"`, `size?: "sm" \| "lg"`, `numbered?` | grid of cards (below) |
| `steps` | `items: [{ title, body }]`, `columns?`, `connector?` | numbered green circles |
| `chips` | `label`, `items` | dashed row of pills |
| `banner` | `title`, `eyebrow?`, `body?`, `background`, `color?`, `font?` | full-width brand banner |
| `callout` | `label`, `text`, `italic?` | green highlighted strip |
| `image` | `src`, `alt`, `caption?`, `background?`, `maxWidth?` | image with caption |
| `gallery` | `items: [{ src, alt, caption? }]`, `columns?` | images side by side |
| `split` | `left: [blocks]`, `right: [blocks]`, `align?: "center"`, `balance?: "even"` | two columns |
| `list` | `label`, `items`, `tone?: "warn"` | numbered list in a panel |
| `iconList` | `label`, `items: [{ title, body }]` | list with flag icons |
| `bigStat` | `value`, `label`, `tone?: "warn"`, `size?: "xl"` | one centred number |
| `palette` | `label`, `colors: [{ name, hex }]` | colour swatches |
| `typeScale` | `label`, `samples: [{ text, font, size, weight, note }]` | type specimens |
| `terminalPanel` | `command?`, `title?`, `quote?`, `checks?`, `button?: { label, href, background?, color? }` | dark closing panel |
| `table` | `columns`, `rows` (cells are text, or `{ "value": "80%", "bar": true, "tone": "warn" }`), `highlightLast?` | comparison table |
| `beforeAfter` | `items: [{ before, after, why }]` | before → after cards |
| `note` | `text` | small centred mono line |
| `featureCarousel` | `path`, `items: [{ cmd, title, body, value, src, alt }]` | phone + terminal that types (Newcomer) |
| `terminalTabs` | `label`, `items: [{ cmd, title, body, finding, src, alt }]` or with `bars: [{ label, value }]` and `note` | terminal tabs (Mangerco) |
| `sketches` | `hint?`, `items: [{ name, focus, color, src, alt }]` | tap-to-open sketches (Purr·Shop) |
| `statButton` | `value`, `text`, `dialog: { title, body, button? }` | button that opens an explanation |

### Card fields (all optional, mix as needed)

`kicker` (small mono line; `kickerTone: "warn" | "muted"`), `label` (small caps label), `value` + `valueLabel` (big number), `title`, `tag`, `badge` (orange pill), `body`, `note`, `bullets`, `chips`, `swatches` (list of hex colours), `answer` (separated line with →), `tone: "accent" | "mark"` (green border / green background). With `"numbered": true` on the block, cards without a kicker get 01, 02, 03…
