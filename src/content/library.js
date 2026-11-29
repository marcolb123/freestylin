import { waacking } from './waacking';
import { hiphop } from './hiphop';
import { house } from './house';
import { krump } from './krump';

// Curated teaching content is versioned with the site. User-submitted practice
// prompts remain in MongoDB; neither a seed nor a migration is needed here.
export const libraryStyles = [waacking, hiphop, house, krump].map(style => ({
    ...style,
    moves: style.moves.map(move => ({ ...move, style: style.name })),
}));

export const typeLabels = {
    move: 'Named move',
    technique: 'Foundational technique',
    concept: 'Style-wide concept',
};

export function getLibraryStyle(id) {
    return libraryStyles.find(style => style.id === id);
}

export function pageTitle(pathname) {
    const [section, styleId, moveId] = pathname.split('/').filter(Boolean);
    const style = getLibraryStyle(styleId);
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
