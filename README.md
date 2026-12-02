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

## Links

- Create a calendar — https://doorsofadvent.com/
- 24 note ideas — https://doorsofadvent.com/note-ideas
- How a friends’ calendar works — https://doorsofadvent.com/how-it-works

## License

MIT for the code in this repo. The sample notes are original to this repo.
