# SchemeFinder – Government Scheme Assistant

A guided chatbot that asks 8 quick questions and shows the central and state government
schemes a person may qualify for, each with an official application link.

* **Works offline, no install, no build step.** Pure HTML / CSS / JavaScript.
* **Private.** Answers are processed in the browser and never sent anywhere.
* **Multilingual.** English, தமிழ் (Tamil) and हिन्दी (Hindi): interface and scheme text.
* **Coverage.** 30+ central schemes plus Tamil Nadu schemes and a starter set for
  Maharashtra, Karnataka, Telangana, Odisha and Uttar Pradesh.

## Run it

Double-click `index.html`. That is all.

To serve it on a network or host it for free, upload the whole folder to any static host
(GitHub Pages, Netlify, Cloudflare Pages, an nginx folder, …). Or locally:

```
python3 -m http.server 8080      # then open http://localhost:8080
```

## Features

| Area | What you get |
|------|--------------|
| Chat | Step-by-step questions with tap-to-answer chips, searchable state list, age validation, typing indicator, progress bar, Back and Start over |
| Matching | Transparent rule-based matcher: *Strong match* (all criteria met) vs *Possible match* (e.g. income on the edge or unknown, with a "please verify" note) |
| Results | Tabs (All / Central / My state / Saved), topic filter, live search, "Why it matches" reasons, "Who can apply" details, official **Apply** button |
| Editing | Tap any answer chip above the results to change just that answer, results update instantly |
| Extras | Bookmarks (saved on the device), Share (native share sheet or copy), Print / Save as PDF, dark mode, text size A− / A+, Clear saved data |
| Accessibility | Keyboard friendly, screen-reader labels and live regions, visible focus, respects "reduce motion", 44px+ touch targets |

## Project layout

```
index.html          page structure
css/styles.css      all styling (light + dark theme, print styles)
js/schemes.js       THE SCHEME DATABASE (edit this to add / change schemes)
js/matcher.js       eligibility engine (pure logic, unit-tested)
js/i18n.js          interface text in en / ta / hi
js/app.js           chat flow, results, filters, storage
tests/test.js       data-integrity + matcher tests  (node tests/test.js)
tests/e2e.js        full UI test in jsdom           (see below)
```

## Adding or updating a scheme

Open `js/schemes.js` and copy an existing entry:

```js
{
  id: 'my_scheme', lvl: 'c',            // 'c' = central, 's' = state (then add st: 'TN')
  cat: 'women',                         // agri | health | edu | housing | women | business | jobs | social
  link: 'https://official-site.gov.in/',
  rules: { gender: ['female'], ageMin: 21, ageMax: 60, inc: 250000, flags: ['bpl'] },
  n: T('English name', 'தமிழ் பெயர்', 'हिन्दी नाम'),
  d: T('What you get…', '…', '…'),
  e: T('Who can apply…', '…', '…')
}
```

Supported `rules` (all optional): `ageMin`, `ageMax`, `gender` (`female|male|other`),
`occ` (`farmer student salaried selfemp worker artisan vendor homemaker unemployed retired`),
`cat` (`general obc sc st`), `area` (`rural|urban`), `inc` (maximum family income per year in ₹),
`flags` (all required), `flagsAny` (at least one), `notFlags` (must not have) and
`anyOf: [{…}, {…}]` (either/or clauses). Add `closed: true` to show a
"new applications may be closed" notice.

Then run `node tests/test.js`. It checks that every scheme has all three languages, a valid
https link, valid codes, and that every scheme can actually be matched by some profile.

### Add another language

1. Copy the `en` block in `js/i18n.js` to a new key (e.g. `te`) and translate it.
2. Add the same language code to every `T(...)` in `js/schemes.js` (extend the `T` helper).
3. Add the code to `LANGS` in `js/app.js` and a button in the `#lang-seg` group in `index.html`.

## Tests

```
node tests/test.js                 # no dependencies

# full UI walk-through (needs jsdom)
mkdir /tmp/e2e && cd /tmp/e2e && npm init -y && npm i jsdom
node <path-to>/tests/e2e.js <path-to>/schemefinder
```

## Data accuracy: important

Scheme details were compiled from public sources and checked up to mid-2026. Welfare
schemes change often (amounts, eligibility, portals, even names after elections). Examples
from 2026: MGNREGA was replaced by VB-G RAM G, and West Bengal moved from Lakshmir Bhandar to
a new scheme, so Bengal is not included. **Please review `js/schemes.js` before public launch**
and re-check it regularly. Notes:

* A few Tamil Nadu entries link to the state portal (`tn.gov.in`) or e-Sevai instead of a
  scheme-specific site because no stable dedicated page was confirmed. Replace with the
  exact portal URL when you have it.
* Eligibility rules are simplified summaries. The concerned department makes the final call,
  and the app says so on every page.
* Hindi and Tamil texts should be proof-read by native speakers before launch.
* State names are shown in English in every language.

## Privacy

No analytics, no cookies, no server. Answers and bookmarks are kept in the browser's
`localStorage` only, and the "Clear saved data" link in the footer removes them.
