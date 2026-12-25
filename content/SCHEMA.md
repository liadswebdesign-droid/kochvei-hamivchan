# Content schema (shared contract — app, nikud pipeline, content writers)

Folder layout (one owner per folder):

```
content/src/            ← SOURCE, Hebrew WITHOUT nikud (writers own these)
  passages/<id>.json
  word-problems.json
  picture-riddles.json
  bonus/analogies.json, bonus/series.json, bonus/sentences.json, bonus/odd-one-out.json
  stage2/pairs.json, stage2/sentences.json, stage2/problems.json   ← Stage B (space world)
  ui.json               ← every UI / instruction / feedback / companion line
content/nikud/          ← pipeline cache, diffs, adjudications (pipeline owns)
content/build/          ← OUTPUT: same files, every Hebrew string vocalized (pipeline writes; app reads)
tools/nikud/            ← pipeline code
app/                    ← the PWA; copies content/build → app/public/content at build time
```

## Text rules (all files)
- Source Hebrew is **ktiv male, no nikud at all** (no points or cantillation in U+0591–U+05C7, EXCEPT the punctuation
  maqaf U+05BE, paseq U+05C0, sof pasuq U+05C3 and nun hafukha U+05C6, which are allowed; maqaf is required, see below).
  The pipeline adds nikud. Never hand-vocalize in `src/`.
- Exception: a word whose reading is ambiguous even in context may carry a hint: `{{word|vocalized}}`
  e.g. `{{ספר|סֵפֶר}}`. The pipeline uses the hint as a 4th vote (it still checks it).
- Bold emphasis, as the official booklet bolds key words ("**אין**", "**אינן**", "**גם**", "**בלי מקום בתבנית**"):
  wrap the words in `**…**` in any string (stem, option, passage line, explanation, ui.json). The app shows them as
  bold; the markers are never displayed, measured or compared. They must pair up, a bold span is never empty and has no
  space just inside the markers, and a single `*` is an error (tools/check-content enforces this). The nikud pipeline
  treats `**` as punctuation: it keeps it in place and never inside a word. A hint may sit inside bold: `**{{ספר|סֵפֶר}}**`.
- Numbers stay as digits. Use the real maqaf (U+05BE) after one-letter prefixes before digits: `בְּ־8` is written `ב־8` in src.
- Kid-facing register: grade 2, short sentences, warm, no slang. Addressing the child: plural like the official
  booklet ("קראו", "הקיפו", "ענו") in instructions; companion lines are gender-neutral or plural.
- Every string field that holds Hebrew is listed below; anything else (ids, numbers, enums) is never vocalized.

## passages/<id>.json
```json
{
  "id": "inf-01",                    // inf-NN = informational, story-NN = story
  "kind": "informational",           // "informational" | "story"
  "pool": "exam",                    // optional; only "exam" is allowed (see below), omit for a practice passage
  "title": "הטללית",
  "level": 2,                        // 1 easier … 3 = official difficulty or above
  "paragraphs": [                     // FIXED line breaks: line numbers are cited by questions
    ["line 1 text …", "line 2 text …"],
    ["line 3 …"]
  ],
  "image": null,                      // optional filename in app/public/img/passages/, or null
  "imageCaption": null,               // Hebrew, optional
  "questions": [
    {
      "id": "inf-01-q1",
      "type": "detail",               // detail | vocab | reference | purpose | not-answered | synonyms | inference | why | title | sequence
      "lineRef": [5, 6],              // optional: lines cited in the stem
      "stem": "מדוע הטללית נקראת צמח טורף?",
      "options": ["…", "…", "…", "…"],// exactly 4, in display order א ב ג ד
      "answer": 1,                    // 0-based index
      "explain": "…"                  // 1–2 short kid sentences shown after a wrong answer; may cite the line
    }
  ]
}
```
**Exam pool.** A passage with `"pool": "exam"` is used only by the mock exam (מבחן דמה); practice, review sessions and the Detective game never show it. Its id is `exam-inf-NN` / `exam-story-NN` (the `exam-` prefix if and only if `pool` is `"exam"`), question ids `exam-inf-NN-qN`. Without any exam passage the mock exam falls back to the practice bank.

Line length: 7–11 words per line (the official booklet is ~10). Passage length: 14–26 lines. 5–7 questions.

## word-problems.json
```json
[{
  "id": "wp-001", "level": 2,
  "topic": "legs",                    // free tag: legs | money | time | groups | rounds | leftovers | compare | …
  "stem": "…",
  "options": ["ב־8", "ב־10", "ב־12", "ב־14"],
  "answer": 2,
  "check": "4*4 - 5*2... (JS expression that evaluates to the numeric value of the right option)",
  "checkValue": 12,                   // must equal eval(check) and the number in options[answer]
  "explain": "…",
  "hint": "…"                          // shown before the 2nd try
}]
```
Distractors are typical mistakes (wrong operation, forgot a step, counted only one group), never random.

## picture-riddles.json
Icons are ids from the app's icon set (flower, star, gem, key, house, car, sun, apple, heart, moon, ball, fish).
```json
[{ "id": "pr-01", "level": 1,
   "rows": [ {"terms": ["flower","flower"], "total": 6},
             {"terms": ["flower","flower","star"], "total": 14} ],
   "ask": "star", "options": [3,4,6,8], "answer": 3 }]
```
No Hebrew in this file (the instruction lives in ui.json). Solution must be unique; validate by brute force 0–30.

## bonus/*.json
Same shape as a passage question (`id, type, stem, options[4], answer, explain`) plus `"level"`.

## stage2/*.json (Stage B written banks)
Shared by all three: exactly the fields shown, 4 distinct options, `answer` 0-based, each answer position used in 20–30%
of the bank. `mistakes` has 4 entries: `null` at the answer, a mistake tag at every wrong option. A tag must be in the list
below or have a ui key `s2.mistake.<tag>`. Items are original: never a copy or a light rewording of a published question.

### stage2/pairs.json: 60 items, levels 15 / 25 / 20
```json
{ "id": "s2p-001", "level": 1, "relation": "sound",
  "stem": ["חתול", "יללה"],                        // [first word, second word]; the ORDER matters
  "options": [["…","…"], ["…","…"], ["…","…"], ["…","…"]], "answer": 2,
  "relationOptions": ["home", "sound", "part"],    // the naming step: 3 relation ids incl. the right one
  "mistakes": ["reversed", "topic", null, "weak"], "explain": "…" }
```
- `relation`: sound, young, home, workplace, product, tool-action, material, category, part, unit, degree, opposite,
  container, movement, sequence, cause, symbol, covering, group, lack. Each has a ui sentence `s2.rel.<id>` about "the first
  word" and "the second word", and the item's word order must fit that sentence.
- Tags: `reversed` (right relation, wrong order), `topic` (same subject as the stem or the answer, another relation),
  `weak` (the two words go together, but in no clear relation of this kind), `other-relation` (a clear relation, not this one).
- Exactly one option fits the relation in the right order. At least one option is `reversed` or `topic`.

### stage2/sentences.json: 50 items, levels 12 / 20 / 18
```json
{ "id": "s2s-001", "level": 2, "type": "concession",
  "stem": "… {1} … {2} …",                          // 1–3 blanks, numbered in reading order, each a whole word
  "options": [["…","…"], ["…","…"], ["…","…"], ["…","…"]],   // one word (or short phrase) per blank
  "answer": 0, "mistakes": [null, "second", "first", "link"], "hint": "…", "explain": "…" }
```
- `type`: concession, cause, condition, unreal, time, correlation, paired, contrast, purpose, collocation.
- Tags: `first` / `second` / `third` (that blank does not fit; the others may), `link` (the linking word says the wrong
  thing: reason instead of contrast…), `tense` (time does not agree), `meaning` (good grammar, but the sentence makes no sense).
- Every option is grammatical in its place as far as possible: gender, number and tense never give the answer away.

### stage2/problems.json: 60 items, levels 15 / 25 / 20
```json
{ "id": "s2w-001", "level": 2, "topic": "share-then-take",   // topic: free tag
  "stem": "…", "steps": ["…", "…"],                          // 1–3 short questions that lead to the solution, in order
  "stepValues": [6, 18],                                     // the number each step gives; the last equals checkValue
  "options": ["18", "6", "24", "9"], "answer": 0,            // exactly one number in each option
  "check": "24/4*3", "checkValue": 18,                       // eval(check) == checkValue == the number in options[answer]
  "mistakes": [null, "early", "operation", "near"], "hint": "…", "explain": "…" }
```
- Tags: `early` (stopped one step too soon), `operation` (wrong operation), `skipped` (left out a step or a number), `near`
  (one off, or one group off), `constraint` (breaks one of the conditions, as in digit puzzles).

## ui.json
Flat object `{ "key": "Hebrew text" }`. Keys are dotted: `home.title`, `reading.instructions`, `math.a.title`,
`feedback.correct.1` … The app never hard-codes Hebrew; it reads ui.json (build version).

## Build output
`content/build/**` mirrors `content/src/**` exactly, same keys and order, with every Hebrew string replaced by its
vocalized form (NFC-normalized, marks in canonical order). The app treats build files as read-only data.
