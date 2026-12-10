import { describe, expect, it } from 'vitest';
import { applyLibraryEdits, slugify } from './library-edits';
import { libraryStyles } from './library';
import { LIBRARY_IDS } from '../../styles.js';

const house = libraryStyles.find(style => style.id === 'house');
const firstHouse = house.moves[0];
const houseAfter = (edits, options) => applyLibraryEdits(libraryStyles, edits, options).find(style => style.id === 'house');

describe('move library edits', () => {
    it('matches the library ids the server accepts', () => {
        expect(libraryStyles.map(style => style.id)).toEqual(LIBRARY_IDS);
    });

    it('leaves the library alone when there are no edits', () => {
        expect(applyLibraryEdits(libraryStyles, [])).toBe(libraryStyles);
    });

    it('renames a move and rewrites its steps without changing its address', () => {
        const edited = houseAfter([{ styleId: 'house', slug: firstHouse.id, name: 'The Jack', steps: ['One', 'Two'] }]);
        expect(edited.moves[0]).toMatchObject({ id: firstHouse.id, name: 'The Jack', steps: ['One', 'Two'], edited: true, custom: false });
        expect(edited.moves[0].video).toEqual(firstHouse.video);
    });

    it('keeps built-in fields an edit leaves out', () => {
        const edited = houseAfter([{ styleId: 'house', slug: firstHouse.id, name: 'Renamed' }]);
        expect(edited.moves[0].steps).toEqual(firstHouse.steps);
    });

    it('swaps or removes a move video', () => {
        const swapped = houseAfter([{ styleId: 'house', slug: firstHouse.id, videoId: 'AG74EpfwVuE', videoTitle: 'New demo' }]);
        expect(swapped.moves[0].video).toMatchObject({ status: 'verified', url: 'https://www.youtube.com/watch?v=AG74EpfwVuE', title: 'New demo' });
        const removed = houseAfter([{ styleId: 'house', slug: firstHouse.id, videoId: '' }]);
        expect(removed.moves[0].video.status).toBe('pending');
    });

    it('hides a move from visitors but not from the admin list', () => {
        const edits = [{ styleId: 'house', slug: firstHouse.id, hidden: true }];
        expect(houseAfter(edits).moves.map(move => move.id)).not.toContain(firstHouse.id);
        expect(houseAfter(edits, { includeHidden: true }).moves[0]).toMatchObject({ id: firstHouse.id, hidden: true });
    });

    it('adds a new move at the end once it has a name and steps', () => {
        const edited = houseAfter([
            { styleId: 'house', slug: 'skate', name: 'Skate', steps: ['Glide'] },
            { styleId: 'house', slug: 'half-done', name: 'Half done' },
        ]);
        expect(edited.moves.at(-1)).toMatchObject({ id: 'skate', name: 'Skate', style: 'House', custom: true, aliases: [], sources: [] });
        expect(edited.moves.map(move => move.id)).not.toContain('half-done');
        expect(edited.moves).toHaveLength(house.moves.length + 1);
    });

    it('follows a saved order', () => {
        const order = [...house.moves.map(move => move.id)].reverse();
        const edited = houseAfter(order.map((slug, index) => ({ styleId: 'house', slug, order: index })));
        expect(edited.moves.map(move => move.id)).toEqual(order);
    });

    it('ignores edits for other styles', () => {
        const edited = houseAfter([{ styleId: 'krump', slug: firstHouse.id, name: 'Wrong style' }]);
        expect(edited.moves[0].name).toBe(firstHouse.name);
    });

    it('turns a move name into an address', () => {
        expect(slugify('Pas de Bourrée')).toBe('pas-de-bourree');
        expect(slugify('  Lofting / Floor  ')).toBe('lofting-floor');
        expect(slugify('!!!')).toBe('');
    });
});
