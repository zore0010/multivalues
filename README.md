# multivalues

A values test with a 60-statement base version. Four axes, seven-point answers, scored as a two-pole split per axis.

## Status

- Base test (60 statements): built and tested. Statement wording is a draft pending the owner's review.
- Scoring: see [docs/scoring.md](docs/scoring.md).
- Not yet built: the 160-statement detailed version and the super-detailed version.

## What it does

- One statement per screen, with a seven-point scale. Keys 1 to 7 also answer.
- Every answer is saved in this browser. Reloading resumes where you stopped.
- Results show each axis as a split between its two poles, always adding up to 100 percent.
- Light and dark themes.
- No accounts, no network requests for answers, no comments or forums.

## Run it

```bash
npm install
npm run dev        # local development server
npm test           # scoring rules and app flow
npm run build      # type check and production build
npm run preview    # serve the production build
```

## Where things are

- `data/base-60.json`: the statements, axes and the pole each statement agrees with. Single source of truth.
- `src/lib/scoring.ts`: the two-pole split and the strength bands.
- `src/lib/storage.ts`: saving and restoring progress.
- `src/App.tsx`: state, screen switching and keyboard input.
- `src/components/`: home, quiz and results screens.

## Deployment

Deployed on Vercel from the `main` branch. Build command `npm run build`, output directory `dist`.

## Licence and credits

Not yet decided. The project is for personal use until the owner decides otherwise.
