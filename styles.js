// ═══════════════════════════════════════════════════════════
// 🕺 STREET & CLUB STYLES — single source of truth
// ═══════════════════════════════════════════════════════════
// Imported by the server (schema enum + API validation), the seed scripts,
// and the frontend (filter chips + badges), so the list can't drift apart.
//
// Lives at the repo root rather than under src/ because the backend needs it
// too; Vite resolves `../styles.js` from src/ without any config.
//
// The order here is the display order everywhere: Hip-Hop, Krump, House, Waacking.

// `bpm` seeds the practice metronome when a style is picked. These are
// sensible starting points rather than settled fact — dancers have their own
// preferences, which is why the tempo stays adjustable.
//
// `libraryId` is the style's id in the move library URL (/library/hip-hop).
//
// `mix` is the default track for a style. A dancer can replace it with their
// own link at runtime.
export const STYLE_META = [
  {
    name: 'Hip-Hop', libraryId: 'hip-hop', color: '#FFE66D',
    bpm: { min: 85, max: 100, default: 92 },
    mix: { title: 'Hip-Hop Battle Mix: Final Round Energy Vol. 6 by TheSmallGmG', url: 'https://soundcloud.com/thesmallgmg/hip-hop-battle-mix-final-2' }
  },
  {
    name: 'Krump', libraryId: 'krump', color: '#FF6B6B',
    bpm: { min: 70, max: 100, default: 85 },
    mix: { title: 'DJ Paust: Amp Up 2K26 Krump', url: 'https://soundcloud.com/paust-boi-ax/dj-paust-amp-up-2k26-krump' }
  },
  {
    name: 'House', libraryId: 'house', color: '#95E1D3',
    bpm: { min: 120, max: 130, default: 125 },
    mix: { title: 'SonSuma’s House Dance Battle & Trainings Mix Vol. 8', url: 'https://soundcloud.com/sonsuma/trainingsmix8' }
  },
  {
    name: 'Waacking', libraryId: 'waacking', color: '#C77DFF',
    bpm: { min: 110, max: 130, default: 120 },
    mix: { title: 'Waacking mixtape by yessyaa', url: 'https://soundcloud.com/esya-jou/waacking-mixtape' }
  },
];

/** Style names, in display order. Used as the Mongoose enum and API validation. */
export const STYLES = STYLE_META.map(s => s.name);

/** Move-library ids, in display order. The server validates library edits against these. */
export const LIBRARY_IDS = STYLE_META.map(s => s.libraryId);

/** Used when a submission arrives without a style. */
export const DEFAULT_STYLE = 'Hip-Hop';

const FALLBACK_COLOR = '#A0A0A0';
const FALLBACK_TEMPO = { min: 60, max: 180, default: 100 };

/** Chip/badge colour for a style, falling back for unknown or missing values. */
export const styleColor = (style) =>
  STYLE_META.find(s => s.name === style)?.color || FALLBACK_COLOR;

/** Tempo range for a style, for seeding the practice metronome. */
export const styleTempo = (style) =>
  STYLE_META.find(s => s.name === style)?.bpm || FALLBACK_TEMPO;

/** Default mix for a style, or null when there isn't one. */
export const styleMix = (style) =>
  STYLE_META.find(s => s.name === style)?.mix || null;
