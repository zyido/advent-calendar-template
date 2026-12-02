# Advent calendar template — 24 doors

A dependency-free Advent calendar for one browser tab: one note per day behind
24 doors, doors that open on their December date, and no backend. Edit
`notes.json`, serve the folder, done.

## What's here

| Path | What it is |
| --- | --- |
| `index.html` | The page: header, board, and the panel a note opens in |
| `calendar.js` | Loads `notes.json`, draws the doors, applies the date rule |
| `styles.css` | Layout and the door look; no framework |
| `notes.json` | 24 entries: day, sticker, from, text |
| `scripts/check-notes.mjs` | Fails if a day is missing, duplicated or empty |
