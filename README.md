# multivalues

A values test with a 60-statement base version. Twelve axes across four groups, five-point answers, scored as a two-pole split per axis.

## Status

- Base test (60 statements, 12 axes): built and tested. Statement wording is a draft pending the owner's review.
- Result page: twelve-spoke wheel, per-axis splits, closest ideologies as cards with a compact list, then ranked thinkers and countries.
- Related examples for the pole you lean toward on each axis, collapsed by default.
- Scoring and matching: see [docs/scoring.md](docs/scoring.md).
- Not yet built: the 160-statement detailed version.

## What it does

- One statement per screen, with a five-point scale. Keys 1 to 5 also answer.
- Every answer is saved in this browser. Reloading resumes where you stopped.
- Results show each axis as a split between its two poles, always adding up to 100 percent.
- The wheel has one spoke per axis; length, colour and icon show the pole you lean toward.
- Each pole has its own colour and icon. Light and dark themes.
- Closest matches: the top three ideologies as cards plus five compact rows, then the top six thinkers and country examples, ranked by average fit across the axes where each example takes a position.
- Related examples per axis, for the pole you lean toward on that axis.
- No accounts, no network requests for answers, no comments or forums.

## Reference data

`data/references.json` holds the thinkers, country examples and ideologies shown on the result page. Each entry is tagged with one to four poles. The notes are short and neutral, written for this app.

- Every pole has at least three thinkers, three country examples and three ideologies.
- Country entries describe one policy mechanism each. They are not judgements of the whole country.
- Books, media and political parties are not included.
- Some ideologies are excluded on purpose: fascism, Nazism, white nationalism, ethno-nationalism and Marxism-Leninism.

## Credits

Icons: [Phosphor Icons](https://phosphoricons.com) (duotone weight), MIT licence, via `@phosphor-icons/core`.

## Run it

```bash
npm install
npm run dev        # local development server
npm test           # scoring rules, matching, app flow and reference data
npm run build      # type check and production build
npm run preview    # serve the production build
```

## Where things are

- `data/base-60.json`: the statements, twelve axes and the pole each statement agrees with. Single source of truth for the test.
- `data/references.json`: thinkers, country examples and ideologies, each tagged with poles.
- `src/lib/scoring.ts`: the two-pole split and the strength bands.
- `src/lib/wheel.ts`: the twelve-spoke wheel geometry, shared by the page and the export.
- `src/lib/match.ts`: profile matching and ranking.
- `src/lib/palette.ts`: pole and group colours, and the icon for each axis and pole.
- `src/lib/storage.ts`: saving and restoring progress.
- `src/App.tsx`: state, screen switching and keyboard input.
- `src/components/`: home, quiz, results, wheel, matches, related examples, icons.

## Deployment

Deployed on Vercel from the `main` branch. Build command `npm run build`, output directory `dist`.

## Licence

Not yet decided. The project is for personal use until the owner decides otherwise.
