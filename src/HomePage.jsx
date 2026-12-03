import { Link } from 'react-router-dom';
import { ArrowDown, ArrowRight } from 'lucide-react';
import SiteHeader from './components/SiteHeader';
import SiteFooter from './components/SiteFooter';
import { libraryStyles, typeLabels } from './content/library';
import { styleColor } from '../styles';

const lessonCount = libraryStyles.reduce((total, style) => total + style.moves.length, 0);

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
                    <aside className="hero-ticket" aria-label="What is inside">
                        <p className="ticket-head">Every session</p>
                        <ul>
                            <li><strong>{libraryStyles.length}</strong> distinct styles</li>
                            <li><strong>{lessonCount}</strong> credited lessons</li>
                            <li><strong>8</strong> count practice &amp; music</li>
                        </ul>
                        <p className="ticket-foot">Sources credited · Video status labelled</p>
                    </aside>
                </section>

                <section id="explore-styles" className="home-lineup" aria-labelledby="styles-title">
                    <header className="section-head">
                        <div>
                            <p className="kicker">Distinct styles. Distinct roots.</p>
                            <h2 id="styles-title" className="display section-title">Choose a style</h2>
                        </div>
                        <Link to="/history" className="text-link">History &amp; culture <ArrowRight size={18} aria-hidden="true" /></Link>
                    </header>
                    <ol className="lineup">
                        {libraryStyles.map((style, i) => {
                            const first = style.moves[0];
                            return (
                                <li className="lineup-item" id={`style-${style.id}`} key={style.id} style={{ '--style-color': styleColor(style.name) }}>
                                    <Link className="lineup-main" to={`/library/${style.id}`}>
                                        <span className="lineup-num" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                                        <span className="lineup-name display">{style.name}</span>
                                        <span className="lineup-tagline">{style.tagline}</span>
                                        <span className="lineup-meta">{style.moves.length} lessons · {style.moves.slice(0, 3).map(move => move.name).join(' · ')}</span>
                                    </Link>
                                    <div className="lineup-links">
                                        <Link to={`/library/${style.id}/${first.id}`}>Start with {first.name}<span className="visually-hidden"> ({typeLabels[first.type]})</span></Link>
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
                        <li><span className="step-num display" aria-hidden="true">1</span><strong>Find your style</strong><span>Choose a dance and keep its roots in view.</span></li>
                        <li><span className="step-num display" aria-hidden="true">2</span><strong>Get to know a movement</strong><span>Follow the pathway, feel the weight change, try the cues.</span></li>
                        <li><span className="step-num display" aria-hidden="true">3</span><strong>Make it your own</strong><span>Put on music, run the count and bring one idea into your freestyle.</span></li>
                    </ol>
                </section>

                <section className="home-note" aria-labelledby="learning-note-title">
                    <h2 id="learning-note-title">Learn the movement. Know its context.</h2>
                    <p>Each lesson separates named moves from foundational techniques, credits its teaching sources, and tells you what has been checked. A video marked “pending” has not been visually verified as an exact demonstration.</p>
                    <p>These lessons are starting points for practice, not a universal syllabus. Teachers and communities may use different names and versions.</p>
                </section>
            </main>
            <SiteFooter />
        </div>
    );
}
