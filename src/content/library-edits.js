// Admin edits to the move library, layered over the moves that ship with the
// site. Each edit names a style and a move id (slug) and carries only the
// fields an admin changed; anything left out keeps the built-in value. An edit
// whose slug is not a built-in move adds a new move, once it has a name and
// steps.

const youtubeWatchUrl = (videoId) => `https://www.youtube.com/watch?v=${videoId}`;

/** Turn a typed move name into a URL id: "Pas de Bourrée" → "pas-de-bourree". */
export function slugify(name) {
    return String(name)
        .normalize('NFD').replace(/\p{M}/gu, '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 60)
        .replace(/-+$/, '');
}

function editedVideo(edit, fallback) {
    if (edit.videoId === undefined || edit.videoId === null) return fallback;
    if (edit.videoId === '') return { status: 'pending', note: 'No video for this move.' };
    return {
        status: 'verified',
        url: youtubeWatchUrl(edit.videoId),
        title: edit.videoTitle || '',
        note: 'Added by an admin.',
    };
}

function applyEdit(move, edit) {
    if (!edit) return { ...move, custom: false, edited: false, hidden: false };
    return {
        ...move,
        name: edit.name || move.name,
        steps: edit.steps?.length ? edit.steps : move.steps,
        video: editedVideo(edit, move.video),
        custom: false,
        edited: Boolean(edit.name || edit.steps?.length || (edit.videoId !== undefined && edit.videoId !== null)),
        hidden: edit.hidden === true,
    };
}

function customMove(style, edit) {
    return {
        id: edit.slug,
        name: edit.name,
        style: style.name,
        type: 'move',
        category: '',
        aliases: [],
        description: '',
        sources: [],
        steps: edit.steps,
        video: editedVideo(edit, { status: 'pending', note: 'No video for this move.' }),
        custom: true,
        edited: true,
        hidden: edit.hidden === true,
    };
}

/**
 * The library with admin edits applied. Hidden moves are left out unless
 * `includeHidden` is set (the admin editor shows them, greyed).
 */
export function applyLibraryEdits(styles, edits, { includeHidden = false } = {}) {
    if (!Array.isArray(edits) || !edits.length) {
        return includeHidden ? styles.map(style => ({ ...style, moves: style.moves.map(move => applyEdit(move)) })) : styles;
    }
    return styles.map(style => {
        const forStyle = new Map(edits.filter(edit => edit?.styleId === style.id && typeof edit.slug === 'string').map(edit => [edit.slug, edit]));
        const builtIn = style.moves.map((move, index) => ({ move: applyEdit(move, forStyle.get(move.id)), rank: forStyle.get(move.id)?.order ?? index }));
        const builtInIds = new Set(style.moves.map(move => move.id));
        const added = [...forStyle.values()]
            .filter(edit => !builtInIds.has(edit.slug) && edit.name && edit.steps?.length)
            .map((edit, i) => ({ move: customMove(style, edit), rank: edit.order ?? style.moves.length + i }));
        // Stable sort: moves without a saved position keep their built-in order.
        const moves = [...builtIn, ...added]
            .map((entry, i) => ({ ...entry, i }))
            .sort((a, b) => a.rank - b.rank || a.i - b.i)
            .map(entry => entry.move)
            .filter(move => includeHidden || !move.hidden);
        return { ...style, moves };
    });
}
