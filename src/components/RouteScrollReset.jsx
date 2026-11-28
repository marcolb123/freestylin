import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

export default function RouteScrollReset() {
    const { pathname } = useLocation();
    useEffect(() => {
        // Changing filters should preserve position; opening another lesson or
        // returning to the list should begin at the page's navigation.
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    }, [pathname]);
    return null;
}
