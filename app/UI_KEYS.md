# UI text keys

Every Hebrew string the app shows comes from `ui.json` through these keys. The values below are **unvocalized
placeholders** (from `app/dev-fixtures/ui.json`); the content team writes the final text into `content/src/ui.json`
and the nikud pipeline vocalizes it into `content/build/ui.json`.

- `{name}`, `{n}`, `{total}`, `{bound}`, `{example}`, `{a}`, `{b}`, `{c}`, `{lines}`, `{score}`, `{max}`, `{min}`, `{pos}`, `{goal}`, `{time}` are filled in by the app. Keep them
  exactly as written (Latin, curly braces). A number placeholder after a one-letter prefix takes the real maqaf: `מ־{bound}`.
- Addressing the child: plural in instructions ("קראו", "פתרו"), gender-neutral or plural in companion lines.
- `npm run build` fails if `content/build/ui.json` lacks any key in this list (scripts/content.mjs).
- Total: 942 keys. Regenerate this file with `npm run ui-keys`.

## App

| Key | Placeholder (unvocalized) |
|---|---|
| `app.previewBanner` | תצוגה מקדימה: תוכן לבדיקה בלבד |
| `app.loadError` | אופס, משהו לא נטען. נסו לסגור ולפתוח שוב |

## Shared buttons

| Key | Placeholder (unvocalized) |
|---|---|
| `common.continue` | המשך |
| `common.check` | בדיקה |
| `common.back` | חזרה |
| `common.cancel` | ביטול |

## Profiles

| Key | Placeholder (unvocalized) |
|---|---|
| `profile.welcome` | שלום! בואו נכיר |
| `profile.nameLabel` | איך קוראים לך? |
| `profile.namePlaceholder` | השם שלי |
| `profile.next` | הלאה |
| `profile.pickCompanionNamed` | {name}, מי יצטרף למסע? |
| `profile.start` | יוצאים לדרך! |
| `profile.whoPlays` | מי משחק עכשיו? |
| `profile.add` | פרופיל חדש |
| `profile.switch` | החלפת פרופיל |

## Companion names (one per entry in src/config.js)

| Key | Placeholder (unvocalized) |
|---|---|
| `companion.fox` | שועלי |
| `companion.bunny` | ארנבי |
| `companion.unicorn` | קשתית |
| `companion.owl` | ינשופי |
| `companion.panda` | פנדי |
| `companion.kitten-astronaut` | מיצי החללית |
| `companion.baby-dragon` | דרקוני |
| `companion.dolphin` | דולפי |

## World map

| Key | Placeholder (unvocalized) |
|---|---|
| `map.hello` | היי {name}! |
| `map.stars` | {n} כוכבים |
| `map.countdown` | עוד {n} ימים למבחן |
| `map.countdown.one` | המבחן מחר! |
| `map.countdown.today` | היום המבחן. בהצלחה! |
| `map.locked` | בקרוב |
| `map.level` | שלב {n} |
| `map.review` | {n} לחזרה |
| `map.parent` | אזור הורים |
| `map.mock.best` | {score} מתוך {max} |
| `map.mock.none` | מבחן ראשון מחכה |
| `map.album` | אלבום |
| `map.games` | משחקים |
| `map.streak` | {n} ימים ברצף |

## Island names

| Key | Placeholder (unvocalized) |
|---|---|
| `island.reading` | קריאה |
| `island.exercises` | תרגילים |
| `island.missing` | המספר החסר |
| `island.wordProblems` | בעיות מילוליות |
| `island.riddles` | חידות בציורים |
| `island.bonus` | אי הבונוס |
| `island.mock` | מבחן דמה |

## Instructions

| Key | Placeholder (unvocalized) |
|---|---|
| `instr.reading` | קראו את הקטע וענו על השאלות |
| `instr.exercises` | פתרו את התרגיל |
| `instr.missing` | השלימו את המספר החסר |
| `instr.inequality` | כתבו מספר שמתאים, כך שהתרגיל יהיה נכון |
| `instr.wordProblems` | קראו את השאלה והקיפו את התשובה הנכונה |
| `instr.riddles` | בתרגילים שלפניכם החליפו חלק מהמספרים בציורים. כל ציור מתאים למספר מסוים. ציורים זהים מתאימים למספרים זהים |
| `instr.riddles.ask` | איזה מספר מסתתר מאחורי |
| `instr.digit` | בתרגילים שלפניכם החליפו ספרה אחת בצורה. כל צורה מתאימה לספרה מסוימת. צורות זהות מתאימות לספרות זהות |
| `instr.digit.ask.triangle` | איזו ספרה מסתתרת במשולש? |
| `instr.digit.ask.square` | איזו ספרה מסתתרת בריבוע? |
| `instr.digit.ask.circle` | איזו ספרה מסתתרת בעיגול? |
| `instr.bonus.analogy` | בחרו את המילה שמשלימה את הזוג |
| `instr.bonus.sentence` | השלימו את המשפט |
| `instr.bonus.series` | מצאו את המספר הבא בסדרה |
| `instr.bonus.odd-one-out` | איזו מילה לא שייכת? |
| `instr.bonus.shape-series` | גלו מה החוק של הסדרה, ובחרו את הצורה המתאימה |

## Answer labels

| Key | Placeholder (unvocalized) |
|---|---|
| `mc.label.1` | א |
| `mc.label.2` | ב |
| `mc.label.3` | ג |
| `mc.label.4` | ד |

## Number pad (screen-reader labels)

| Key | Placeholder (unvocalized) |
|---|---|
| `numpad.label` | לוח מספרים |
| `numpad.backspace` | מחיקת ספרה |

## Practice screen

| Key | Placeholder (unvocalized) |
|---|---|
| `practice.progress` | שאלה {n} מתוך {total} |
| `practice.quit` | יציאה למפה |
| `practice.review` | שאלה לחזרה |
| `practice.toPassage` | לקטע |
| `practice.toQuestion` | לשאלה |
| `practice.lines` | שורות {lines} |
| `practice.line` | שורה {lines} |

## Feedback after an answer

| Key | Placeholder (unvocalized) |
|---|---|
| `feedback.correct.1` | כל הכבוד! |
| `feedback.correct.2` | יפה מאוד! |
| `feedback.correct.3` | מעולה! |
| `feedback.correct.4` | בדיוק! |
| `feedback.secondTry` | הצלחתם בניסיון השני! |
| `feedback.star` | עוד כוכב לאוסף |
| `feedback.tryAgain` | כמעט! נסו שוב |
| `feedback.explain` | בואו נבין יחד |
| `feedback.answerWas` | התשובה הנכונה: |
| `feedback.lookAtLines` | חפשו את התשובה בשורות המסומנות בקטע |
| `feedback.ineq.greater` | כל מספר גדול מ־{bound} מתאים. למשל {example} |
| `feedback.ineq.less` | כל מספר קטן מ־{bound} מתאים. למשל {example} |
| `feedback.riddle.solution` | כך מגלים את המספרים, שורה אחרי שורה: |
| `feedback.digit.solution` | כך נראה התרגיל עם הספרה הנכונה: |

## Hints for generated math items

| Key | Placeholder (unvocalized) |
|---|---|
| `hint.exercise.add` | חברו קודם את העשרות, ואחר כך את האחדות |
| `hint.exercise.sub` | החסירו קודם את העשרות, ואחר כך את האחדות |
| `hint.exercise.mul` | כפל הוא חיבור חוזר: {a} פעמים {b} |
| `hint.missing.add` | כמה צריך להוסיף ל־{a} כדי להגיע ל־{c}? |
| `hint.missing.sub` | כמה צריך להוריד מ־{a} כדי להגיע ל־{c}? |
| `hint.missing.subFirst` | מאיזה מספר מורידים {a} ומקבלים {c}? נסו לחבר {c} ועוד {a} |
| `hint.missing.mul` | באיזה מספר כופלים את {a} כדי לקבל {c}? |
| `hint.ineq.same` | שני הצדדים מתחילים באותו מספר. מספיק להשוות את המספר השני |
| `hint.ineq.near` | המספרים הראשונים כמעט שווים. בדקו בכמה הם שונים |
| `hint.riddle` | התחילו מהשורה שבה יש רק סוג אחד של ציור |
| `hint.digit` | נסו להציב ספרה במקום הצורה ובדקו אם יוצא נכון |

## Results screen

| Key | Placeholder (unvocalized) |
|---|---|
| `results.title` | סיימתם את הסבב! |
| `results.perfect` | בלי אף טעות! |
| `results.good` | עבודה יפה! |
| `results.keepGoing` | כל תרגול מחזק. ממשיכים! |
| `results.score` | {n} מתוך {total} נכון כבר בניסיון הראשון |
| `results.levelUp` | עליתם לשלב {n}! |
| `results.again` | עוד סבב |
| `results.toMap` | חזרה למפה |
| `results.reviewAdded` | {n} שאלות יחזרו בסבב הבא |

## Shape-pattern tiles (screen-reader labels built by src/lib/shapes.js tileLabel)

| Key | Placeholder (unvocalized) |
|---|---|
| `shape.name.circle` | עיגול |
| `shape.names.circle` | עיגולים |
| `shape.name.square` | ריבוע |
| `shape.names.square` | ריבועים |
| `shape.name.triangle` | משולש |
| `shape.names.triangle` | משולשים |
| `shape.name.star` | כוכב |
| `shape.names.star` | כוכבים |
| `shape.name.heart` | לב |
| `shape.names.heart` | לבבות |
| `shape.name.diamond` | מעוין |
| `shape.names.diamond` | מעוינים |
| `shape.name.arrow` | חץ |
| `shape.names.arrow` | חצים |
| `shape.name.hexagon` | משושה |
| `shape.names.hexagon` | משושים |
| `shape.color.blue` | כחול |
| `shape.colors.blue` | כחולים |
| `shape.color.yellow` | צהוב |
| `shape.colors.yellow` | צהובים |
| `shape.color.red` | אדום |
| `shape.colors.red` | אדומים |
| `shape.dir.0` | למעלה |
| `shape.dir.45` | למעלה וימינה |
| `shape.dir.90` | ימינה |
| `shape.dir.135` | למטה וימינה |
| `shape.dir.180` | למטה |
| `shape.dir.225` | למטה ושמאלה |
| `shape.dir.270` | שמאלה |
| `shape.dir.315` | למעלה ושמאלה |
| `shape.empty` | ריק |
| `shape.empty.pl` | ריקים |
| `shape.points` | מצביע {dir} |
| `shape.points.pl` | מצביעים {dir} |
| `shape.half` | החצי הצבוע {dir} |
| `shape.gap` | צורה חסרה |

## Test simulation (booklet, examples, stop page, results and mistakes review)

| Key | Placeholder (unvocalized) |
|---|---|
| `sim.start.title` | מבחן דמה |
| `sim.start.intro` | חוברת כמו במבחן האמיתי: קוראים, מקיפים תשובות וכותבים מספרים. בלי ציונים מפחידים, רק מתרגלים |
| `sim.mode.title` | איך נתרגל? |
| `sim.mode.timed` | כמו במבחן |
| `sim.mode.timed.sub` | שעון חול עדין שמתמלא לאט |
| `sim.mode.free` | בלי שעון |
| `sim.mode.free.sub` | בקצב שלי, בלי לחץ |
| `sim.start.pick` | בחרו מבחן |
| `sim.start.name` | מבחן {n} |
| `sim.start.endless` | מבחן אקראי |
| `sim.start.endless.sub` | שאלות חדשות בכל פעם |
| `sim.start.best` | הכי טוב: {score} מתוך {max} |
| `sim.start.new` | עוד לא נעשה |
| `sim.start.resume` | יש מבחן שנעצר באמצע |
| `sim.start.resumeBtn` | להמשיך |
| `sim.start.discard` | לוותר עליו |
| `sim.rotate.title` | סובבו את הטאבלט |
| `sim.rotate.text` | ככה הדף נראה כמו החוברת במבחן |
| `sim.rotate.close` | אפשר גם ככה |
| `sim.cover.title` | מבחן סינון כיתה ב׳ |
| `sim.cover.name` | מבחן דמה {n} |
| `sim.cover.endless` | מבחן דמה אקראי |
| `sim.cover.hello` | {name}, בואו נתחיל! אני כאן לידכם |
| `sim.cover.open` | פותחים את החוברת |
| `sim.cover.timed` | שעון החול יתמלא לאט. אם הזמן יעבור, אפשר עדיין לסיים בנחת |
| `sim.cover.free` | בלי שעון, בקצב שלכם |
| `sim.part1.title` | חלק ראשון: קטעי קריאה ושאלות |
| `sim.part1.instr` | קראו את קטע המידע שלפניכם וענו על השאלות שאחריו. |
| `sim.part1.storyInstr` | קראו את הסיפור שלפניכם וענו על השאלות שאחריו. |
| `sim.part1.questions` | כעת, ענו על השאלות שלפניכם. הקיפו את התשובה הנכונה בכל שאלה. |
| `sim.part2.title` | חלק שני: שאלות בחשבון |
| `sim.taskA.title` | משימה א׳: תרגילים |
| `sim.taskA.instr` | פתרו את התרגילים שלפניכם. |
| `sim.taskB.title` | משימה ב׳: המספר החסר |
| `sim.taskB.instr` | כתבו בכל תרגיל את המספר החסר כך שהתרגיל יהיה נכון. |
| `sim.taskB.ineq` | לפניכם תרגילי אי־שוויון. בכל תרגיל, השלימו מספר כך שאי־השוויון יתקיים. |
| `sim.taskC.title` | משימה ג׳: בעיות מילוליות |
| `sim.taskC.instr` | קראו כל בעיה והקיפו את התשובה הנכונה. |
| `sim.taskD.title` | משימה ד׳: חידות בציורים |
| `sim.next` | עברו לעמוד הבא. |
| `sim.nav.next` | לעמוד הבא |
| `sim.nav.prev` | לעמוד הקודם |
| `sim.page` | עמוד {n} |
| `sim.stop.title` | עצרו! |
| `sim.stop.text` | עברו לעמוד הבא רק לאחר שתקבלו הוראה לכך מהמורה. |
| `sim.stop.wait` | סיימתם את החלק הראשון! עכשיו נושמים עמוק ומחכים ביחד להוראה |
| `sim.stop.go` | אפשר להמשיך! עברו לעמוד הבא |
| `sim.stop.btn` | ממשיכים לחלק השני |
| `sim.end.title` | סוף המבחן |
| `sim.end.text` | כל הכבוד על העבודה! כשתהיו מוכנים, לחצו על הכפתור |
| `sim.end.finish` | סיימתי |
| `sim.end.unanswered` | נשארו {n} שאלות בלי תשובה. רוצים לחזור אליהן? |
| `sim.end.goBack` | חוזרים לשאלות |
| `sim.end.finishAnyway` | מסיימים בכל זאת |
| `sim.quit` | יציאה מהמבחן |
| `sim.quit.confirm` | לצאת מהמבחן? התשובות עד עכשיו נשמרות, ואפשר להמשיך אחר כך |
| `sim.quit.yes` | כן, יוצאים |
| `sim.timer.label` | שעון חול |
| `sim.timer.over` | הזמן עבר — אפשר לסיים |
| `sim.timer.overSub` | אפשר להמשיך לסיים בנחת, בלי לחץ |
| `sim.example.tag` | דוגמה |
| `sim.example.unscored` | הדוגמה לא נספרת בציון |
| `sim.example.go` | מוכנים, מתחילים |
| `sim.example.reading.say` | בואו נעשה דוגמה יחד. קוראים את הקטע הקטן, ואז מקיפים את התשובה הנכונה |
| `sim.example.reading.line1` | ביום חם הכלב ישן בצל העץ. |
| `sim.example.reading.line2` | כשהתעורר, הוא שתה מים קרים. |
| `sim.example.reading.q` | איפה ישן הכלב? |
| `sim.example.reading.o1` | בצל העץ |
| `sim.example.reading.o2` | בתוך הבית |
| `sim.example.reading.o3` | ליד הים |
| `sim.example.reading.o4` | על הספה |
| `sim.example.A.say` | כאן פותרים תרגילים וכותבים את התוצאה. הדוגמה כבר פתורה, ואפשר לראות איך כותבים |
| `sim.example.B.say` | כאן מחפשים את המספר החסר. כמה צריך להוסיף ל־5 כדי לקבל 9? כותבים 4 |
| `sim.example.B.ineq` | באי־שוויון מספיק מספר אחד שמתאים. כאן אפשר לכתוב כל מספר שגדול מ־2, למשל 5 |
| `sim.example.C.say` | בבעיה מילולית קוראים לאט, חושבים, ומקיפים את התשובה הנכונה |
| `sim.example.C.stem` | לדן יש 5 גולות. הוא קיבל עוד 3 גולות. כמה גולות יש לו עכשיו? |
| `sim.example.D.say` | בכל ציור מסתתר מספר. שני פרחים הם 6, אז כל פרח הוא 3. מקיפים את התשובה |
| `sim.res.title` | סיימתם את מבחן הדמה! |
| `sim.res.sub` | לשבת ולהתרכז כל כך הרבה זמן זה לא פשוט. כל הכבוד! |
| `sim.res.score` | {score} מתוך {max} |
| `sim.res.scoreLabel` | התשובות הנכונות |
| `sim.res.byTask` | בכל חלק |
| `sim.res.reading` | קטעי קריאה |
| `sim.res.time` | זמן: {min} דקות |
| `sim.res.timeOver` | זה לקח קצת יותר משעור, וזה בסדר גמור |
| `sim.res.look` | בואו נסתכל יחד על הטעויות |
| `sim.res.noMistakes` | אין אף טעות. מדהים! |
| `sim.res.done` | סיום |
| `sim.res.more` | למבחנים |
| `sim.rev.title` | בואו נבין יחד |
| `sim.rev.count` | {pos} מתוך {total} |
| `sim.rev.yours` | התשובה שסימנתם: |
| `sim.rev.none` | לא סימנתם תשובה |
| `sim.rev.hint` | רמז: |
| `sim.rev.next` | הבאה |
| `sim.rev.prev` | הקודמת |
| `sim.rev.finish` | סיימנו |

## Parent screen (plain unvocalized Hebrew is fine: an adult reads it)

| Key | Placeholder (unvocalized) |
|---|---|
| `parent.title` | אזור הורים |
| `parent.close` | יציאה |
| `parent.pin.set` | בחרו קוד בן 4 ספרות |
| `parent.pin.confirm` | הקלידו שוב לאישור |
| `parent.pin.enter` | הקלידו את הקוד |
| `parent.pin.wrong` | הקוד לא נכון, נסו שוב |
| `parent.pin.mismatch` | הקודים לא תואמים. נתחיל מחדש |
| `parent.pin.forgot` | שכחתי |
| `parent.pin.gate` | כדי לאפס את הקוד, פתרו: כמה זה {a} × {b}? |
| `parent.pin.gateWrong` | לא מדויק, נסו שוב |
| `parent.pin.locked` | יותר מדי ניסיונות. אפשר לנסות שוב בעוד {time} |
| `parent.pin.digits` | הקוד |
| `parent.nodata` | עדיין אין נתונים |
| `parent.acc.title` | אחוזי הצלחה בניסיון הראשון |
| `parent.acc.count` | {n} שאלות |
| `parent.skill.exercises` | תרגילים |
| `parent.skill.missing` | מספר חסר |
| `parent.skill.inequality` | אי־שוויון |
| `parent.skill.wordProblems` | בעיות מילוליות |
| `parent.skill.riddles` | חידות בציורים |
| `parent.skill.bonus` | בונוס |
| `parent.reading` | הבנת הנקרא |
| `parent.type.detail` | פרט בטקסט |
| `parent.type.vocab` | משמעות מילה |
| `parent.type.reference` | למי או למה מתייחסת מילה |
| `parent.type.purpose` | מטרת משפט |
| `parent.type.not-answered` | על מה הקטע לא עונה |
| `parent.type.synonyms` | מילים נרדפות |
| `parent.type.inference` | הסקה |
| `parent.type.why` | מדוע |
| `parent.type.title` | בחירת כותרת |
| `parent.type.sequence` | סדר אירועים |
| `parent.type.other` | שאלות קריאה אחרות |
| `parent.minutes.title` | דקות תרגול ב־14 הימים האחרונים |
| `parent.minutes.total` | סה״כ {n} דקות |
| `parent.today` | סבבים היום: {n} מתוך {goal} (הערכה) |
| `parent.sims.title` | מבחני דמה |
| `parent.sims.none` | עדיין לא נעשה מבחן דמה |
| `parent.sims.date` | תאריך |
| `parent.sims.sim` | מבחן |
| `parent.sims.score` | ציון |
| `parent.sims.time` | דקות |
| `parent.sims.mode` | מצב |
| `parent.sims.trend` | מגמה |
| `parent.sims.endless` | אקראי |
| `parent.sims.timed` | שעון |
| `parent.sims.free` | חופשי |
| `parent.sims.t.reading` | קריאה |
| `parent.sims.t.A` | א׳ |
| `parent.sims.t.B` | ב׳ |
| `parent.sims.t.C` | ג׳ |
| `parent.sims.t.D` | ד׳ |
| `parent.trend.up` | עלייה |
| `parent.trend.down` | ירידה |
| `parent.trend.same` | ללא שינוי |
| `parent.mistakes.title` | 20 הטעויות האחרונות |
| `parent.mistakes.none` | אין טעויות להצגה |
| `parent.mistakes.sim` | מבחן דמה |
| `parent.settings.title` | הגדרות |
| `parent.set.timeMode` | מצב ברירת מחדל במבחן דמה |
| `parent.set.timed` | עם שעון (45 דקות) |
| `parent.set.free` | בלי שעון |
| `parent.set.sound` | צלילים |
| `parent.set.on` | פועל |
| `parent.set.off` | כבוי |
| `parent.set.goal` | יעד יומי: מספר סבבים |
| `parent.set.reset` | איפוס ההתקדמות של {name} |
| `parent.set.resetConfirm` | למחוק את כל ההתקדמות, התוצאות והטעויות של {name}? אי אפשר לשחזר. |
| `parent.set.resetYes` | כן, לאפס |
| `parent.set.resetDone` | ההתקדמות אופסה |
| `parent.set.delete` | מחיקת הפרופיל של {name} |
| `parent.set.deleteConfirm` | למחוק את הפרופיל של {name} ואת כל הנתונים שלו? אי אפשר לשחזר. |
| `parent.set.deleteYes` | כן, למחוק |
| `parent.device.title` | המכשיר הזה |
| `parent.device.code` | קוד המכשיר |
| `parent.device.note` | האפליקציה שולחת נתוני שימוש אנונימיים בלבד (כמה דקות בשימוש), בלי שמות ובלי תשובות. |
| `parent.device.send` | שליחת נתוני שימוש |
| `parent.stage2` | שלב ב׳: עולם החלל |
| `parent.skill.s2-words` | קשרים בין מילים |
| `parent.skill.s2-sentences` | השלמת משפטים |
| `parent.skill.s2-problems` | בעיות מילוליות, שלב ב׳ |
| `parent.skill.s2-numbers` | מספר חסר בציור |
| `parent.skill.s2-shapes` | חוקיות בצורות |
| `parent.mistakes.figure` | שאלה עם ציור |
| `parent.mistakes.digits` | חידת ספרות |
| `parent.set.testDate2` | תאריך המבחן, שלב ב׳ |
| `parent.set.testDate2.note` | בלי תאריך, במפה יופיע שהמבחן מתוכנן למרץ–אפריל. |
| `parent.set.testDate2.clear` | מחיקת התאריך |

## Sticker album (T5)

| Key | Placeholder (unvocalized) |
|---|---|
| `album.title` | האלבום שלי |
| `album.count` | {n} מתוך {total} |
| `album.locked` | מדבקה שעוד מחכה לכם |
| `album.streak` | {n} ימים ברצף |
| `album.streak.one` | יום ראשון ברצף |
| `album.how` | איך מקבלים מדבקה? |
| `album.rule.threeStars` | הסבב הראשון של היום עם שלושה כוכבים |
| `album.rule.fiveSessions` | כל חמישה סבבים |
| `album.rule.streak` | כל יומיים ברצף, עד 10 ימים |
| `album.rule.mock` | כל מבחן דמה עד הסוף |
| `album.rule.gold` | האלבום מלא? כל פרס הוא כוכב זהב |
| `album.gold` | {n} כוכבי זהב |
| `album.gold.one` | כוכב זהב אחד |

## Sticker reward (T5)

| Key | Placeholder (unvocalized) |
|---|---|
| `sticker.new` | מדבקה חדשה! |
| `sticker.gold` | כוכב זהב! |
| `sticker.reason.three-stars` | סבב עם שלושה כוכבים! |
| `sticker.reason.five-sessions` | עוד חמישה סבבים! |
| `sticker.reason.streak` | {n} ימים ברצף! |
| `sticker.reason.mock` | סיימתם מבחן דמה! |
| `sticker.toAlbum` | לאלבום |
| `sticker.ok` | יופי! |

## Mini-games corner (T5)

| Key | Placeholder (unvocalized) |
|---|---|
| `games.title` | משחקים |
| `games.best` | השיא: {n} |
| `games.new` | עוד לא שיחקתם |
| `games.race.title` | מרוץ חשבון |
| `games.race.how` | פתרו כמה שיותר תרגילים לפני שהזמן נגמר |
| `games.catch.title` | תפסו את המספר |
| `games.catch.how` | געו בבועה עם מספר שמתאים לתרגיל |
| `games.detective.title` | בלש השורות |
| `games.detective.how` | מצאו באיזו שורה כתובה המילה, וגעו בשורה |
| `games.builder.title` | חידות בציורים — בונים |
| `games.builder.how` | גררו ציורים לשורה עד שהחשבון יוצא נכון |

## Inside a mini-game (T5)

| Key | Placeholder (unvocalized) |
|---|---|
| `game.start` | יוצאים! |
| `game.time` | זמן |
| `game.quit` | יציאה למשחקים |
| `game.over` | הזמן נגמר! |
| `game.final` | {n} נקודות |
| `game.final.one` | נקודה אחת |
| `game.record` | שיא חדש! |
| `game.bestWas` | השיא שלכם: {n} |
| `game.again` | עוד פעם |
| `game.toGames` | למשחקים |
| `game.race.lap` | הקפה {n} |
| `game.detective.ask` | באיזו שורה כתוב |
| `game.detective.line` | שורה {n} |
| `game.builder.target` | צריך להגיע ל־{n} |
| `game.builder.got` | יצא {n}. נסו לשנות |
| `game.builder.clear` | ניקוי השורה |
| `game.builder.tray` | ציורים |

## Space world (Stage B)

| Key | Placeholder (unvocalized) |
|---|---|
| `s2.world.space` | עולם החלל |
| `s2.travel.space` | לעולם החלל |
| `s2.travel.sea` | לעולם הים |
| `s2.map.window` | המבחן מתוכנן למרץ–אפריל |
| `s2.planet.words` | כוכב הקשרים |
| `s2.planet.sentences` | כוכב המשפטים |
| `s2.planet.problems` | כוכב הבעיות |
| `s2.planet.numbers` | כוכב המספרים |
| `s2.planet.shapes` | כוכב הצורות |
| `s2.planet.back` | חזרה לחלל |
| `s2.planet.notReady` | הכוכב הזה עוד מתכונן לביקור. כדאי לחזור בקרוב! |
| `s2.instr.words` | גלו מה הקשר בין שתי המילים, ובחרו זוג עם אותו קשר |
| `s2.instr.sentences` | בחרו את המילים שמשלימות את המשפט |
| `s2.instr.problems` | קראו את הבעיה לאט, ופתרו אותה שלב אחרי שלב |
| `s2.instr.numbers` | גלו מה החוק של המספרים, ומצאו את המספר החסר |
| `s2.instr.shapes` | גלו מה החוק של הצורות, ובחרו את הצורה המתאימה |
| `s2.nf.ask` | איזה מספר מתאים במקום סימן השאלה? |
| `s2.nf.label.nfc` | בלונים, בכל בלון שלושה מספרים: שמאל למעלה, ימין למעלה, למטה |
| `s2.nf.label.nft` | דגלים, בכל דגל שלושה מספרים: שמאל למעלה, ימין למעלה, למטה |
| `s2.nf.label.nfp` | קיר של 6 לבנים, מלמעלה למטה ומשמאל לימין |
| `s2.nf.label.nfm` | מכונות של מספרים, משמאל לימין |
| `s2.nf.label.nff` | מספר אחד שיוצאים ממנו שני חצים: המספר בהתחלה, המספר למעלה, המספר למטה |
| `s2.nf.label.nfa` | קופסאות עם מספרים וחצים ביניהן, משמאל לימין |
| `s2.nf.label.nfr` | גלגל: המספר באמצע, ואחריו בכל חלק המספר הפנימי והמספר החיצוני |
| `s2.nf.label.nfb` | פרפרים: כנף שמאל למעלה, כנף שמאל למטה, כנף ימין למעלה, כנף ימין למטה, גוף |
| `s2.nf.label.nfh` | בתים: חלון שמאלי, חלון ימני, דלת, גג |
| `s2.nf.hint.nfc` | הסתכלו על הבלון הראשון. איך מגיעים משני המספרים שלמעלה למספר שלמטה? |
| `s2.nf.hint.nft` | הסתכלו על הדגל הראשון. איך מגיעים משני המספרים שלמעלה למספר שלמטה? |
| `s2.nf.hint.nfp` | מצאו לבנה שכל המספרים סביבה ידועים. איך היא קשורה לשתי הלבנים שמתחתיה? |
| `s2.nf.hint.nfm` | הסתכלו על השורה הראשונה. מה קרה למספר שנכנס? |
| `s2.nf.hint.nff` | בדקו כל חץ לבד. מה עושה החץ העליון, ומה עושה החץ התחתון? |
| `s2.nf.hint.nfa` | בדקו מה קורה למספר בכל מעבר בין שתי קופסאות. הסתכלו גם על החצים. |
| `s2.nf.hint.nfr` | בחרו חלק מלא בגלגל. איך שני המספרים שבו קשורים למספר שבאמצע? |
| `s2.nf.hint.nfb` | הסתכלו על הפרפר הראשון. איך שתי הכנפיים בכל צד קשורות למספר שעל הגוף? |
| `s2.nf.hint.nfh` | הסתכלו על הבית הראשון. איך החלונות קשורים לדלת ולגג? |
| `s2.nf.try.add` | נסו לחבר: כמה הם {a} ועוד {b}? |
| `s2.nf.try.sub` | נסו להחסיר: כמה הם {a} פחות {b}? |
| `s2.nf.try.mul` | נסו לכפול: כמה הם {a} כפול {b}? |
| `s2.nf.try.div` | נסו לחלק: כמה הם {a} לחלק ל־{b}? |
| `s2.nf.try.plus` | חברו {a} ועוד {b}. כמה עוד צריך כדי להגיע ל־{c}? |
| `s2.nf.try.minus` | חברו {a} ועוד {b}. כמה צריך להוריד כדי להגיע ל־{c}? |
| `s2.nf.try.subplus` | חשבו {a} פחות {b}. כמה עוד צריך כדי להגיע ל־{c}? |
| `s2.nf.try.subminus` | חשבו {a} פחות {b}. כמה עוד צריך להוריד כדי להגיע ל־{c}? |
| `s2.nf.try.addtimes` | חברו {a} ועוד {b}. איך ממשיכים משם ל־{c}? |
| `s2.nf.try.subtimes` | חשבו {a} פחות {b}. איך ממשיכים משם ל־{c}? |
| `s2.nf.try.add3` | נסו לחבר את שלושת המספרים: {a}, {b} וגם {n}. |
| `s2.nf.try.addsub` | חברו {a} ועוד {b}. מה עושים עם {n} כדי להגיע ל־{c}? |
| `s2.nf.try.step` | איך מגיעים מ־{a} ל־{c}? מוסיפים, מורידים או כופלים? בדקו שזה נכון גם במקום אחר. |
| `s2.nf.try.count` | ספרו את החצים בין {a} ל־{c}. בכמה המספר השתנה? |
| `s2.nf.rule.nfc.add` | מחברים את שני המספרים שלמעלה ומקבלים את המספר שלמטה |
| `s2.nf.rule.nfc.plus` | מחברים את שני המספרים שלמעלה ומוסיפים עוד {n} |
| `s2.nf.rule.nfc.minus` | מחברים את שני המספרים שלמעלה ומורידים {n} |
| `s2.nf.rule.nfc.mul` | כופלים את שני המספרים שלמעלה ומקבלים את המספר שלמטה |
| `s2.nf.rule.nft.sub` | מהמספר השמאלי מורידים את המספר הימני ומקבלים את המספר שלמטה |
| `s2.nf.rule.nft.subplus` | מהמספר השמאלי מורידים את המספר הימני ומוסיפים {n} |
| `s2.nf.rule.nft.subminus` | מהמספר השמאלי מורידים את המספר הימני, ואז מורידים עוד {n} |
| `s2.nf.rule.nft.addtimes` | מחברים את שני המספרים שלמעלה, ואז כופלים ב־{n} |
| `s2.nf.rule.nft.subtimes` | מהמספר השמאלי מורידים את המספר הימני, ואז כופלים ב־{n} |
| `s2.nf.rule.nfp.add` | מחברים שתי לבנים שכנות ומקבלים את הלבנה שמעליהן |
| `s2.nf.rule.nfp.diff` | כל לבנה היא ההפרש בין שתי הלבנים שמתחתיה: הגדול פחות הקטן |
| `s2.nf.rule.nfp.plus` | מחברים שתי לבנים שכנות ומוסיפים {n} |
| `s2.nf.rule.nfp.minus` | מחברים שתי לבנים שכנות ומורידים {n} |
| `s2.nf.rule.nfp.mul` | כופלים שתי לבנים שכנות ומקבלים את הלבנה שמעליהן |
| `s2.nf.rule.nfm.add` | המכונה מוסיפה את המספר שכתוב עליה |
| `s2.nf.rule.nfm.sub` | המכונה מורידה את המספר שכתוב עליה |
| `s2.nf.rule.nfm.mul` | המכונה כופלת במספר שכתוב עליה |
| `s2.nf.rule.nfm.div` | המכונה מחלקת במספר שכתוב עליה |
| `s2.nf.rule.nfm.times-plus` | המכונה הראשונה כופלת ב־{m}, והשנייה מוסיפה {n} |
| `s2.nf.rule.nfm.times-minus` | המכונה הראשונה כופלת ב־{m}, והשנייה מורידה {n} |
| `s2.nf.rule.nfm.plus-times` | המכונה הראשונה מוסיפה {m}, והשנייה כופלת ב־{n} |
| `s2.nf.rule.nfm.minus-times` | המכונה הראשונה מורידה {m}, והשנייה כופלת ב־{n} |
| `s2.nf.rule.nff.plus-plus` | החץ העליון מוסיף {m}, והחץ התחתון מוסיף {n} |
| `s2.nf.rule.nff.plus-minus` | החץ העליון מוסיף {m}, והחץ התחתון מוריד {n} |
| `s2.nf.rule.nff.times-plus` | החץ העליון כופל ב־{m}, והחץ התחתון מוסיף {n} |
| `s2.nf.rule.nff.times-minus` | החץ העליון כופל ב־{m}, והחץ התחתון מוריד {n} |
| `s2.nf.rule.nff.times-times` | החץ העליון כופל ב־{m}, והחץ התחתון כופל ב־{n} |
| `s2.nf.rule.nfa.step-plus` | כל חץ מוסיף {n} |
| `s2.nf.rule.nfa.step-minus` | כל חץ מוריד {n} |
| `s2.nf.rule.nfa.double` | כל חץ כופל ב־{n} |
| `s2.nf.rule.nfa.up-down` | חץ שעולה מוסיף {m}, וחץ שיורד מוריד {n} |
| `s2.nf.rule.nfa.count` | סופרים את החצים: כל חץ מוסיף {n} |
| `s2.nf.rule.nfa.countminus` | סופרים את החצים: כל חץ מוריד {n} |
| `s2.nf.rule.nfr.centre-add` | מחברים את המספר הפנימי למספר שבאמצע ומקבלים את המספר החיצוני |
| `s2.nf.rule.nfr.centre-mul` | כופלים את המספר הפנימי במספר שבאמצע ומקבלים את המספר החיצוני |
| `s2.nf.rule.nfr.add` | בכל חלק של הגלגל, שני המספרים ביחד הם המספר שבאמצע |
| `s2.nf.rule.nfr.mul` | בכל חלק של הגלגל כופלים את שני המספרים ומקבלים את המספר שבאמצע |
| `s2.nf.rule.nfb.add` | בכל צד מחברים את שתי הכנפיים ומקבלים את המספר שעל הגוף |
| `s2.nf.rule.nfb.sub` | בכל צד מורידים את הכנף התחתונה מהכנף העליונה ומקבלים את המספר שעל הגוף |
| `s2.nf.rule.nfb.mul` | בכל צד כופלים את שתי הכנפיים ומקבלים את המספר שעל הגוף |
| `s2.nf.rule.nfb.add-sub` | בצד שמאל מחברים את הכנפיים, ובצד ימין מורידים את התחתונה מהעליונה. שני הצדדים מגיעים למספר שעל הגוף |
| `s2.nf.rule.nfh.add3` | מחברים את שני החלונות ואת הדלת ומקבלים את הגג |
| `s2.nf.rule.nfh.addsub` | מחברים את שני החלונות, מורידים את הדלת ומקבלים את הגג |
| `s2.nf.rule.nfh.sum-diff` | הגג הוא שני החלונות ביחד, והדלת היא החלון השמאלי פחות החלון הימני |
| `s2.nf.rule.nfh.product-sum` | הגג הוא חלון כפול חלון, והדלת היא שני החלונות ביחד |
| `s2.nf.explain.add` | בדוגמה: {a} ועוד {b} הם {c}. ליד סימן השאלה: {d} ועוד {e} הם {f}. |
| `s2.nf.explain.add-in` | בדוגמה: {a} ועוד {b} הם {c}. ליד סימן השאלה: {k} ועוד כמה הם {f}? {f} פחות {k} הם {ans}. |
| `s2.nf.explain.sub` | בדוגמה: {a} פחות {b} הם {c}. ליד סימן השאלה: {d} פחות {e} הם {f}. |
| `s2.nf.explain.sub-first` | בדוגמה: {a} פחות {b} הם {c}. ליד סימן השאלה: ממה מורידים {e} ומקבלים {f}? {f} ועוד {e} הם {ans}. |
| `s2.nf.explain.sub-second` | בדוגמה: {a} פחות {b} הם {c}. ליד סימן השאלה: כמה מורידים מ־{d} כדי לקבל {f}? {d} פחות {f} הם {ans}. |
| `s2.nf.explain.mul` | בדוגמה: {a} כפול {b} הם {c}. ליד סימן השאלה: {d} כפול {e} הם {f}. |
| `s2.nf.explain.mul-in` | בדוגמה: {a} כפול {b} הם {c}. ליד סימן השאלה: {k} כפול כמה הם {f}? {k} כפול {ans} הם {f}. |
| `s2.nf.explain.div` | בדוגמה: {a} לחלק ל־{b} הם {c}. ליד סימן השאלה: {d} לחלק ל־{e} הם {f}. |
| `s2.nf.explain.plus` | בדוגמה: {a} ועוד {b} הם {s}, ועוד {n} הם {c}. ליד סימן השאלה: {d} ועוד {e} הם {t}, ועוד {n} הם {f}. |
| `s2.nf.explain.plus-in` | בדוגמה: {a} ועוד {b} הם {s}, ועוד {n} הם {c}. ליד סימן השאלה הולכים אחורה: {f} פחות {n} הם {r}, ואז {r} פחות {k} הם {ans}. |
| `s2.nf.explain.minus` | בדוגמה: {a} ועוד {b} הם {s}, פחות {n} הם {c}. ליד סימן השאלה: {d} ועוד {e} הם {t}, פחות {n} הם {f}. |
| `s2.nf.explain.minus-in` | בדוגמה: {a} ועוד {b} הם {s}, פחות {n} הם {c}. ליד סימן השאלה הולכים אחורה: {f} ועוד {n} הם {r}, ואז {r} פחות {k} הם {ans}. |
| `s2.nf.explain.subplus` | בדוגמה: {a} פחות {b} הם {s}, ועוד {n} הם {c}. ליד סימן השאלה: {d} פחות {e} הם {t}, ועוד {n} הם {f}. |
| `s2.nf.explain.subminus` | בדוגמה: {a} פחות {b} הם {s}, פחות {n} הם {c}. ליד סימן השאלה: {d} פחות {e} הם {t}, פחות {n} הם {f}. |
| `s2.nf.explain.addtimes` | בדוגמה: {a} ועוד {b} הם {s}, ואז {s} כפול {n} הם {c}. ליד סימן השאלה: {d} ועוד {e} הם {t}, ואז {t} כפול {n} הם {f}. |
| `s2.nf.explain.subtimes` | בדוגמה: {a} פחות {b} הם {s}, ואז {s} כפול {n} הם {c}. ליד סימן השאלה: {d} פחות {e} הם {t}, ואז {t} כפול {n} הם {f}. |
| `s2.nf.explain.add3` | בדוגמה: {a} ועוד {b} ועוד {m} הם {c}. ליד סימן השאלה: {d} ועוד {e} ועוד {n} הם {f}. |
| `s2.nf.explain.addsub` | בדוגמה: {a} ועוד {b} הם {s}, פחות {m} הם {c}. ליד סימן השאלה: {d} ועוד {e} הם {t}, פחות {n} הם {f}. |
| `s2.nf.explain.addsub-in` | בדוגמה: {a} ועוד {b} הם {s}, פחות {m} הם {c}. ליד סימן השאלה: {d} ועוד {e} הם {t}. כמה מורידים מ־{t} כדי לקבל {f}? {t} פחות {f} הם {ans}. |
| `s2.nf.explain.count` | בדוגמה מספר החצים הוא {b}: {a} ועוד {g} הם {c}. ליד סימן השאלה מספר החצים הוא {e}: {d} ועוד {h} הם {f}. |
| `s2.nf.explain.count-first` | בדוגמה מספר החצים הוא {b}: {a} ועוד {g} הם {c}. ליד סימן השאלה מספר החצים הוא {e}, אז הולכים אחורה: {f} פחות {h} הם {ans}. |
| `s2.nf.explain.countminus` | בדוגמה מספר החצים הוא {b}: {a} פחות {g} הם {c}. ליד סימן השאלה מספר החצים הוא {e}: {d} פחות {h} הם {f}. |
| `s2.nf.explain.countminus-first` | בדוגמה מספר החצים הוא {b}: {a} פחות {g} הם {c}. ליד סימן השאלה מספר החצים הוא {e}, אז הולכים אחורה: {f} ועוד {h} הם {ans}. |
| `s2.mistake.neighbour` | המספר הזה כבר כתוב בצורה. עכשיו צריך למצוא את המספר שמתאים לחוק. |
| `s2.mistake.one-example` | החוק הזה מתאים לדוגמה הראשונה, אבל לא לדוגמה השנייה. כדאי לבדוק כל חוק על שתי דוגמאות. |
| `s2.mistake.operation` | כמעט! נראה שנעשה חשבון אחר, או שאחד הצעדים נשכח. |
| `s2.mistake.near` | קרוב מאוד, כנראה הייתה טעות קטנה בספירה או בחישוב. |
| `s2.mistake.constraint` | המספר הזה מתאים לחלק מהרמזים, אבל לא לכולם. |
| `s2.dp.ask` | איזה מספר דו־ספרתי מתאים לכל הרמזים? |
| `s2.dp.sum` | סכום הספרות הוא {n} |
| `s2.dp.diff` | ההפרש בין הספרות הוא {n} |
| `s2.dp.tensBigger` | ספרת העשרות גדולה מספרת האחדות |
| `s2.dp.unitsBigger` | ספרת האחדות גדולה מספרת העשרות |
| `s2.dp.odd` | המספר אי־זוגי |
| `s2.dp.even` | המספר זוגי |
| `s2.dp.gt` | המספר גדול מ־{n} |
| `s2.dp.lt` | המספר קטן מ־{n} |
| `s2.dp.rule` | המספר צריך להתאים לכל הרמזים, לא רק לאחד |
| `s2.dp.hint` | בדקו כל מספר עם הרמז הראשון. מספר שלא מתאים יוצא, וממשיכים לרמז הבא. |
| `s2.dp.try.sum` | חברו את שתי הספרות של כל מספר. איפה מקבלים {n}? |
| `s2.dp.try.diff` | בכל מספר חשבו את הספרה הגדולה פחות הקטנה. איפה מקבלים {n}? |
| `s2.dp.explain` | המספר הוא {x}. הספרות שלו: {t}, {u}. ביחד {s}, וההפרש ביניהן {d}. הוא מתאים לכל הרמזים. |
| `s2.shape.label.row` | שורה של ציורים. קוראים משמאל לימין. בסוף חסר ציור אחד |
| `s2.shape.label.matrix` | טבלה של שלוש שורות ושלושה טורים. חסר ציור אחד |
| `s2.shape.label.carpet` | שטיח שחסרה בו חתיכה |
| `s2.shape.start` | מתחילים כאן |
| `s2.shape.gap` | כאן חסר ציור |
| `s2.shape.carpet` | שטיח עם דוגמה שחוזרת. יש בו חור |
| `s2.shape.carpetFull` | השטיח השלם |
| `s2.shape.piece` | חתיכת שטיח |
| `s2.shape.player` | הכלל, צעד אחר צעד |
| `s2.shape.again` | עוד פעם |
| `s2.shape.fill.white` | ריק בפנים |
| `s2.shape.fill.dark` | מלא בפנים |
| `s2.shape.fill.stripes` | עם פסים בפנים |
| `s2.shape.fill.dots` | עם נקודות בפנים |
| `s2.shape.facing` | הכיוון: {dir} |
| `s2.shape.mirror` | כמו במראה |
| `s2.shape.inside` | בפנים: {what} |
| `s2.shape.place` | בתוך ריבוע, {dir} |
| `s2.shape.centre` | באמצע |
| `s2.shape.sides` | צורה עם {n} צלעות |
| `s2.shape.points` | כוכב עם {n} קצוות |
| `s2.shape.ring.dot` | מספר הנקודות: {n} |
| `s2.shape.ring.spoke` | מספר הקווים: {n} |
| `s2.shape.ring.petal` | מספר עלי הכותרת: {n} |
| `s2.shape.ring.sector` | עיגול. מספר החלקים המלאים: {n} |
| `s2.shape.outer.ball` | בחוץ: עיגול עם כדור קטן |
| `s2.shape.outer.bar` | בחוץ: ריבוע עם צד עבה |
| `s2.shape.outer.gate` | בחוץ: ריבוע עם צד פתוח |
| `s2.shape.seg.0` | קו למעלה |
| `s2.shape.seg.1` | קו בצד ימין |
| `s2.shape.seg.2` | קו למטה |
| `s2.shape.seg.3` | קו בצד שמאל |
| `s2.shape.seg.4` | אלכסון שיורד ימינה |
| `s2.shape.seg.5` | אלכסון שיורד שמאלה |
| `s2.shape.seg.6` | קו עומד באמצע |
| `s2.shape.seg.7` | קו שוכב באמצע |
| `s2.shape.seg.8` | עיגול באמצע |
| `s2.shape.name.arrow` | חץ |
| `s2.shape.name.flag` | דגל |
| `s2.shape.name.ell` | צורת פינה |
| `s2.shape.name.half` | עיגול שחציו מלא |
| `s2.shape.name.tridot` | משולש עם נקודה |
| `s2.shape.name.hand` | עיגול עם מחוג |
| `s2.shape.name.drop` | ציור של טיפה |
| `s2.shape.name.moon` | סהר |
| `s2.shape.name.comb` | מסרק |
| `s2.shape.name.circle` | עיגול |
| `s2.shape.name.square` | ריבוע |
| `s2.shape.name.triangle` | משולש |
| `s2.shape.name.diamond` | מעוין |
| `s2.shape.name.cross` | פלוס |
| `s2.shape.name.star` | כוכב |
| `s2.shape.name.heart` | לב |
| `s2.shape.name.hexagon` | משושה |
| `s2.shape.many.circle` | עיגולים |
| `s2.shape.many.square` | ריבועים |
| `s2.shape.many.triangle` | משולשים |
| `s2.shape.many.diamond` | מעוינים |
| `s2.shape.many.star` | כוכבים |
| `s2.shape.many.heart` | לבבות |
| `s2.shape.many.arrow` | חצים |
| `s2.shape.many.drop` | ציורים של טיפה |
| `s2.shape.many.moon` | סהרים |
| `s2.mistake.one-rule` | חלק מהציור מתאים, אבל חלק אחר עוד לא השתנה כמו שצריך. |
| `s2.mistake.copy` | הציור הזה כבר מופיע ליד המקום הריק. כדאי לבדוק מה משתנה בצעד הבא. |
| `s2.mistake.direction` | כמעט! נראה שהלכנו לצד ההפוך. כדאי לבדוק שוב את הכיוון. |
| `s2.mistake.count` | קרוב מאוד! נראה שיש כאן צעד אחד יותר מדי, או אחד פחות מדי. |
| `s2.mistake.shifted` | הדוגמה נכונה, אבל היא זזה קצת הצידה. כדאי לבדוק מה קורה בשולי החור. |
| `s2.mistake.mirrored` | זה כמעט אותו ציור, אבל הוא הפוך או מסובב. |
| `s2.mistake.scale` | הדוגמה דומה, אבל כאן הציורים או הקווים בגודל אחר. |
| `s2.shape.hint.row` | מתחילים משמאל. מה משתנה בין ציור לציור, ומה נשאר? |
| `s2.shape.hint.matrix` | מסתכלים על השורה הראשונה ומחפשים כלל. אחר כך בודקים אותו בשורה השנייה. |
| `s2.shape.hint.matrixDown` | קודם קוראים שורה מלאה, ואחר כך טור מלא. מה משתנה בכל אחד מהם? |
| `s2.shape.hint.carpet` | מחפשים בשטיח את החלק שחוזר שוב ושוב. |
| `s2.shape.rule.turn90.cw` | בכל צעד הציור מסתובב רבע סיבוב, כמו מחוגי השעון. |
| `s2.shape.rule.turn90.ccw` | בכל צעד הציור מסתובב רבע סיבוב, הפוך ממחוגי השעון. |
| `s2.shape.hint.turn90` | לאן הציור פונה בכל פעם? אפשר לסובב אצבע באוויר ולבדוק. |
| `s2.shape.why.turn90` | מסובבים את הציור האחרון עוד רבע סיבוב, לאותו צד. |
| `s2.shape.rule.turn45.cw` | בכל צעד הציור מסתובב סיבוב קטן, כמו מחוגי השעון. |
| `s2.shape.rule.turn45.ccw` | בכל צעד הציור מסתובב סיבוב קטן, הפוך ממחוגי השעון. |
| `s2.shape.hint.turn45` | הסיבוב כאן קטן: פעם ישר ופעם באלכסון. לאיזה צד מסתובבים? |
| `s2.shape.why.turn45` | מסובבים את הציור האחרון עוד סיבוב קטן, לאותו צד. |
| `s2.shape.rule.sides.up` | בכל צעד נוספת לצורה צלע אחת. |
| `s2.shape.rule.sides.down` | בכל צעד יורדת מהצורה צלע אחת. |
| `s2.shape.hint.sides` | כמה צלעות יש לכל צורה? הנקודות בפינות עוזרות לספור. |
| `s2.shape.why.sides` | מספר הצלעות בצורה האחרונה: {a}. מספר הצלעות בצורה הבאה: {b}. |
| `s2.shape.rule.points.up` | בכל צעד נוסף לכוכב קצה אחד. |
| `s2.shape.rule.points.down` | בכל צעד יורד מהכוכב קצה אחד. |
| `s2.shape.hint.points` | כמה קצוות יש לכל כוכב? כדאי לספור. |
| `s2.shape.why.points` | מספר הקצוות בכוכב האחרון: {a}. מספר הקצוות בכוכב הבא: {b}. |
| `s2.shape.rule.add.cw` | בכל צעד נוסף עוד חלק אחד, בכיוון מחוגי השעון. |
| `s2.shape.rule.add.ccw` | בכל צעד נוסף עוד חלק אחד, נגד כיוון מחוגי השעון. |
| `s2.shape.hint.add` | איזה חלק חדש נוסף בכל פעם, ובאיזה צד? |
| `s2.shape.why.add` | בציור האחרון מספר החלקים הוא {a}. בציור הבא הוא {b}, והחלק החדש נוסף באותו כיוון כמו קודם. |
| `s2.shape.rule.move1.cw` | בכל צעד הצורה עוברת למקום הבא ליד המסגרת, כמו מחוגי השעון. |
| `s2.shape.rule.move1.ccw` | בכל צעד הצורה עוברת למקום הבא ליד המסגרת, הפוך ממחוגי השעון. |
| `s2.shape.hint.move1` | איפה הצורה בכל ציור? אפשר ללכת אחריה עם האצבע. |
| `s2.shape.why.move1` | מהמקום האחרון זזים עוד מקום אחד, לאותו צד. |
| `s2.shape.rule.move2.cw` | בכל צעד הצורה קופצת שני מקומות, כמו מחוגי השעון. |
| `s2.shape.rule.move2.ccw` | בכל צעד הצורה קופצת שני מקומות, הפוך ממחוגי השעון. |
| `s2.shape.hint.move2` | כמה מקומות הצורה קופצת בכל פעם, ולאיזה צד? |
| `s2.shape.why.move2` | מהמקום האחרון קופצים עוד שני מקומות, לאותו צד. |
| `s2.shape.rule.count.up` | בכל צעד נוספת עוד צורה אחת. |
| `s2.shape.rule.count.down` | בכל צעד יורדת צורה אחת. |
| `s2.shape.hint.count` | כמה צורות יש בכל ציור? כדאי לספור. |
| `s2.shape.why.count` | מספר הצורות בציור האחרון: {a}. מספר הצורות בציור הבא: {b}. |
| `s2.shape.rule.repeat` | אותם ציורים חוזרים שוב ושוב, באותו סדר. |
| `s2.shape.hint.repeat` | איזה ציור כבר הופיע פעמיים? מה בא אחריו? |
| `s2.shape.why.repeat` | מספר הציורים שחוזרים: {n}. ממשיכים באותו סדר, וגם הצורה וגם המילוי צריכים להתאים. |
| `s2.shape.rule.turnFill` | בכל צעד הציור מסתובב, והמילוי שלו מתחלף. |
| `s2.shape.hint.turnFill` | יש כאן שני כללים: הסיבוב, ומה שיש בתוך הציור. |
| `s2.shape.why.turnFill` | קודם מסובבים את הציור האחרון עוד פעם. אחר כך מחליפים את המילוי. |
| `s2.shape.rule.sidesFill` | בכל צעד מספר הצלעות משתנה באחת, והמילוי מתחלף. |
| `s2.shape.hint.sidesFill` | יש כאן שני כללים: מספר הצלעות, ומה שיש בתוך הצורה. |
| `s2.shape.why.sidesFill` | מספר הצלעות עובר מ־{a} אל {b}, והמילוי מתחלף. |
| `s2.shape.rule.pointsFill` | בכל צעד מספר הקצוות משתנה באחד, והמילוי מתחלף. |
| `s2.shape.hint.pointsFill` | יש כאן שני כללים: מספר הקצוות, ומה שיש בתוך הכוכב. |
| `s2.shape.why.pointsFill` | מספר הקצוות עובר מ־{a} אל {b}, והמילוי מתחלף. |
| `s2.shape.rule.countShape` | בכל צעד מספר הצורות משתנה באחת, וסוג הצורה מתחלף. |
| `s2.shape.hint.countShape` | יש כאן שני כללים: כמה צורות יש, ואיזו צורה מופיעה. |
| `s2.shape.why.countShape` | מספר הצורות עובר מ־{a} אל {b}, והצורה מתחלפת. |
| `s2.shape.rule.addCentre` | בכל צעד נוסף עוד חלק אחד מסביב, והצורה באמצע מתחלפת. |
| `s2.shape.hint.addCentre` | יש כאן שני כללים: מה קורה מסביב, ומה קורה באמצע. |
| `s2.shape.why.addCentre` | מספר החלקים מסביב עובר מ־{a} אל {b}, והאמצע מתחלף. |
| `s2.shape.rule.moveFill` | בכל צעד הצורה זזה למקום אחר ליד המסגרת, וגם מתחלפת. |
| `s2.shape.hint.moveFill` | יש כאן שני כללים: איפה הצורה, ואיזו צורה מופיעה. |
| `s2.shape.why.moveFill` | קודם מוצאים את המקום הבא. אחר כך בודקים איזו צורה באה בתור. |
| `s2.shape.rule.turnCycle` | בכל צעד הציור מסתובב רבע סיבוב, ושלושה מילויים חוזרים לפי הסדר. |
| `s2.shape.hint.turnCycle` | קודם בודקים רק את הסיבוב. אחר כך בודקים רק את המילוי: שלושה סוגים חוזרים. |
| `s2.shape.why.turnCycle` | מסובבים עוד רבע סיבוב, ולוקחים את המילוי הבא מתוך השלושה. |
| `s2.shape.rule.moveCycle` | בכל צעד הנקודה זזה סביב, ושלוש צורות חוזרות באמצע לפי הסדר. |
| `s2.shape.hint.moveCycle` | קודם עוקבים רק אחרי הנקודה. אחר כך מסתכלים רק על האמצע: שלוש צורות חוזרות. |
| `s2.shape.why.moveCycle` | מזיזים את הנקודה עוד צעד, ולוקחים את הצורה הבאה מתוך השלוש. |
| `s2.shape.rule.countCycle` | בכל צעד נוספת עוד צורה, ושלוש צורות חוזרות לפי הסדר. |
| `s2.shape.hint.countCycle` | קודם סופרים כמה צורות יש. אחר כך בודקים איזו צורה באה בתור: שלוש צורות חוזרות. |
| `s2.shape.why.countCycle` | מספר הצורות עובר מ־{a} אל {b}, ולוקחים את הצורה הבאה מתוך השלוש. |
| `s2.shape.rule.counter` | החלק החיצוני מסתובב לצד אחד, והחלק הפנימי מסתובב לצד השני. |
| `s2.shape.hint.counter` | קודם עוקבים רק אחרי החלק החיצוני. אחר כך רק אחרי הפנימי. האם הם מסתובבים לאותו צד? |
| `s2.shape.why.counter` | כל חלק מסתובב עוד רבע סיבוב, כל אחד לצד שלו. |
| `s2.shape.rule.counterSlow` | החלק החיצוני מסתובב רבע סיבוב, והחלק הפנימי מסתובב לאט יותר, לצד השני. |
| `s2.shape.hint.counterSlow` | קודם עוקבים רק אחרי החלק החיצוני. אחר כך רק אחרי הפנימי: הסיבוב שלו קטן יותר. |
| `s2.shape.why.counterSlow` | החלק החיצוני מסתובב עוד רבע סיבוב. החלק הפנימי מסתובב עוד סיבוב קטן, לצד השני. |
| `s2.shape.rule.addTurn` | בכל צעד נוסף עוד חלק אחד מסביב, והציור באמצע מסתובב רבע סיבוב. |
| `s2.shape.hint.addTurn` | קודם סופרים מה יש מסביב. אחר כך בודקים לאן פונה הציור באמצע. |
| `s2.shape.why.addTurn` | מספר החלקים מסביב עובר מ־{a} אל {b}, והאמצע מסתובב עוד רבע סיבוב. |
| `s2.shape.rule.countRow` | בכל שורה, בכל צעד נוספת עוד צורה אחת. |
| `s2.shape.hint.countRow` | סופרים את הצורות בכל שורה, משמאל לימין. |
| `s2.shape.why.countRow` | בשורה האחרונה מוסיפים עוד צורה אחת, מאותו סוג שיש בשורה. |
| `s2.shape.rule.once` | בכל שורה ובכל טור, כל ציור מופיע פעם אחת. |
| `s2.shape.hint.once` | אילו ציורים כבר מופיעים בשורה האחרונה? איזה מהם חסר? |
| `s2.shape.why.once` | בשורה האחרונה כבר יש שני ציורים. חסר השלישי, וגם בטור שלו הוא חסר. |
| `s2.shape.rule.turnRow90` | בכל שורה, בכל צעד הציור מסתובב רבע סיבוב. |
| `s2.shape.hint.turnRow90` | לאן פונה הציור בכל צעד בשורה? לאיזה צד הוא מסתובב? |
| `s2.shape.why.turnRow90` | בשורה האחרונה מסובבים את הציור עוד רבע סיבוב, לאותו צד. |
| `s2.shape.rule.turnRow45` | בכל שורה, בכל צעד הציור מסתובב סיבוב קטן. |
| `s2.shape.hint.turnRow45` | הסיבוב כאן קטן: פעם ישר ופעם באלכסון. לאיזה צד מסתובבים? |
| `s2.shape.why.turnRow45` | בשורה האחרונה מסובבים את הציור עוד סיבוב קטן, לאותו צד. |
| `s2.shape.rule.sidesRow` | בכל שורה, בכל צעד נוספת לצורה צלע אחת. |
| `s2.shape.hint.sidesRow` | סופרים את הצלעות בכל שורה. הנקודות בפינות עוזרות לספור. |
| `s2.shape.why.sidesRow` | בשורה האחרונה מוסיפים עוד צלע אחת, והמילוי נשאר כמו בשורה. |
| `s2.shape.rule.pointsRow` | בכל שורה, בכל צעד נוסף לכוכב קצה אחד. |
| `s2.shape.hint.pointsRow` | סופרים את הקצוות של הכוכבים בכל שורה. |
| `s2.shape.why.pointsRow` | בשורה האחרונה מוסיפים עוד קצה אחד, והמילוי נשאר כמו בשורה. |
| `s2.shape.rule.addRow` | בכל שורה, בכל צעד נוסף עוד חלק אחד, תמיד לאותו צד. |
| `s2.shape.hint.addRow` | איזה חלק חדש נוסף בכל צעד בשורה, ובאיזה צד? |
| `s2.shape.why.addRow` | בשורה האחרונה מוסיפים עוד חלק אחד, באותו צד כמו בשאר השורות. |
| `s2.shape.rule.countOnce` | בכל שורה נוספת עוד צורה בכל צעד, וכל סוג של צורה מופיע פעם אחת. |
| `s2.shape.hint.countOnce` | יש כאן שני כללים: כמה צורות יש, ואיזו צורה עוד לא הופיעה בשורה. |
| `s2.shape.why.countOnce` | קודם סופרים כמה צורות צריך. אחר כך בודקים איזו צורה חסרה בשורה האחרונה. |
| `s2.shape.rule.onceTwice` | בכל שורה ובכל טור, כל צורה מופיעה פעם אחת וכל מילוי מופיע פעם אחת. |
| `s2.shape.hint.onceTwice` | קודם מחפשים איזו צורה חסרה בשורה. אחר כך מחפשים איזה מילוי חסר. |
| `s2.shape.why.onceTwice` | בשורה האחרונה חסרה צורה אחת וחסר מילוי אחד. מחברים את שניהם. |
| `s2.shape.rule.turnOnce` | בכל שורה הציור מסתובב רבע סיבוב בכל צעד, וכל מילוי מופיע פעם אחת. |
| `s2.shape.hint.turnOnce` | יש כאן שני כללים: הסיבוב לאורך השורה, והמילוי שעוד לא הופיע בשורה. |
| `s2.shape.why.turnOnce` | מסובבים את הציור עוד רבע סיבוב, ובוחרים את המילוי שחסר בשורה. |
| `s2.shape.rule.inOut` | בכל שורה הצורה הגדולה נשארת, וכל צורה קטנה מופיעה פעם אחת. |
| `s2.shape.hint.inOut` | קודם מסתכלים רק על הצורה הגדולה. אחר כך רק על הקטנה שבפנים. |
| `s2.shape.why.inOut` | הצורה הגדולה היא כמו בשאר השורה, ובפנים באה הצורה הקטנה שחסרה. |
| `s2.shape.rule.overlay` | בכל שורה, שני הציורים הראשונים מונחים זה על זה, וכך נוצר השלישי. |
| `s2.shape.hint.overlay` | מה קורה אם מניחים את הציור הראשון על השני? |
| `s2.shape.why.overlay` | בציור השלישי יש כל מה שבראשון וכל מה שבשני. שום דבר לא נעלם ולא נוסף. |
| `s2.shape.rule.inOutTurn` | לאורך השורה מסתובב החלק החיצוני, ובמורד הטור מסתובב החלק הפנימי. |
| `s2.shape.hint.inOutTurn` | בשורה בודקים רק את החלק החיצוני. בטור בודקים רק את החלק הפנימי. |
| `s2.shape.why.inOutTurn` | החלק הפנימי הוא כמו בשאר השורה, והחלק החיצוני הוא כמו בשאר הטור. |
| `s2.shape.rule.countTurn` | לאורך השורה הציור מסתובב, ובכל שורה למטה יש ציור אחד יותר. |
| `s2.shape.hint.countTurn` | בשורה בודקים לאן הציורים פונים. בטור סופרים כמה ציורים יש. |
| `s2.shape.why.countTurn` | המספר הוא כמו בשאר השורה, והכיוון הוא כמו בשאר הטור. |
| `s2.shape.rule.sidesOnce` | בכל שורה למטה נוספת צלע אחת, ובתוך השורה כל מילוי מופיע פעם אחת. |
| `s2.shape.hint.sidesOnce` | בטור סופרים צלעות. בשורה בודקים איזה מילוי חסר. |
| `s2.shape.why.sidesOnce` | מספר הצלעות הוא כמו בשאר השורה, והמילוי הוא זה שחסר בשורה. |
| `s2.shape.rule.pointsOnce` | בכל שורה למטה נוסף לכוכב קצה אחד, ובתוך השורה כל מילוי מופיע פעם אחת. |
| `s2.shape.hint.pointsOnce` | בטור סופרים קצוות. בשורה בודקים איזה מילוי חסר. |
| `s2.shape.why.pointsOnce` | מספר הקצוות הוא כמו בשאר השורה, והמילוי הוא זה שחסר בשורה. |
| `s2.shape.rule.addOnce` | בכל שורה למטה נוסף עוד חלק אחד מסביב, ובאמצע כל צורה מופיעה פעם אחת בשורה. |
| `s2.shape.hint.addOnce` | בטור סופרים מה יש מסביב. בשורה בודקים איזו צורה חסרה באמצע. |
| `s2.shape.why.addOnce` | מסביב הכול כמו בשאר השורה, ובאמצע באה הצורה שחסרה בשורה. |
| `s2.shape.rule.turnDown` | במורד הטור הציור מסתובב, ובכל שורה כל צורה מופיעה פעם אחת. |
| `s2.shape.hint.turnDown` | בשורה בודקים איזו צורה חסרה. בטור בודקים לאן הציורים פונים. |
| `s2.shape.why.turnDown` | הכיוון הוא כמו בשאר השורה, והצורה היא זו שחסרה בשורה. |
| `s2.shape.rule.carpetLines` | הקווים ממשיכים אל תוך החור, באותו עובי ובאותו מרחק. |
| `s2.shape.hint.carpetLines` | עוקבים עם האצבע אחרי קו שנכנס לחור. איפה הוא יוצא? |
| `s2.shape.why.carpetLines` | רק בחתיכה הזאת כל הקווים נפגשים עם הקווים שבשטיח. |
| `s2.shape.rule.carpetCells` | אותן צורות חוזרות בשטיח לפי סדר קבוע. |
| `s2.shape.hint.carpetCells` | מה הסדר של הצורות בשורה שליד החור? ממשיכים אותו אל תוך החור. |
| `s2.shape.why.carpetCells` | רק בחתיכה הזאת הצורות ממשיכות את הסדר מכל הצדדים. |
| `s2.shape.rule.carpetTwo` | סוג הצורה חוזר בסדר אחד, והמילוי חוזר בסדר אחר. |
| `s2.shape.hint.carpetTwo` | קודם בודקים רק איזו צורה באה בכל מקום. אחר כך בודקים רק את המילוי. |
| `s2.shape.why.carpetTwo` | בחתיכה הזאת גם הצורות וגם המילוי ממשיכים את הסדר. |
| `s2.shape.rule.carpetTurn` | מצורה לצורה מסתובבים רבע סיבוב, והסדר חוזר שוב ושוב. |
| `s2.shape.hint.carpetTurn` | לאן פונה כל צורה בשורה שליד החור? ממשיכים את הסיבוב אל תוך החור. |
| `s2.shape.why.carpetTurn` | רק בחתיכה הזאת כל צורה פונה לכיוון הנכון, וגם המילוי מתאים. |
| `s2.rel.sound` | המילה הראשונה משמיעה קול, והמילה השנייה היא שם הקול הזה. |
| `s2.rel.young` | המילה הראשונה היא מי שכבר גדל, והמילה השנייה היא הקטן שלו. |
| `s2.rel.home` | המילה השנייה היא הבית שבו גרה המילה הראשונה. |
| `s2.rel.workplace` | המילה הראשונה היא בעל מקצוע, והמילה השנייה היא המקום שבו הוא עובד. |
| `s2.rel.product` | המילה הראשונה יוצרת או נותנת את המילה השנייה. |
| `s2.rel.tool-action` | המילה הראשונה היא כלי, והמילה השנייה היא מה שעושים בעזרתו. |
| `s2.rel.material` | המילה הראשונה היא חומר, והמילה השנייה היא דבר שמכינים ממנו. |
| `s2.rel.category` | המילה הראשונה היא סוג אחד של המילה השנייה. |
| `s2.rel.part` | המילה הראשונה היא חלק אחד מתוך המילה השנייה. |
| `s2.rel.unit` | בעזרת המילה הראשונה מודדים את המילה השנייה. |
| `s2.rel.degree` | המילה השנייה דומה לראשונה, אבל חזקה או גדולה ממנה בהרבה. |
| `s2.rel.opposite` | המילה הראשונה היא ההפך מהמילה השנייה. |
| `s2.rel.container` | את המילה הראשונה שמים בתוך המילה השנייה, ושם היא נשמרת. |
| `s2.rel.movement` | המילה השנייה היא הדרך שבה המילה הראשונה נעה ממקום למקום. |
| `s2.rel.sequence` | המילה הראשונה באה קודם, והמילה השנייה באה אחריה. |
| `s2.rel.cause` | המילה השנייה היא מה שקורה בגלל המילה הראשונה. |
| `s2.rel.symbol` | המילה הראשונה היא סמל, והמילה השנייה היא מה שהוא מסמל. |
| `s2.rel.covering` | המילה השנייה היא מה שמכסה את המילה הראשונה מבחוץ. |
| `s2.rel.group` | הרבה מהמילה הראשונה ביחד הם המילה השנייה. |
| `s2.rel.lack` | המילה הראשונה היא מצב שבו חסר מה שכתוב במילה השנייה. |
| `s2.mistake.reversed` | זה הקשר הנכון, אבל בסדר הפוך. בדקו מה בא ראשון ומה בא שני. |
| `s2.mistake.topic` | המילים האלה מאותו עולם, אבל הקשר ביניהן אחר. |
| `s2.mistake.weak` | המילים האלה מופיעות יחד לפעמים, אבל זה לא הקשר שחיפשנו. |
| `s2.mistake.other-relation` | יש כאן קשר ברור, אבל הוא לא אותו קשר. |
| `s2.mistake.first` | המילה הראשונה לא מתאימה כאן. קראו שוב את תחילת המשפט. |
| `s2.mistake.second` | המילה השנייה לא מתאימה. קראו שוב את המשפט כולו. |
| `s2.mistake.third` | ההתחלה מתאימה, אבל המילה השלישית לא. קראו עד סוף המשפט. |
| `s2.mistake.link` | מילת הקישור לא מתאימה. בדקו: זו סיבה, תוצאה, הפתעה או מטרה? |
| `s2.mistake.tense` | הזמן לא מסתדר. בדקו מה קרה קודם ומה קרה אחר כך. |
| `s2.mistake.meaning` | המשפט השלם לא הגיוני. קראו אותו שוב מההתחלה. |
| `s2.mistake.early` | זה צעד נכון בדרך לתשובה, ונשאר עוד מה לחשב. |
| `s2.mistake.skipped` | כנראה פרט אחד מהסיפור נשאר מחוץ לחישוב. |
| `s2.mistake.extra` | כנראה נכנס לחישוב מספר שלא שייך לשאלה. |
| `s2.stop.discover` | מגלים |
| `s2.stop.discover.sub` | לומדים מדוגמאות |
| `s2.stop.practice` | מתרגלים |
| `s2.stop.practice.sub` | {n} שאלות עם רמזים |
| `s2.stop.chapter` | פרק כמו במבחן |
| `s2.stop.chapter.sub` | פותרים ברצף, בלי רמזים |
| `s2.stop.here` | מתחילים כאן |
| `s2.home.first` | נחתנו על כוכב חדש! בואו נגלה מה יש כאן. |
| `s2.home.review` | יש כאן שאלות שמחכות לסיבוב נוסף. |
| `s2.home.again` | איזה כיף לחזור לכאן! מה עושים היום? |
| `s2.play.quit` | חזרה לכוכב |
| `s2.play.more` | עוד רמז |
| `s2.play.why` | למה? |
| `s2.play.whyTitle` | למה זו התשובה? |
| `s2.mark.ok` | מתאים |
| `s2.mark.no` | לא מתאים |
| `s2.hint.words` | אומרים את המשפט על כל זוג לפי הסדר: קודם המילה הראשונה, ואחריה השנייה. |
| `s2.hint.sentences` | קוראים את כל המשפט עם המילים שבחרנו, מההתחלה ועד הסוף. האם הוא הגיוני? |
| `s2.hint.problems` | מה שואלים בסוף הסיפור? ומה כבר יודעים? |
| `s2.lesson.count` | דוגמה {n} מתוך {total} |
| `s2.lesson.say` | אומרים את החוק |
| `s2.lesson.check` | בודקים |
| `s2.lesson.choose` | בוחרים |
| `s2.lesson.next` | ממשיכים |
| `s2.lesson.done` | סיימנו! |
| `s2.words.first` | ראשונה |
| `s2.words.second` | שנייה |
| `s2.words.prep` | מה הקשר בין המילה הראשונה למילה השנייה? |
| `s2.words.prepBtn` | מה הקשר? |
| `s2.words.prepNo` | המשפט הזה לא מתאים לשתי המילים. נסו משפט אחר. |
| `s2.words.seek` | זה הקשר שמחפשים: |
| `s2.words.ex1.a` | מטאטא |
| `s2.words.ex1.b` | לטאטא |
| `s2.words.ex1.c` | מזלג |
| `s2.words.ex1.d` | לאכול |
| `s2.words.ex1.e` | דלת |
| `s2.words.ex1.f` | ידית |
| `s2.words.ex1.g` | מפתח |
| `s2.words.ex1.h` | לפתוח |
| `s2.words.ex1.say` | אומרים במשפט אחד מה הקשר: מטאטא הוא כלי, ובעזרתו מטאטאים. |
| `s2.words.ex1.check` | בודקים את אותו משפט על זוג אחר: מזלג הוא כלי, ובעזרתו אוכלים. מתאים! |
| `s2.words.ex1.ask` | עכשיו תורכם! איזה עוד זוג מתאים לאותו משפט? |
| `s2.words.ex1.no` | ידית היא חלק מהדלת. מחפשים כלי, ומה עושים בעזרתו. |
| `s2.words.ex1.yes` | מפתח הוא כלי, ובעזרתו פותחים. אותו קשר! |
| `s2.words.ex2.a` | ציפור |
| `s2.words.ex2.b` | גוזל |
| `s2.words.ex2.c` | פילון |
| `s2.words.ex2.d` | פיל |
| `s2.words.ex2.say` | ציפור היא המבוגרת, וגוזל הוא הקטן שלה. זה הקשר. |
| `s2.words.ex2.check` | הסדר חשוב! החץ יוצא מהמילה הראשונה: קודם הגדול, ואחריו הקטן. |
| `s2.words.ex2.ask` | עכשיו תורכם! באיזה זוג גם הקשר מתאים וגם הסדר? |
| `s2.words.ex2.no` | כאן הקטן בא ראשון. הקשר נכון, אבל הסדר הפוך. |
| `s2.words.ex2.yes` | קודם הגדול, ואחריו הקטן. גם הקשר וגם הסדר מתאימים! |
| `s2.words.ex3.a` | יד |
| `s2.words.ex3.b` | כפפה |
| `s2.words.ex3.c` | אצבע |
| `s2.words.ex3.d` | ראש |
| `s2.words.ex3.e` | כובע |
| `s2.words.ex3.f` | עיניים |
| `s2.words.ex3.say` | הכפפה מכסה את היד. זה הקשר. |
| `s2.words.ex3.check` | גם יד ואצבע הולכות יחד, אבל אצבע לא מכסה את היד. פוסלים! |
| `s2.words.ex3.ask` | עכשיו תורכם! באיזה זוג הדבר השני מכסה את הראשון? |
| `s2.words.ex3.no` | העיניים הן חלק מהראש. הן לא מכסות אותו. |
| `s2.words.ex3.yes` | הכובע מכסה את הראש, כמו שהכפפה מכסה את היד. |
| `s2.sentences.radio` | הודעה מהחלל |
| `s2.sentences.static` | כאן חסרה מילה |
| `s2.sentences.again` | לקרוא שוב את המשפט |
| `s2.sentences.ex1.stem` | לקחנו מטרייה, {1} ירד גשם. |
| `s2.sentences.ex1.a` | אבל |
| `s2.sentences.ex1.b` | כי |
| `s2.sentences.ex1.say` | קודם קוראים את כל המשפט, גם כשחסרה בו מילה. מה קרה כאן? |
| `s2.sentences.ex1.check` | הגשם הוא הסיבה לכך שלקחנו מטרייה. מחפשים מילה שבאה לפני סיבה. |
| `s2.sentences.ex1.ask` | עכשיו תורכם! איזו מילה מתאימה? |
| `s2.sentences.ex1.no` | המילה "אבל" מתאימה להפתעה. כאן הגשם הוא הסיבה. |
| `s2.sentences.ex1.yes` | לקחנו מטרייה, כי ירד גשם. המשפט כולו הגיוני! |
| `s2.sentences.ex2.stem` | היה {1} בחוץ, ולכן {2} מעילים. |
| `s2.sentences.ex2.try` | חם / לבשנו |
| `s2.sentences.ex2.a` | קר / לבשנו |
| `s2.sentences.ex2.b` | קר / הורדנו |
| `s2.sentences.ex2.say` | כאן חסרות שתי מילים, ושתיהן צריכות להתאים. ננסה: "חם" ו"לבשנו". |
| `s2.sentences.ex2.check` | כשחם לא לובשים מעילים. המילה הראשונה לא מתאימה. פוסלים! |
| `s2.sentences.ex2.ask` | עכשיו תורכם! אילו שתי מילים מתאימות יחד? |
| `s2.sentences.ex2.no` | כשקר לא מורידים מעילים. המילה השנייה לא מתאימה. |
| `s2.sentences.ex2.yes` | היה קר, ולכן לבשנו מעילים. שתי המילים מתאימות! |
| `s2.sentences.ex3.stem` | הכלב קטן, {1} הנביחה שלו {2}. |
| `s2.sentences.ex3.a` | ולכן / חזקה |
| `s2.sentences.ex3.b` | אבל / חזקה |
| `s2.sentences.ex3.say` | בודקים מה הקשר בין שני חלקי המשפט. האם יש כאן סיבה, תוצאה או הפתעה? |
| `s2.sentences.ex3.check` | מילים קטנות מראות את הקשר: "ולכן" באה לפני תוצאה, ו"אבל" באה לפני הפתעה. |
| `s2.sentences.ex3.ask` | עכשיו תורכם! הנביחה חזקה. איזו מילה מתאימה לפניה? |
| `s2.sentences.ex3.no` | הנביחה לא חזקה בגלל שהכלב קטן. מחפשים מילה של הפתעה. |
| `s2.sentences.ex3.yes` | כלב קטן ונביחה חזקה: זו הפתעה, ולכן מתאימה המילה "אבל". |
| `s2.problems.mission` | משימה |
| `s2.problems.steps` | מה עושים קודם? |
| `s2.problems.step` | צעד {n} מתוך {total} |
| `s2.problems.stepNo` | עוד לא. קראו שוב את הסיפור ונסו עוד פעם. |
| `s2.problems.show` | הראו לי |
| `s2.problems.ready` | כל הצעדים מוכנים. עכשיו בוחרים תשובה! |
| `s2.problems.toOptions` | אל התשובות |
| `s2.problems.ex1.story` | בסל היו 4 תפוחים אדומים ו־3 תפוחים ירוקים. אכלנו 2 תפוחים. כמה תפוחים נשארו? |
| `s2.problems.ex1.step` | כמה תפוחים היו בהתחלה? |
| `s2.problems.ex1.say` | קודם מוצאים מה שואלים: כמה תפוחים נשארו בסוף. |
| `s2.problems.ex1.check` | מה עושים קודם? סופרים כמה תפוחים היו בהתחלה: 4 ועוד 3 הם 7. |
| `s2.problems.ex1.ask` | עכשיו תורכם! היו 7 תפוחים, ואכלנו 2. כמה נשארו? |
| `s2.problems.ex1.no` | אחרי שאכלנו נשארו פחות תפוחים. נסו: 7 פחות 2. |
| `s2.problems.ex1.yes` | 7 פחות 2 הם 5. נשארו 5 תפוחים! |
| `s2.problems.ex2.story` | בחדר מספר 3 יש 12 כיסאות. הוצאנו 5 כיסאות. כמה כיסאות נשארו בחדר? |
| `s2.problems.ex2.say` | יש כאן שלושה מספרים: 3, 12 וגם 5. האם צריך את כולם? |
| `s2.problems.ex2.check` | 3 הוא רק מספר החדר. הוא לא אומר כמה כיסאות יש, ולכן לא מחשבים איתו. |
| `s2.problems.ex2.ask` | עכשיו תורכם! כמה כיסאות נשארו בחדר? |
| `s2.problems.ex2.no` | מחשבים רק עם הכיסאות: היו 12, והוצאנו 5. |
| `s2.problems.ex2.yes` | 12 פחות 5 הם 7. מספר החדר לא עזר ולא הפריע! |
| `s2.problems.ex3.say` | בודקים רמז אחרי רמז. במספר 24 הספרות הן 2 ו־4. ביחד הן 6, והרמז הראשון מתאים. |
| `s2.problems.ex3.check` | ועכשיו הרמז השני: 24 לא גדול מ־40. רמז אחד לא מתאים, ולכן פוסלים. |
| `s2.problems.ex3.ask` | עכשיו תורכם! איזה מספר מתאים לשני הרמזים? |
| `s2.problems.ex3.no` | מחברים את שתי הספרות ובודקים אם יוצא 6. אחר כך משווים ל־40. |
| `s2.problems.ex3.yes` | 5 ועוד 1 הם 6, וגם 51 גדול מ־40. שני הרמזים מתאימים! |
| `s2.chapter.what` | {n} שאלות ברצף. בסוף רואים את כל הפתרונות. |
| `s2.chapter.free` | אפשר לדלג על שאלה ולחזור אליה אחר כך. |
| `s2.chapter.guess` | לא בטוחים? פוסלים תשובה אחת, מנחשים וממשיכים. |
| `s2.chapter.clock` | עם שעון |
| `s2.chapter.clockSub` | {n} דקות לכל הפרק |
| `s2.chapter.start` | מתחילים |
| `s2.chapter.best` | השיא שלכם: {n} |
| `s2.chapter.left` | עוד {n} דקות |
| `s2.chapter.leftLast` | דקה אחרונה |
| `s2.chapter.strip` | השאלות בפרק |
| `s2.chapter.q.done` | שאלה {n}, יש תשובה |
| `s2.chapter.q.open` | שאלה {n}, עוד אין תשובה |
| `s2.chapter.q.right` | שאלה {n}, תשובה נכונה |
| `s2.chapter.q.wrong` | שאלה {n}, תשובה לא נכונה |
| `s2.chapter.q.blank` | שאלה {n}, בלי תשובה |
| `s2.chapter.mark` | לחזור לשאלה הזאת |
| `s2.chapter.marked` | סימנו לחזור |
| `s2.chapter.prev` | לשאלה הקודמת |
| `s2.chapter.next` | לשאלה הבאה |
| `s2.chapter.remind` | יש עוד שאלות פתוחות |
| `s2.chapter.remindN` | שאלות בלי תשובה: {n}. |
| `s2.chapter.remindHow` | לא יודעים? פוסלים תשובה אחת שלא מתאימה, מנחשים מבין האחרות וממשיכים. |
| `s2.chapter.toOpen` | אל השאלות הפתוחות |
| `s2.chapter.finishNow` | לסיים עכשיו |
| `s2.chapter.stop` | הזמן נגמר. עוצרים כאן! |
| `s2.chapter.stopText` | עבודה יפה! בואו נראה מה הצלחנו לפתור. |
| `s2.chapter.toResults` | אל התוצאות |
| `s2.chapter.quit` | לצאת מהפרק? |
| `s2.chapter.quitText` | התשובות של הפרק הזה לא יישמרו. |
| `s2.chapter.stay` | ממשיכים בפרק |
| `s2.chapter.score` | {n} מתוך {total} תשובות נכונות |
| `s2.chapter.record` | שיא חדש! |
| `s2.chapter.open` | לחצו על שאלה כדי לראות את הפתרון |
| `s2.chapter.blank` | כאן לא בחרנו תשובה. זה הפתרון: |
| `s2.chapter.review` | שאלות שיחזרו בתרגול: {n} |
| `s2.chapter.toList` | לכל השאלות |
| `s2.chapter.again` | עוד פרק |
| `s2.numbers.hint` | מוצאים חוק שמתאים לדוגמה אחת, ואז בודקים אותו על עוד דוגמה. מתאים? ממשיכים איתו אל סימן השאלה. |
| `s2.numbers.ex1.say` | למכונה נכנס 5, ויצא ממנה 8. על המכונה כתוב 3. החוק: 5 ועוד 3 הם 8. |
| `s2.numbers.ex1.check` | בודקים את החוק על מספרים אחרים: 7 ועוד 2 הם 9. מתאים! |
| `s2.numbers.ex1.ask` | עכשיו תורכם! נכנס 6, ועל המכונה כתוב 4. מה יוצא? |
| `s2.numbers.ex1.no` | המכונה מוסיפה את המספר שכתוב עליה. כמה הם 6 ועוד 4? |
| `s2.numbers.ex1.yes` | 6 ועוד 4 הם 10. מצאתם את החוק! |
| `s2.numbers.ex2.say` | נכנס 2, ויצא 4. אולי 2 ועוד 2, ואולי 2 כפול 2. שני החוקים מתאימים! |
| `s2.numbers.ex2.check` | הדוגמה השנייה מגלה: 5 ועוד 2 הם 7, וזה לא מתאים. 5 כפול 2 הם 10. מתאים! |
| `s2.numbers.ex2.ask` | עכשיו תורכם! נכנס 4, ועל המכונה כתוב 3. מה יוצא? |
| `s2.numbers.ex2.no` | המכונה הזאת כופלת. כמה הם 4 כפול 3? |
| `s2.numbers.ex2.yes` | 4 כפול 3 הם 12. תמיד בודקים את החוק על שתי דוגמאות! |
| `s2.numbers.ex3.say` | נכנס 9, ויצא 5. יצא מספר קטן יותר. החוק: 9 פחות 4 הם 5. |
| `s2.numbers.ex3.check` | בודקים את החוק על מספרים אחרים: 12 פחות 2 הם 10. מתאים! |
| `s2.numbers.ex3.ask` | עכשיו תורכם! הפעם חסר המספר שנכנס. מאיזה מספר מורידים 3 ומקבלים 6? |
| `s2.numbers.ex3.no` | הולכים אחורה: יצא 6, ומחזירים את ה־3 שהמכונה הורידה. |
| `s2.numbers.ex3.yes` | 6 ועוד 3 הם 9, וגם 9 פחות 3 הם 6. מצאתם! |
| `s2.shapes.ex1.say` | מתחילים משמאל. החץ פנה למעלה, ואז ימינה. החוק: בכל צעד הוא מסתובב רבע סיבוב. |
| `s2.shapes.ex1.check` | בודקים את החוק על הציור הבא: עוד רבע סיבוב, והחץ פונה למטה. מתאים! |
| `s2.shapes.ex1.ask` | עכשיו תורכם! לאן יפנה החץ אחרי עוד רבע סיבוב? |
| `s2.shapes.ex1.no` | מסתכלים על החץ האחרון. הוא פונה למטה, וצריך עוד רבע סיבוב לאותו צד. |
| `s2.shapes.ex1.yes` | החץ פונה שמאלה. המשכתם את הסיבוב! |
| `s2.shapes.ex2.say` | עכשיו טבלה. מסתכלים על השורה הראשונה: עיגול, כוכב ולב. כל צורה מופיעה פעם אחת. |
| `s2.shapes.ex2.check` | בודקים את החוק על השורה השנייה: כוכב, לב ועיגול. שוב כל צורה פעם אחת. מתאים! |
| `s2.shapes.ex2.ask` | עכשיו תורכם! איזו צורה חסרה בשורה האחרונה? |
| `s2.shapes.ex2.no` | הצורה הזאת כבר מופיעה בשורה האחרונה. איזו צורה עוד לא הופיעה בה? |
| `s2.shapes.ex2.yes` | חסר כוכב! וגם בטור האחרון עוד לא היה כוכב. |
| `s2.shapes.ex3.say` | בשטיח יש חור. מחפשים מה חוזר: עיגול, מעוין, עיגול, מעוין. |
| `s2.shapes.ex3.check` | החתיכה שחסרה נראית בדיוק כמו חתיכה אחרת בשטיח. מזיזים אותה אל החור. מתאים! |
| `s2.shapes.ex3.ask` | עכשיו תורכם! איזו חתיכה ממשיכה את השטיח בלי טעות? |
| `s2.shapes.ex3.no` | בודקים ליד החור: איזו צורה צריכה לבוא קודם, ובאיזה גודל? |
| `s2.shapes.ex3.yes` | הצורות באות לפי הסדר, ובגודל הנכון. השטיח שלם! |

