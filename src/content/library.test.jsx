import { describe, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import App from '../App';
import SourceMarkdown from '../components/SourceMarkdown';
import { filterMoves, libraryStyles, pageTitle } from './library';

function pageAt(path) {
    vi.stubGlobal('navigator', { onLine: true });
    return renderToStaticMarkup(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>);
}

describe('curated library content contract', () => {
    it('keeps each style distinct and every movement backed by resolvable sources', () => {
        expect(new Set(libraryStyles.map(style => style.id)).size).toBe(4);
        for (const style of libraryStyles) {
            expect(new Set(style.moves.map(move => move.id)).size).toBe(style.moves.length);
            for (const move of style.moves) {
                expect(move.style).toBe(style.name);
                expect(['move', 'technique', 'concept']).toContain(move.type);
                expect(move.mechanics.length).toBeGreaterThanOrEqual(4);
                expect(move.cues.length).toBeGreaterThanOrEqual(2);
                expect(move.cues.length).toBeLessThanOrEqual(3);
                expect(move.mistakes.length).toBeGreaterThan(0);
                expect(move.music.trim()).not.toBe('');
                const ids = new Set(move.sources.map(source => source.id));
                for (const id of [...move.sourceIds, ...move.mechanics.flatMap(step => step.sourceIds || [])]) expect(ids.has(id), `${style.name}/${move.name}: ${id}`).toBe(true);
                for (const source of move.sources) expect(new URL(source.url).protocol).toBe('https:');
                expect(move.verification.note.length).toBeGreaterThan(30);
                expect(move.video.note.length).toBeGreaterThan(30);
                // No candidate becomes a verified demo merely because it has a URL.
                if (move.video.status === 'verified') {
                    expect(move.video.visualCheck?.note).toBeTruthy();
                    expect(move.video.visualCheck?.checkedAt).toBeTruthy();
                }
            }
        }
    });

    it('searches alternate names and applies entry-type filters without crossing styles', () => {
        const house = libraryStyles.find(style => style.id === 'house');
        expect(filterMoves(house, { query: 'bourree' }).map(move => move.id)).toContain('pas-de-bourree');
        expect(filterMoves(house, { type: 'technique' }).map(move => move.id)).toContain('jack');
        expect(filterMoves(house, { query: 'Running Man' })).toEqual([]);
        expect(filterMoves(house, { query: 'no-such-movement' })).toEqual([]);
        expect(filterMoves(house, { query: 'bourrée' }).map(move => move.id)).toEqual(filterMoves(house, { query: 'bourree' }).map(move => move.id));
        expect(filterMoves(house, { query: 'Leňa' }).map(move => move.id)).toEqual(filterMoves(house, { query: 'Lena' }).map(move => move.id));
    });

    it('names browser tabs for the selected lesson and style history', () => {
        expect(pageTitle('/library/house/jack')).toBe('Jack · House | Freestylin');
        expect(pageTitle('/history/waacking')).toBe('Waacking history & culture | Freestylin');
        expect(pageTitle('/practice')).toBe('Practice prompts | Freestylin');
        expect(pageTitle('/history/krump')).toBe('Krump history & culture | Freestylin');
    });

    it('connects Krump foundations to its own history and existing practice flow', () => {
        const krump = libraryStyles.find(style => style.id === 'krump');
        expect(krump.moves.map(move => move.name)).toEqual(expect.arrayContaining(['Stomp', 'Jab', 'Chest Pop', 'Arm Swing']));
        const html = pageAt('/library/krump');
        expect(html).toContain('href="/history/krump"');
        expect(html).toContain('href="/practice?style=Krump"');
        expect(html).not.toContain('/library/krump/running-man');
    });
});

describe('welcome and style → movement → detail routes', () => {
    it('makes the welcome page the home route and retains practice access', () => {
        const html = pageAt('/');
        expect(html).toContain('Find your groove.');
        expect(html).toContain('href="/practice"');
        expect(html).not.toContain('Loading prompts...');
        for (const style of libraryStyles) expect(html).toContain(`href="/library/${style.id}"`);
    });

    for (const style of libraryStyles) {
        it(`renders ${style.name} browsing, details and cited history`, () => {
            const list = pageAt(`/library/${style.id}`);
            expect(list).toContain(`Explore ${style.name}`);
            expect(list).toContain(`href="/history/${style.id}"`);
            for (const move of style.moves) {
                expect(list).toContain(`/library/${style.id}/${move.id}`);
                const detail = pageAt(`/library/${style.id}/${move.id}`);
                expect(detail).toContain('id="move-title"');
                expect(detail).toContain('How the movement works');
                expect(detail).toContain('Common mistakes');
                expect(detail).toContain('Sources &amp; teaching credits');
                expect(detail).toContain('What was actually checked');
                if (move.video.status === 'pending') {
                    expect(detail).toContain('Video pending');
                    expect(detail).not.toContain('src="https://www.youtube.com/embed/');
                }
                for (const id of move.sourceIds) expect(detail).toContain(`id="source-${style.id}-${move.id}-${id}"`);
            }
            const history = pageAt(`/history/${style.id}`);
            expect(history).toContain('History source review');
            expect(history).toContain('noopener noreferrer');
            expect(history).not.toContain('Proposed Agent');
            expect(history).not.toContain('Tournament &amp; Scoring');
            expect(history).not.toContain('Default counts');
        });
    }

    it('handles missing lessons and empty searches without showing unrelated content', () => {
        expect(pageAt('/library/house/not-a-move')).toContain('That lesson isn’t here');
        expect(pageAt('/library/not-a-style')).toContain('That lesson isn’t here');
        expect(pageAt('/library/house?q=not-a-movement')).toContain('No matching movements.');
        expect(pageAt('/library/house?type=technique')).not.toContain('<h3>Loose Legs</h3>');
    });

    it('keeps query filters on the detail-to-list path', () => {
        expect(pageAt('/library/house/jack?q=jack&type=technique')).toContain('/library/house?q=jack&amp;type=technique');
    });

    it('keeps adjacent lessons inside the active result set', () => {
        const html = pageAt('/library/house/jack?type=technique');
        const pagination = html.match(/<nav class="move-pagination"[\s\S]*?<\/nav>/)?.[0];
        expect(pagination).not.toContain('href=');
        expect(html).toContain('Lesson 1 of 1');
        const outside = pageAt('/library/house/loose-legs?type=technique');
        expect(outside).toContain('This lesson is outside your current filters.');
    });

    it('offers mobile switching, section links and one main lesson heading', () => {
        const html = pageAt('/library/house/jack');
        expect(html).toContain('aria-label="Switch House movement"');
        expect(html).toContain('href="#mechanics-heading"');
        expect(html).toContain('href="#sources-heading"');
        expect(html).toContain('href="#main-content"');
        expect(html.match(/<h1[ >]/g)).toHaveLength(1);
        // Music only mounts after the practice disclosure is opened.
        expect(html).not.toContain('<iframe');
    });
});

describe('history rendering', () => {
    it('escapes raw markup and rejects executable or protocol-relative links', () => {
        const html = renderToStaticMarkup(<SourceMarkdown text={'# Test\n\n<script>alert(1)</script>\n\n[bad](javascript:evil) [external](//evil.test) [good](https://example.com)'} />);
        expect(html).toContain('&lt;script&gt;');
        expect(html).not.toContain('href="javascript:');
        expect(html).not.toContain('href="//');
        expect(html).toContain('href="https://example.com"');
    });
});
