import { waacking } from './waacking';
import { hiphop } from './hiphop';
import { house } from './house';
import { krump } from './krump';
import { lessons } from './lessons';

// Curated teaching content is versioned with the site. User-submitted practice
// prompts remain in MongoDB; neither a seed nor a migration is needed here.
// Moves follow the order of lessons.js; each gains its how-to steps and the
// confirmed demonstration video, which replaces the older candidate link.
export const libraryStyles = [hiphop, krump, house, waacking].map(style => {
    const styleLessons = lessons[style.id] || {};
    const order = Object.keys(styleLessons);
    const rank = move => (order.includes(move.id) ? order.indexOf(move.id) : order.length);
    return {
        ...style,
        moves: [...style.moves].sort((a, b) => rank(a) - rank(b)).map(move => ({
            ...move,
            style: style.name,
            steps: styleLessons[move.id]?.steps || [],
            video: styleLessons[move.id]?.video || { status: 'pending', note: 'No confirmed demonstration has been added for this move yet.' },
        })),
    };
});

export const typeLabels = {
    move: 'Named move',
    technique: 'Foundational technique',
    concept: 'Style-wide concept',
};

export function getLibraryStyle(id, styles = libraryStyles) {
    return styles.find(style => style.id === id);
}

/** Browser-tab title for a route. Pass the edited library to name admin-added moves. */
export function pageTitle(pathname, styles = libraryStyles) {
    const [section, styleId, moveId] = pathname.split('/').filter(Boolean);
    const style = getLibraryStyle(styleId, styles);
    const move = style?.moves.find(item => item.id === moveId);
    if (section === 'library' && move) return `${move.name} · ${style.name} | Freestylin`;
    if (section === 'library' && style) return `${style.name} move library | Freestylin`;
    if (section === 'history' && style) return `${style.name} history & culture | Freestylin`;
    const labels = { library: 'Move library', history: 'History & culture', practice: 'Practice prompts', login: 'Login', register: 'Register', journal: 'Training journal', favorites: 'My favorites', submit: 'Submit a prompt', admin: 'Admin' };
    return `${labels[section] || 'Find your groove'} | Freestylin`;
}

function searchText(value) {
    return value.normalize('NFD').replace(/\p{M}/gu, '').toLocaleLowerCase();
}

export function filterMoves(style, { query = '', type = 'all' } = {}) {
    const terms = searchText(query).trim().split(/\s+/).filter(Boolean);
    return style.moves.filter(move => {
        const text = searchText([move.name, ...move.aliases, move.category, move.description,
            ...move.sources.map(source => `${source.title} ${source.credit || ''}`)].join(' '));
        return (type === 'all' || move.type === type) && terms.every(term => text.includes(term));
    });
}
