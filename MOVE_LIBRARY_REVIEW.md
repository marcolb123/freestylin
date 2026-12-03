# Freestylin move-library review

Reviewed 28 November 2026. This is an editorial catalogue of credited teaching
versions, not a universal syllabus or an attribution of invention.

## Update — 3 December 2026

Move pages now show only the move name, short how-to steps (`src/content/lessons.js`)
and one demonstration video. The site owner confirmed the videos for every move
except Waacking Rolls and Krump Stomp, whose links are still to be added; those two
pages show steps only. Search, entry-type filters, on-page sources and source-review
sections were removed from the interface for this iteration. The sourced mechanics
and citations below remain in the content files.

## Implemented experience

- `/` opens a jam-flyer welcome page: a style lineup, a practice entry and account
  navigation, using the shared design system described in `docs/redesign/NOTES.md`.
- `/library` and `/history` offer the registered styles. Each style links directly to
  its movements, cited history, and the existing practice prompts.
- `/library/:style/:move` supports direct links, movement/type/teacher search,
  source anchors, previous/next lessons, and a return link preserving filters.
- At narrow widths, the browser and detail become a single column. Opening a
  lesson hides the redundant sidebar; its return link restores the browser.
- MongoDB practice prompts, account features, journal, music and metronome remain
  available. Curated lessons load independently of the backend.

## Written content and demonstrations

**Verified exact demonstrations: none.** Browser access failed before footage
could be inspected. A working source page, embedded link, matching title or
search metadata is not evidence that visible video content matches a lesson.
All candidate links remain explicitly **Video pending**, with separate notes on
what is known. Pending candidates are never embedded as verified demonstrations.

| Style | Entry | Classification | Written review | Exact demonstration |
|---|---|---|---|---|
| Waacking | Lines | Foundational technique | Source-reviewed | Pending — Rachel Lee / *SCAPE candidate |
| Waacking | Overheads | Foundational technique | Source-reviewed | Pending — DanceWithAbby candidate |
| Waacking | Rolls | Foundational technique | Source-reviewed | Pending — Sandra / Tuiwok Talento candidate |
| Waacking | Posing | Broad foundational technique | Limited — direct article access blocked | Pending — no exact candidate selected |
| Hip-Hop | Running Man | Named social move | Source-reviewed | Pending — video linked by STEEZY |
| Hip-Hop | Roger Rabbit | Named social move | Source-reviewed | Pending — video linked by STEEZY |
| Hip-Hop | Bart Simpson | Named social move | Source-reviewed | Pending — video linked by STEEZY |
| Hip-Hop | Steve Martin (replaces Fila, 3 Dec 2026) | Named social move | Source-reviewed | Confirmed by site owner |
| House | Jack | Foundational mechanism | Source-reviewed | Pending — Jardy Santiago candidate |
| House | Loose Legs | Named footwork | Source-reviewed | Pending — Jardy Santiago candidate |
| House | Pas de Bourrée | Named footwork | Source-reviewed | Pending — Jardy Santiago candidate |
| House | Shuffle | Named footwork | Source-reviewed | Pending — BANRI candidate |
| House | Heel Step | Named footwork | Source-reviewed | Pending — BANRI candidate |

Each record stores its direct source/candidate URLs, credits, checked date,
step-level source references, and verification limitations in `src/content/`.
Where the written explanation and candidate video use different teachers, they
are not represented as a visually confirmed match of the same variation.

## Historical and cultural review

The three original Markdown files retain their cultural sections, inline
citations and source lists. Agent dictionaries, simulated default counts,
choreography examples and tournament scoring have been removed from these
learning documents. Teaching rhythms remain only when credited to a lesson;
they do not impose a universal duration on a movement.

- Waacking: corrected the Nordic Journal article credit to **Alyssa Briteramos**.
  Naomi Macalalad Bragin's separate research remains credited through UW Bothell.
  Proctor/Manoel naming accounts remain qualified, and the Black and Latino queer
  Los Angeles context is preserved. The old article PDF and city-planning report
  were not fully accessible; the source review records this. Posing's direct
  Dance Teacher page returned 403, so that entry has limited written verification.
- Hip-Hop: preserves the distinction between hip-hop culture, breaking and later
  social dance vocabulary. Smithsonian, Bronx Historical Society, Johnson,
  Dimitriadis, RHASDA and ISTD were checked with the limits documented in the
  history. The older Folklife URL was inaccessible; the newsletter PDF resolved
  but was not re-read. No move inventor/era is supplied without evidence.
- House: preserves Chicago music history and New York/New Jersey dance
  transmission as related but distinct accounts. Knuckles, Media Burn, UC
  Riverside and Virginia Tech support the review. Choose Chicago and the
  Pentacle PDF could not be fully retrieved. Resident Advisor's film was not
  watched; it is further reading, not a visually verified source in this review.

## Maintenance

Update a style's module and its Markdown history together. New records must have
mechanics, 2–3 cues, a mistake, sources and independent written/video statuses.
Use `move`, `technique` or `concept` explicitly. Unknown names or lineages should
remain unknown rather than being filled from generic dance dictionaries.

Before changing a video to `verified`, inspect its live page and visible footage,
record the exact title, teacher/publisher, timestamp range and observation in
`video.visualCheck: { checkedAt, note }`, and compare the demonstrated variation
with the written mechanics. Metadata alone cannot pass this requirement.

## Validation and remaining checks

The automated suite covers the content/source-reference contract, home links,
all 13 movement routes, all three cited histories, search/type filters, missing
entries, retained filter links, and safe text-only Markdown rendering. These are
server-rendered route checks, not browser click tests.

Production build and automated tests passed for the initial implementation.
The subsequent audit-fix merge removed the earlier effect-dependency warnings.
Responsive breakpoints and overflow rules were reviewed in source. Actual
desktop/mobile visual checks and exact video playback inspection remain pending
because the browser automation host was unavailable and native browser access
could not establish a reliable current URL. No such checks are claimed passed.

## Product polish pass

The welcome page now includes a concise learning path and direct starting-lesson
links. Primary navigation is separated from account actions. A skip link,
larger metadata/citation targets, lesson section links, and a compact mobile
movement selector improve access without changing the sourced content.

Previous/Next stays inside active search/type results. A directly linked lesson
outside those results explains the mismatch and offers a clear-filter action.
Search normalizes accents and also matches source titles and teacher credits.
Browser tabs name the active lesson; navigation remembers list scroll positions
for Back/Forward and respects in-page source anchors. Practice embeds mount only
when the user opens the practice tools.

The active working brief for this pass is: preserve Freestylin's visual identity
and sourced content; improve the welcome, browsing, lesson and history flows;
test the result; document real limits; continue until a reviewable product
milestone is ready. Browser and video verification are separate from automated
source/render checks and must never be inferred from them.

Final polish validation: **70 tests passed**, lint completed with no warnings or
errors, and the production build passed using the lockfile versions (Vite
7.3.8 / Vitest 4.1.12). `npm ci` synchronized the previously stale local install
without changing dependency declarations or the lockfile. A temporary local
production preview returned HTTP 200 for home, all three style libraries and
representative details, each style history, practice, and the built JavaScript
asset. A second source reviewer found no blocking issues. These checks do not
replace real browser interaction, mobile screenshots or video inspection.

## Krump addition — 29 November 2026

Krump follows the same curated record and route architecture: a style card,
searchable foundational techniques, movement details, cited history and links
to its existing practice prompts/music. Stomp, Jab, Chest Pop and Arm Swing
are the initial lessons. Each has step-level sources, practice cues, common
mistakes and independent written/video review notes. All four demonstrations
remain **Video pending** until visible content can be inspected.

The current library contains four styles and 17 lessons. Earlier counts in this
review describe the original three-style implementation. Krump's old agent
counts, choreography and scoring do not appear in the human learning library.
The original unsourced cultural claims have been replaced with qualified,
inline-cited accounts and a source list, with review limits in `Krump.md`.

Krump validation: 72 automated tests pass across all four styles; lint and the
production build pass. These are source/server-render checks. No new browser
visual or video-playback verification is claimed for this addition.
