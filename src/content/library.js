import { waacking } from './waacking';
import { hiphop } from './hiphop';
import { house } from './house';

// Curated teaching content is versioned with the site. User-submitted practice
// prompts remain in MongoDB; neither a seed nor a migration is needed here.
export const libraryStyles = [waacking, hiphop, house].map(style => ({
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

export function filterMoves(style, { query = '', type = 'all' } = {}) {
    const terms = query.toLocaleLowerCase().trim().split(/\s+/).filter(Boolean);
    return style.moves.filter(move => {
        const text = [move.name, ...move.aliases, move.category, move.description,
            ...move.sources.map(source => source.credit || '')].join(' ').toLocaleLowerCase();
        return (type === 'all' || move.type === type) && terms.every(term => text.includes(term));
    });
}
