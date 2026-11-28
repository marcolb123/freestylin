import { Link } from 'react-router-dom';
import { BookOpen, Disc3, Library, Sparkles } from 'lucide-react';
import SiteHeader from './components/SiteHeader';
import { libraryStyles } from './content/library';
import { styleColor } from '../styles';

export default function HomePage() {
    return (
        <div className="app-container learning-shell">
            <SiteHeader />
            <main className="app-content learning-content" id="main-content" tabIndex={-1}>
                <section className="prompt-card welcome-card" aria-labelledby="welcome-title">
                    <div className="welcome-main">
                        <p className="library-eyebrow"><Disc3 size={18} aria-hidden="true" /> Welcome to your dance practice</p>
                        <h1 id="welcome-title">Find your groove.<br />Make it your own.</h1>
                        <p className="welcome-copy">Start with a movement. Get to know its mechanics, learn where the dance comes from, and take it into your next freestyle.</p>
                        <div className="library-actions">
                            <a href="#explore-styles" className="btn btn-spin"><Library size={18} /> Explore the moves</a>
                            <Link to="/practice" className="btn btn-toggle"><Sparkles size={18} /> Spin a practice prompt</Link>
                        </div>
                    </div>
                    <aside className="welcome-route" aria-label="A place to start">
                        <p className="library-eyebrow">A little structure. More freedom.</p>
                        <ol>
                            <li><strong>Find your style</strong><span>Waacking, Hip-Hop or House. Keep their roots in view.</span></li>
                            <li><strong>Get to know a movement</strong><span>Follow the pathway, feel the weight change, try the cues.</span></li>
                            <li><strong>Make it your own</strong><span>Put on music and bring one idea into your freestyle.</span></li>
                        </ol>
                    </aside>
                </section>

                <section id="explore-styles" className="home-styles" aria-labelledby="styles-title">
                    <div className="section-heading">
                        <div><p className="library-eyebrow">Three styles. Distinct roots.</p><h2 id="styles-title">Where do you want to start?</h2></div>
                        <Link to="/history" className="btn btn-nav"><BookOpen size={17} /> History & culture</Link>
                    </div>
                    <nav className="genre-chips home-style-nav" aria-label="Explore a dance style">
                        {libraryStyles.map(style => <Link className="genre-chip" key={style.id} to={`/library/${style.id}`}>{style.name}</Link>)}
                    </nav>
                    <div className="home-style-grid">
                        {libraryStyles.map(style => (
                            <article className="prompt-card style-library-card" id={`style-${style.id}`} key={style.id} style={{ '--style-color': styleColor(style.name) }}>
                                <span className="style-library-mark" aria-hidden="true" />
                                <p className="library-eyebrow">{style.moves.length} movement lessons</p>
                                <h3>{style.name}</h3>
                                <p className="style-tagline">{style.tagline}</p>
                                <p className="style-example-names">{style.moves.slice(0, 3).map(move => move.name).join(' · ')}</p>
                                <Link className="style-starter" to={`/library/${style.id}/${style.moves[0].id}`}>Start with {style.moves[0].name}<span>{style.moves[0].type === 'move' ? 'Named move' : 'Foundational technique'}</span></Link>
                                <div className="library-actions">
                                    <Link to={`/library/${style.id}`} className="btn btn-toggle">Browse {style.name}</Link>
                                    <Link to={`/history/${style.id}`} className="library-text-link">Read the history</Link>
                                </div>
                            </article>
                        ))}
                    </div>
                </section>
                <section className="content-box learning-note" aria-labelledby="learning-note-title">
                    <h2 id="learning-note-title">Learn the movement. Know its context.</h2>
                    <p>Each lesson separates named moves from foundational techniques, credits its teaching sources, and tells you what has been checked. A video marked “pending” has not been visually verified as an exact demonstration.</p>
                    <p>These lessons are starting points for practice, not a universal syllabus. Teachers and communities may use different names and versions.</p>
                </section>
                <footer className="learning-footer"><span>Freestylin · Learn. Listen. Freestyle.</span><Link to="/history">Every dance has a story.</Link></footer>
            </main>
        </div>
    );
}
