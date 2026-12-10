import { useEffect, useRef } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowRight, BookOpen, ChevronLeft, Library, Sparkles } from 'lucide-react';
import SiteHeader from './components/SiteHeader';
import SiteFooter from './components/SiteFooter';
import SourceMarkdown from './components/SourceMarkdown';
import { markdownOutline } from './content/markdown-outline';
import YouTubeEmbed from './components/YouTubeEmbed';
import { useLibraryStyles } from './content/library-store';
import { styleColor } from '../styles';
import waackingHistory from '../Waacking.md?raw';
import hiphopHistory from '../HipHop.md?raw';
import houseHistory from '../House.md?raw';
import krumpHistory from '../Krump.md?raw';

const histories = { waacking: waackingHistory, 'hip-hop': hiphopHistory, house: houseHistory, krump: krumpHistory };
const pad = n => String(n).padStart(2, '0');

function MoveDetail({ style, move }) {
    const heading = useRef(null);
    useEffect(() => {
        heading.current?.focus({ preventScroll: true });
    }, [move.id]);
    const hasVideo = move.video.status === 'verified' && move.video.url;
    return (
        <article className="lesson" aria-labelledby="move-title">
            <Link to={`/library/${style.id}`} className="text-link back-to-moves"><ChevronLeft size={18} aria-hidden="true" /> All {style.name} moves</Link>
            <h1 id="move-title" className="display lesson-title" tabIndex={-1} ref={heading}>{move.name}</h1>
            <section className="lesson-steps" aria-labelledby="steps-heading">
                <h2 id="steps-heading" className="visually-hidden">How to do the {move.name}</h2>
                <ol className="move-steps">{move.steps.map((step, i) => <li key={i}><span className="step-num display" aria-hidden="true">{i + 1}</span><p>{step}</p></li>)}</ol>
            </section>
            {hasVideo && <section className="lesson-video" aria-labelledby="video-heading">
                <h2 id="video-heading" className="visually-hidden">Video: {move.video.title}</h2>
                <YouTubeEmbed key={move.video.url} url={move.video.url} title={move.video.title || move.name} />
            </section>}
        </article>
    );
}

function StyleIndex({ history, styles }) {
    return <ol className="style-index">{styles.map((style, i) => <li key={style.id} style={{ '--style-color': styleColor(style.name) }}>
        <Link to={`/${history ? 'history' : 'library'}/${style.id}`} className="style-index-link">
            <span className="style-index-num" aria-hidden="true">{pad(i + 1)}</span>
            <strong className="display">{style.name}</strong>
            <span className="meta">{history ? 'Read history & culture' : `${style.moves.length} moves`}</span>
        </Link>
    </li>)}</ol>;
}

function StyleDirectory({ history, styles }) {
    return <section className="guide-intro" aria-labelledby="directory-title">
        <p className="kicker">{history ? 'Know the roots' : 'Choose a style'}</p>
        <h1 id="directory-title" className="display page-title">{history ? 'History & culture' : 'Move library'}</h1>
        <p className="standfirst">{history ? 'Read the stories, communities and music behind each dance.' : 'Pick a style, then learn its moves step by step.'}</p>
        <StyleIndex history={history} styles={styles} />
    </section>;
}

export default function LibraryPage({ history = false }) {
    const { styleId, moveId } = useParams();
    const navigate = useNavigate();
    const { styles: libraryStyles, ready } = useLibraryStyles();
    const style = libraryStyles.find(item => item.id === styleId);
    const move = style?.moves.find(item => item.id === moveId);
    // A move an admin added only exists once the edits have loaded.
    const waiting = !ready && style && moveId && !move;

    return <div className="site-shell" style={style ? { '--style-color': styleColor(style.name) } : undefined}><SiteHeader />
        <main className={`site-main guide ${move ? 'has-move' : ''}`} id="main-content" tabIndex={-1}>
            {(!styleId && !moveId) ? <StyleDirectory history={history} styles={libraryStyles} /> : waiting ? <p className="meta guide-loading" role="status">Loading the move…</p> : !style || (moveId && !move) ? <section className="guide-intro"><h1 className="display page-title">That lesson isn’t here</h1><p className="standfirst">Choose a style to find its movements and history.</p><Link to="/library" className="btn btn-primary">Browse styles</Link></section> : <>
                <div className="guide-bar" aria-label="Style and section navigation" role="group">
                    <nav className="style-tabs" aria-label="Dance style">{libraryStyles.map(item => <Link to={`/${history ? 'history' : 'library'}/${item.id}`} key={item.id} className={`style-tab ${item.id === styleId ? 'active' : ''}`} style={{ '--tab-color': styleColor(item.name) }} aria-current={item.id === styleId ? 'page' : undefined}>{item.name}</Link>)}</nav>
                    <nav className="section-tabs" aria-label={`${style.name} sections`}>
                        <Link className={`section-tab ${!history ? 'active' : ''}`} aria-current={!history ? 'page' : undefined} to={`/library/${style.id}`}><Library size={17} aria-hidden="true" /> Movements</Link>
                        <Link className={`section-tab ${history ? 'active' : ''}`} aria-current={history ? 'page' : undefined} to={`/history/${style.id}`}><BookOpen size={17} aria-hidden="true" /> History &amp; culture</Link>
                        <Link className="section-tab section-tab-practice" to={`/practice?style=${encodeURIComponent(style.name)}`}><Sparkles size={17} aria-hidden="true" /> {style.name} practice prompts</Link>
                    </nav>
                </div>
                {history ? <article className="history-article" aria-labelledby="history-title">
                    <header className="history-head">
                        <p className="kicker"><span className="style-dot" aria-hidden="true" />{style.name} · History &amp; culture</p>
                        <h1 id="history-title" className="display page-title">{style.name}: beyond the steps</h1>
                    </header>
                    <div className="history-layout">
                        <nav className="history-contents" aria-label={`${style.name} history contents`}>
                            <p className="kicker">In this history</p>
                            <ol>{markdownOutline(histories[style.id]).map(item => <li key={item.id}><a href={`#${item.id}`}>{item.title}</a></li>)}</ol>
                            <Link to={`/library/${style.id}`} className="text-link">{style.name} movements <ArrowRight size={16} aria-hidden="true" /></Link>
                        </nav>
                        <div className="history-body">
                            <SourceMarkdown text={histories[style.id]} />
                            <Link to={`/library/${style.id}`} className="btn btn-primary">Explore {style.name} movements <ArrowRight size={18} aria-hidden="true" /></Link>
                        </div>
                    </div>
                </article> : <div className="guide-layout">
                    <aside className="move-index" aria-label={`${style.name} movement browser`}>
                        <h2 className="display move-index-title">{style.name}</h2>
                        <nav className="move-list" aria-label="Moves">{style.moves.map((item, i) => <Link key={item.id} className={`move-list-item ${item.id === moveId ? 'selected' : ''}`} to={`/library/${style.id}/${item.id}`} aria-current={item.id === moveId ? 'page' : undefined}><span className="move-list-num" aria-hidden="true">{pad(i + 1)}</span><strong>{item.name}</strong></Link>)}</nav>
                    </aside>
                    {move && <div className="mobile-move-switcher">
                        <Link to={`/library/${style.id}`} className="switcher-back" aria-label={`All ${style.name} moves`}><ChevronLeft size={20} aria-hidden="true" /> {style.name}</Link>
                        <label><span className="visually-hidden">Browse {style.name} moves</span><select aria-label={`Switch ${style.name} move`} value={move.id} onChange={event => navigate(`/library/${style.id}/${event.target.value}`)}>{style.moves.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
                    </div>}
                    {move ? <MoveDetail key={`${style.id}/${move.id}`} style={style} move={move} /> : <section className="style-overview" aria-labelledby="overview-title">
                        <h1 id="overview-title" className="display page-title">{style.name} moves</h1>
                        <ol className="entry-list">{style.moves.map((item, i) => <li key={item.id}><Link to={`/library/${style.id}/${item.id}`} className="library-entry">
                            <span className="entry-num display" aria-hidden="true">{pad(i + 1)}</span>
                            <span className="entry-name display">{item.name}</span>
                            <ArrowRight className="entry-arrow" size={22} aria-hidden="true" />
                        </Link></li>)}</ol>
                    </section>}
                </div>}
            </>}
        </main>
        <SiteFooter />
    </div>;
}
