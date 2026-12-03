import { Link } from 'react-router-dom';

export default function SiteFooter() {
    return (
        <footer className="site-footer">
            <span className="footer-brand display">Freestylin</span>
            <span>Learn. Listen. Freestyle.</span>
            <Link to="/history" className="text-link">Every dance has a story</Link>
        </footer>
    );
}
