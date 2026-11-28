import { Link, NavLink } from 'react-router-dom';
import { BookOpen, ChevronDown, Heart, Music, UserRound } from 'lucide-react';
import { useAuth } from '../auth-context';

export default function SiteHeader() {
    const { user, logout } = useAuth();
    return (
        <header className="app-header site-header">
            <a className="skip-link" href="#main-content">Skip to content</a>
            <div className="header-masthead">
            <Link to="/" className="app-title site-brand" aria-label="Freestylin home">
                <Music className="title-icon" size={38} aria-hidden="true" /> Freestylin
            </Link>
            <details className="account-navigation">
                <summary><UserRound size={17} aria-hidden="true" /><span>{user ? user.username : 'Your account'}</span><ChevronDown size={15} aria-hidden="true" /></summary>
                <nav aria-label="Account navigation" className="account-links">
                    {user ? <>
                        <Link to="/favorites" className="btn btn-nav"><Heart size={16} /> My Favorites</Link>
                        <Link to="/journal" className="btn btn-nav"><BookOpen size={16} /> Journal</Link>
                        <Link to="/submit" className="btn btn-nav">Submit Prompt</Link>
                        {user.isAdmin && <Link to="/admin" className="btn btn-nav">Admin</Link>}
                        <button onClick={logout} className="btn btn-nav">Logout</button>
                    </> : <>
                        <Link to="/login" className="btn btn-nav">Login</Link>
                        <Link to="/register" className="btn btn-nav">Register</Link>
                    </>}
                </nav>
            </details>
            </div>
            <p className="app-subtitle">An app to help build your freestyle</p>
            <nav className="nav-buttons" aria-label="Main navigation">
                <NavLink to="/" end className="btn btn-nav">Home</NavLink>
                <NavLink to="/library" className="btn btn-nav">Move library</NavLink>
                <NavLink to="/history" className="btn btn-nav">History & culture</NavLink>
                <NavLink to="/practice" className="btn btn-nav">Practice prompts</NavLink>
            </nav>
        </header>
    );
}
