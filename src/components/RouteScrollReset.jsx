import { useEffect, useLayoutEffect, useRef } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';
import { pageTitle } from '../content/library';
import { useLibraryStyles } from '../content/library-store';

export default function RouteScrollReset() {
    const { pathname, key, hash } = useLocation();
    const navigationType = useNavigationType();
    const positions = useRef(new Map());
    const lastPath = useRef(pathname);
    const { styles } = useLibraryStyles();
    useEffect(() => {
        document.title = pageTitle(pathname, styles);
    }, [pathname, styles]);
    useEffect(() => {
        const original = window.history.scrollRestoration;
        window.history.scrollRestoration = 'manual';
        return () => { window.history.scrollRestoration = original; };
    }, []);
    useLayoutEffect(() => {
        const changedPage = lastPath.current !== pathname;
        lastPath.current = pathname;
        if (hash) {
            let id;
            try { id = decodeURIComponent(hash.slice(1)); } catch { id = hash.slice(1); }
            document.getElementById(id)?.scrollIntoView({ block: 'start' });
        } else if (navigationType === 'POP' && positions.current.has(key)) {
            window.scrollTo({ top: positions.current.get(key), left: 0, behavior: 'instant' });
        } else if (changedPage) {
            window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
        }
        const saved = positions.current;
        return () => {
            saved.set(key, window.scrollY);
            if (saved.size > 100) saved.delete(saved.keys().next().value);
        };
    }, [key, pathname, hash, navigationType]);
    return null;
}
