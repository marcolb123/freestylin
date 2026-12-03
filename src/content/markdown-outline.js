// Shared by the history renderer and its contents list, so heading anchors and
// contents links always agree.
export const stripFrontmatter = text => text.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, '');

const plain = text => text.replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/[*`]/g, '');

export const headingId = text => `section-${plain(text).toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`;

/** The level-two headings of a history, for an in-page contents list. */
export function markdownOutline(text) {
    return stripFrontmatter(text).split(/\r?\n/)
        .filter(line => /^## /.test(line.trim()))
        .map(line => { const title = line.trim().slice(3); return { id: headingId(title), title: plain(title) }; });
}
