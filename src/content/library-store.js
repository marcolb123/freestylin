import { useEffect, useMemo, useSyncExternalStore } from 'react';
import { apiFetch } from '../api';
import { libraryStyles } from './library';
import { applyLibraryEdits } from './library-edits';

// Admin edits come from the API once per page load. The last copy is kept in
// localStorage so a returning visitor sees edited names straight away instead
// of a flash of the built-in ones. If the API can't be reached, the library
// still works from the moves that ship with the site.
const CACHE_KEY = 'freestylin:library-edits';

function readCache() {
    try {
        const cached = JSON.parse(localStorage.getItem(CACHE_KEY));
        return Array.isArray(cached) ? cached : [];
    } catch {
        return [];
    }
}

let snapshot = { edits: typeof localStorage === 'undefined' ? [] : readCache(), ready: false };
let pending = null;
const listeners = new Set();

function publish(next) {
    snapshot = next;
    listeners.forEach(listener => listener());
}

/** Fetch the latest edits. `force` refetches even if they are already loaded. */
export function loadLibraryEdits({ force = false } = {}) {
    if (pending && !force) return pending;
    if (snapshot.ready && !force) return Promise.resolve(snapshot.edits);
    pending = apiFetch('/api/library', { authenticated: false })
        .then(edits => {
            const list = Array.isArray(edits) ? edits : [];
            try { localStorage.setItem(CACHE_KEY, JSON.stringify(list)); } catch { /* storage full or blocked */ }
            publish({ edits: list, ready: true });
            return list;
        })
        .catch(() => {
            publish({ ...snapshot, ready: true });
            return snapshot.edits;
        })
        .finally(() => { pending = null; });
    return pending;
}

const subscribe = (listener) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
};
const getSnapshot = () => snapshot;

/**
 * The move library with admin edits applied. `ready` turns true once the API
 * has answered (or failed), so a page can tell "not loaded yet" from "not
 * found" for a move an admin added.
 */
export function useLibraryStyles({ includeHidden = false } = {}) {
    const { edits, ready } = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
    useEffect(() => { loadLibraryEdits(); }, []);
    const styles = useMemo(() => applyLibraryEdits(libraryStyles, edits, { includeHidden }), [edits, includeHidden]);
    return { styles, ready };
}
