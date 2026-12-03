# Freestylin redesign — decisions and verification

## Iteration 2 (3 December 2026): simpler pages

- **Homepage:** removed the "Every session" box, the lineup taglines and move lists, the "Start with …" links and the "Learn the movement" note. Style names are centred in their colour bands. The steps now read "Choose a dance style" and "Learn the vocabulary".
- **Move pages:** just the move name, 3–4 short imperative steps (modelled on STEEZY's beginner write-ups) and the YouTube demo. Steps and confirmed videos live in `src/content/lessons.js`; the longer sourced mechanics stay in the style files, unused for now.
- **Removed from the interface:** move search, entry-type filter, sources and teaching credits, status tags, cues, mistakes, music notes, practice tools, previous/next, and the history "Source Review" sections and source-review box.
- **Hip-Hop:** Fila is replaced by Steve Martin, matching the confirmed video list.
- **Waacking order:** Posing, Lines, Overheads, Rolls.
- **Missing links:** Waacking Rolls ("Waacking: Arm Rolls") and Krump Stomp ("KRUMP TUTORIAL #1: BASICS (STOMP)") came without URLs and could not be found by search, so those pages show steps only.

The notes below describe the first iteration.

A design and responsive-layout refactor. Routes, deep links, content, search and
filters, citations, video-verification labels, practice, music, journal and
account behaviour are unchanged.

## Art direction

| Area | Direction | How it shows up |
| --- | --- | --- |
| Homepage | Jam flyer | Stacked condensed headline, a second line in outlined spot yellow with an offset "misregistration" shadow, a rotated "Every session" ticket, a halftone fade behind the hero, and a flat-colour style lineup like a flyer bill. |
| Library, lessons, history | Editorial field guide | Ink rules, numbered entries, kicker → headline → standfirst order, a serif reading column, a compact index beside the lesson, a sticky section strip, and a history contents rail. |

The references were used for principles only; no layouts, lettering or imagery were copied.

- **Cornell Hip Hop flyers**: one ink on tinted paper stock, heavy display
  lettering beside outline lettering, stacked day and time lines, and boxed info blocks.
- **The Face case study**: the case study page itself says little about hierarchy beyond an
  editorial and audio focus and one identity carried across web and print. The hierarchy here
  (kicker, headline, standfirst, rules) follows general editorial practice.
- **Groove Index**: style chips with counts, then a move index with keyword and type
  filters, previous/next between moves, and explicit status for unverified material.

## System

- **Type:** Archivo Variable at condensed widths (62–75%) for display and labels;
  Archivo at normal width for UI; Source Serif 4 for long reading. The fonts are
  self-hosted with `@fontsource-variable`, so there are no third-party font requests.
- **Palette:** newsprint paper `#f3ecdd`, one ink `#15120e`, and highlighter yellow
  `#ffd23f` for active marks only. Style colours come from `styles.js`, the same
  source as the practice chips, and always carry ink text, so Waacking, Hip-Hop,
  House and Krump each keep their own colour on every screen.
- **Components:** the legacy class names (`btn-spin`, `btn-toggle`, `btn-nav`, `btn-ai`,
  `btn-clear`) now map to three button roles: primary, secondary and danger. Chips are
  square with a colour key, tags are flat status labels, and fields, panels and notices are shared.
  Every inline colour style was removed from the components.
- **Texture:** halftone appears only in the homepage hero and the empty video slot.
  The full-page graffiti backdrop (`public/graffiti-background.webp`) was removed;
  it had no credit and is no longer referenced.

## Layout decisions

- **Header:** one masthead for every screen, including Journal, Favorites, auth,
  Submit and Admin, which previously had their own headers. On phones it is a single
  brand row plus a four-tab row (about 96 px, down from about 230 px). Labels are
  short below 1024 px ("Moves") and full above ("Move library").
- **Homepage:** "Choose a style" is the first and primary action; "Start practice"
  sits beside it. Both are above the fold at 320 px.
- **Lesson on phones and tablets (<1024 px):** the style bar and index are hidden and a pinned
  ink bar holds "← House" and the move picker. The title, lede, status tags and section strip
  follow, with mechanics immediately after. "Field note" context moved below the mechanics,
  so step 1 is closer to the top.
- **Lesson on desktop:** a sticky 17.5 rem move index and a reading column of up to 50 rem.
  The section strip (Mechanics, Practice cues, Video, Sources, with counts) is sticky.
- **Video:** verified lessons show the embed with a "Demonstration verified" label
  and the teacher credit. Pending lessons show a designed "No verified demo yet" slot,
  the candidate link marked "not verified", and the existing disclosure. No lesson has
  a verified video today, so I checked the verified layout once with a temporary local data
  change, then reverted it.
- **Listing:** on the style page the overview heading ("Explore House") is now the page `h1`
  and the index name is an `h2`. Lessons still have exactly one `h1`.
- **History:** headings get stable anchors and a contents list. It is a sticky rail on desktop
  and an inline box on phones.
- **Practice:** prompt card on the left and a sticky count, tempo and music rail on desktop.
  Style chips use the shared palette.

## Verification

- `npm run lint`, `npm test` (72 tests) and `npm run build` pass.
- I captured screenshots with mobile emulation at 320, 390, 768 and 1440 px. No page has
  horizontal overflow.
- Walkthrough at 375 px: homepage, "Choose a style", style, search ("bourree"), lesson,
  Video jump, "← House" back link and browser back. Search is preserved, the scroll position
  is restored, and the anchors clear both sticky bars.
- Audit at 375 px of `/`, `/library`, `/library/house`, `/library/house/jack`, `/history/krump`,
  `/practice`, `/login`, `/register` and an empty search: every page has one `h1`, and the
  controls are at least 44 px. The exception is inline citation markers, which are 28 px.
- Focus is a 3 px blue ring on paper and a yellow ring on ink. Measured text contrast: ink on paper 15.9:1, soft ink 8.4:1, faint ink 5.1:1
  (labels only), danger red 5.6:1, and ink on every style colour at least 6.7:1 (Krump red).

## Known limits

- Journal, Favorites and Admin were restyled and their markup now uses the shared
  components, but I did not exercise them while signed in. The edits to them were markup-only.
- Every movement video is currently "pending", so the verified state was checked only with
  a temporary data change.
- The before and after screenshots in `docs/redesign/` are working files and are not committed.
