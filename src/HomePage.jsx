import { Link } from 'react-router-dom';
import { ArrowDown, ArrowRight } from 'lucide-react';
import SiteHeader from './components/SiteHeader';
import SiteFooter from './components/SiteFooter';
import { libraryStyles } from './content/library';
import { styleColor } from '../styles';

export default function HomePage() {
    return (
        <div className="site-shell">
            <SiteHeader />
            <main className="site-main home" id="main-content" tabIndex={-1}>
                <section className="home-hero" aria-labelledby="welcome-title">
                    <div className="hero-copy">
                        <p className="kicker">Learn · Listen · Freestyle</p>
                        <h1 id="welcome-title" className="hero-title display">
                            <span className="hero-line">Find your groove.</span>{' '}
                            <span className="hero-line hero-line-outline">Make it your own.</span>
                        </h1>
                        <p className="hero-lede">Start with a movement. Get to know its mechanics, learn where the dance comes from, and take it into your next freestyle.</p>
                        <div className="hero-actions">
                            <a href="#explore-styles" className="btn btn-primary btn-lg">Choose a style <ArrowDown size={20} aria-hidden="true" /></a>
                            <Link to="/practice" className="btn btn-secondary btn-lg">Start practice <ArrowRight size={20} aria-hidden="true" /></Link>
                        </div>
                    </div>
                </section>

                <section id="explore-styles" className="home-lineup" aria-labelledby="styles-title">
                    <header className="section-head">
                        <div>
                            <h2 id="styles-title" className="display section-title">Choose a style</h2>
                        </div>
                        <Link to="/history" className="text-link">History &amp; culture <ArrowRight size={18} aria-hidden="true" /></Link>
                    </header>
                    <ol className="lineup">
                        {libraryStyles.map((style, i) => {
                            return (
                                <li className="lineup-item" id={`style-${style.id}`} key={style.id} style={{ '--style-color': styleColor(style.name) }}>
                                    <Link className="lineup-main" to={`/library/${style.id}`}>
                                        <span className="lineup-num" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                                        <span className="lineup-name display">{style.name}</span>
                                    </Link>
                                    <div className="lineup-links">
                                        <Link to={`/history/${style.id}`}>Read the history</Link>
                                    </div>
                                </li>
                            );
                        })}
                    </ol>
                </section>

                <section className="home-steps" aria-labelledby="steps-title">
                    <h2 id="steps-title" className="visually-hidden">How a session works</h2>
                    <ol>
                        <li><span className="step-num display" aria-hidden="true">1</span><strong>Find your style</strong><span>Choose a dance style.</span></li>
                        <li><span className="step-num display" aria-hidden="true">2</span><strong>Learn the vocabulary</strong></li>
                        <li><span className="step-num display" aria-hidden="true">3</span><strong>Make it your own</strong><span>Put on music, run the count and bring one idea into your freestyle.</span></li>
                    </ol>
                </section>

            </main>
            <SiteFooter />
        </div>
    );
}
