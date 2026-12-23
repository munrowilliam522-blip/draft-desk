# DraftDesk

NFL Draft scouting reports, built with Next.js. Pushing to the main branch deploys to Vercel.

```bash
npm install
npm run dev
```

## Add reports from Google Sheets

In the sheet, choose File > Download > Comma-separated values, then:

```bash
npm run import -- ~/Downloads/file.csv
```

You can list several files. It reads two kinds of sheet:

- **A prospect list** (Name, Position, Image URL). Adds players who have a photo and fills in blanks. Use `--all` to add players without one.
- **A scouting report** in the usual template. Fills in measurements, stats, traits, grade and summary.

Nothing you've already written is replaced unless you add `--force`. Use `--year 2028` for another draft class.

## Add photos

Put the original in `public/images`, at any size. Smaller copies are made on every build.

- `austinsimmons_profile.png` becomes the headshot on Austin Simmons's page: first and last name, no spaces or punctuation, then `_profile`.
- `austin-simmons-2.jpg` becomes the action photo on the report and front page.
- Any other name works too: set `imageUrl`, `cardImageUrl` or `coverImage` to the file name or a web link.

Until a photo is added, the player's initials show instead. Web links load as they are, so a file in `public/images` is faster.

## Write by hand

Start from `content/prospects/_TEMPLATE.mdx` or `content/blog/_TEMPLATE.mdx`.

## Before you push

```bash
npm run check
```

It reports mistakes (broken front matter, missing photos, unknown positions) and lists what each prospect still needs.

## Where things are

- `content/`: every word on the site
- `components/`, `app/`: pages and design. Colours and fonts are in `tailwind.config.js` and `app/layout.tsx`
- `lib/`: reads the content
- `scripts/`: import, check and photo resizing
