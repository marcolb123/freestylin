import { Link, NavLink } from 'react-router-dom';
import { BookOpen, ChevronDown, Heart, LogIn, LogOut, PenLine, Shield, UserPlus, UserRound } from 'lucide-react';
import { useAuth } from '../auth-context';

const navItems = [
    { to: '/', label: 'Home', end: true },
    { to: '/library', label: 'Moves', long: 'Move library' },
    { to: '/history', label: 'History', long: 'History & culture' },
    { to: '/practice', label: 'Practice', long: 'Practice prompts' },
];

/** The one masthead for every screen: compact on phones, a single bar on wider screens. */
export default function SiteHeader() {
    const { user, logout } = useAuth();
    return (
        <header className="site-header on-ink">
            <a className="skip-link" href="#main-content">Skip to content</a>
            <div className="site-header-inner">
                <Link to="/" className="site-brand" aria-label="Freestylin home">
                    <span className="brand-mark" aria-hidden="true">FS</span>
                    <span className="brand-word">Freestylin</span>
                </Link>
                <nav className="site-nav" aria-label="Main navigation">
                    {navItems.map(item => (
                        <NavLink key={item.to} to={item.to} end={item.end} className="site-nav-link">
                            {item.long ? <><span className="nav-short">{item.label}</span><span className="nav-long">{item.long}</span></> : item.label}
                        </NavLink>
                    ))}
                </nav>
                <details className="account-navigation">
                    <summary aria-label={user ? `Account: ${user.username}` : 'Your account'}>
                        <UserRound size={18} aria-hidden="true" />
                        <span className="account-name">{user ? user.username : 'Account'}</span>
                        <ChevronDown size={15} aria-hidden="true" />
                    </summary>
                    <nav aria-label="Account navigation" className="account-links">
                        {user ? <>
                            <Link to="/favorites"><Heart size={16} aria-hidden="true" /> My favorites</Link>
                            <Link to="/journal"><BookOpen size={16} aria-hidden="true" /> Journal</Link>
                            <Link to="/submit"><PenLine size={16} aria-hidden="true" /> Submit a prompt</Link>
                            {user.isAdmin && <Link to="/admin"><Shield size={16} aria-hidden="true" /> Admin</Link>}
                            <button type="button" onClick={logout}><LogOut size={16} aria-hidden="true" /> Log out</button>
                        </> : <>
                            <Link to="/login"><LogIn size={16} aria-hidden="true" /> Log in</Link>
                            <Link to="/register"><UserPlus size={16} aria-hidden="true" /> Register</Link>
                        </>}
                    </nav>
                </details>
            </div>
        </header>
    );
}
