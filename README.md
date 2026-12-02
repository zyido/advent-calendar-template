# Advent calendar template — 24 doors

A dependency-free Advent calendar for one browser tab: one note per day behind
24 doors, doors that open on their December date, and no backend. Edit
`notes.json`, serve the folder, done.

> This is a template, not the hosted product. The calendar at doorsofadvent.com
> stores itself server-side and lets several friends fill the 24 gifts; this repo
> is the local, single-file version of the same idea.

## What's here

| Path | What it is |
| --- | --- |
| `index.html` | The page: header, board, and the panel a note opens in |
| `calendar.js` | Loads `notes.json`, draws the doors, applies the date rule |
| `styles.css` | Layout and the door look; no framework |
| `notes.json` | 24 entries: day, sticker, from, text |
| `scripts/check-notes.mjs` | Fails if a day is missing, duplicated or empty |

## The date rule

One function decides everything: before December every door is shut and the
status line counts down to the first; from December 1 the door for today opens,
one more each midnight; from December 25 the season is over and the calendar
stays readable rather than locking itself again.

Dates are the visitor's local time, not UTC, because "December 14" means the day
printed on their calendar. Two query parameters exist for checking the layout
before the season:

- `?today=2026-12-14` pretends it is that date
- `?preview=1` opens all 24 doors

## Swapping in your own notes

`notes.json` is the whole data model:

```json
{ "day": 5, "sticker": "⭐", "from": "A friend", "text": "Thank you for picking up at 1 a.m." }
```

- `day` is 1–24 and each day appears once
- `sticker` is one character; anything you like
- `from` is optional — leave it out, or set `"Anonymous"`, and the note says From: Anonymous
- `text` is one short note (the validator caps it at 240 characters)

## Local preview

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

Opening `index.html` straight from disk will not work: the page fetches
`notes.json`, and browsers block that for `file://` URLs.

## What the browser remembers

A door you have opened gets a small brass dot, and that list lives in
`localStorage` under the key `advent-opened`. It never leaves the browser;
clearing site data is the only way to forget it. Private mode and a full quota
both fail on write, and the calendar keeps working in that case — it just will
not remember.

## Checking the file

```bash
node scripts/check-notes.mjs
# check-notes: 24 days, all present, longest note 80 chars
```

It fails on a missing day, a duplicate day, an empty sticker or text, or a note
longer than 240 characters — the things that make a calendar look broken only
when December arrives.

## Links

- Create a calendar — https://doorsofadvent.com/
- 24 note ideas — https://doorsofadvent.com/note-ideas
- How a friends’ calendar works — https://doorsofadvent.com/how-it-works

## License

MIT for the code in this repo. The sample notes are original to this repo.
