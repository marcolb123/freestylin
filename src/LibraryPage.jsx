import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { BookOpen, ChevronLeft, ChevronRight, ExternalLink, Library, Search, Sparkles, Video } from 'lucide-react';
import SiteHeader from './components/SiteHeader';
import SourceMarkdown from './components/SourceMarkdown';
import YouTubeEmbed from './components/YouTubeEmbed';
import MusicPanel from './components/MusicPanel';
import PracticePanel from './practice/PracticePanel';
import { filterMoves, getLibraryStyle, libraryStyles, typeLabels } from './content/library';
import { styleColor } from '../styles';
import waackingHistory from '../Waacking.md?raw';
import hiphopHistory from '../HipHop.md?raw';
import houseHistory from '../House.md?raw';
import krumpHistory from '../Krump.md?raw';

const histories = { waacking: waackingHistory, 'hip-hop': hiphopHistory, house: houseHistory, krump: krumpHistory };

function ExternalSource({ href, children, ...props }) {
    return <a href={href} target="_blank" rel="noopener noreferrer" {...props}>{children}<ExternalLink size={13} aria-hidden="true" /></a>;
}

function SourceRefs({ ids, move, styleId }) {
    return <span className="source-refs">{ids.map(id => {
        const index = move.sources.findIndex(source => source.id === id);
        if (index < 0) return null;
        return <a key={id} href={`#source-${styleId}-${move.id}-${id}`} aria-label={`Source ${index + 1}: ${move.sources[index].title}`}>[{index + 1}]</a>;
    })}</span>;
}

function VideoLesson({ video, name }) {
    const verified = video.status === 'verified';
    return (
        <section className="lesson-section video-lesson" aria-label={`${name} demonstration`}>
            <h3 id="video-heading"><Video size={20} aria-hidden="true" /> {verified ? 'Watch the demonstration' : 'Video pending'}</h3>
            {verified && video.url && <YouTubeEmbed key={video.url} url={video.url} title={video.title || name} />}
            <p>{verified ? video.note : 'Use the sourced written lesson to get started. An exact demonstration still needs a visual check.'}</p>
            {video.url && <ExternalSource href={video.url} className="library-text-link">{verified ? video.title : 'Open candidate tutorial (not verified)'}</ExternalSource>}
            {video.credit && <p className="lesson-credit">Teacher / publisher: {video.credit}</p>}
            {!verified && <details className="video-review-note"><summary>About this video status</summary><p>{video.note}</p><p>A matching link or title is not a visual check.</p></details>}
        </section>
    );
}

function MoveDetail({ style, move, search, sequence }) {
    const heading = useRef(null);
    const [toolsOpen, setToolsOpen] = useState(false);
    const index = sequence.findIndex(item => item.id === move.id);
    useEffect(() => {
        heading.current?.focus({ preventScroll: true });
    }, [move.id]);
    const previous = index >= 0 ? sequence[index - 1] : null;
    const next = index >= 0 ? sequence[index + 1] : null;
    return (
        <article className="prompt-card move-detail" aria-labelledby="move-title">
            <Link to={`/library/${style.id}${search}`} className="library-text-link back-to-moves"><ChevronLeft size={17} /> All {style.name} movements</Link>
            <header className="move-heading">
                <p className="library-eyebrow">{style.name} · {move.category}</p>
                <h1 id="move-title" tabIndex={-1} ref={heading}>{move.name}</h1>
                <div className="verification-badges">
                    <span className="lesson-badge">{typeLabels[move.type]}</span>
                    <span className="lesson-badge">{move.verification.status === 'source-reviewed' ? 'Written sources reviewed' : 'Limited written verification'}</span>
                    <span className="lesson-badge">{move.video.status === 'verified' ? 'Demonstration verified' : 'Video pending'}</span>
                </div>
                {move.aliases.length > 0 && <p className="lesson-credit">Also documented as: {move.aliases.join(', ')}</p>}
                <p className="move-description">{move.description} <SourceRefs ids={move.sourceIds} move={move} styleId={style.id} /></p>
                {move.context && <p className="lesson-context">{move.context}</p>}
            </header>
            {index < 0 && <p className="filter-context">This lesson is outside your current filters. <Link to={`/library/${style.id}/${move.id}`} className="library-text-link">Clear filters for this lesson</Link></p>}
            <nav className="lesson-jump-nav" aria-label="Lesson sections">
                <a href="#mechanics-heading">Mechanics</a><a href="#practice-heading">Practice cues</a><a href="#video-heading">Video</a><a href="#sources-heading">Sources</a>
            </nav>
            <section className="lesson-section" aria-labelledby="mechanics-heading">
                <h3 id="mechanics-heading">How the movement works</h3>
                <ol className="mechanics-list">
                    {move.mechanics.map((step, i) => <li key={i}><strong>{step.label}</strong><p>{step.text} <SourceRefs ids={step.sourceIds || move.sourceIds} move={move} styleId={style.id} /></p></li>)}
                </ol>
            </section>
            <div className="lesson-practice-grid">
                <section className="lesson-section"><h3 id="practice-heading">Keep in mind</h3><ul>{move.cues.map(cue => <li key={cue}>{cue}</li>)}</ul></section>
                <section className="lesson-section"><h3>Common mistakes</h3><ul>{move.mistakes.map(mistake => <li key={mistake}>{mistake}</li>)}</ul></section>
            </div>
            <section className="lesson-section"><h3>Music & groove</h3><p>{move.music}</p></section>
            <VideoLesson video={move.video} name={move.name} />
            {move.classLink && <p><ExternalSource href={move.classLink.url} className="library-text-link">{move.classLink.title}</ExternalSource>{move.classLink.credit && <span className="lesson-credit"> — {move.classLink.credit}</span>}</p>}
            <section className="lesson-section source-section" aria-labelledby="sources-heading">
                <h3 id="sources-heading">Sources & teaching credits</h3>
                <ol className="lesson-sources">{move.sources.map(source => <li id={`source-${style.id}-${move.id}-${source.id}`} key={source.id}>
                    <ExternalSource href={source.url}>{source.title}</ExternalSource>
                    {source.credit && <p className="lesson-credit">{source.credit}</p>}
                    {source.note && <details className="source-note"><summary>How this source was used</summary><p>{source.note}</p></details>}
                </li>)}</ol>
                <details className="verification-details"><summary>What was actually checked · {move.verification.checkedAt}</summary><p>{move.verification.note}</p><p>{move.video.note}</p></details>
            </section>
            <nav className="move-pagination" aria-label="Adjacent movements">
                {previous ? <Link className="btn btn-toggle" to={`/library/${style.id}/${previous.id}${search}`}><ChevronLeft size={16} /> {previous.name}</Link> : <span />}
                {next && <Link className="btn btn-toggle" to={`/library/${style.id}/${next.id}${search}`}>{next.name} <ChevronRight size={16} /></Link>}
            </nav>
            {index >= 0 && <p className="lesson-position">Lesson {index + 1} of {sequence.length}{sequence.length !== style.moves.length ? ' in your results' : ` in ${style.name}`}</p>}
            <details className="practice-tools" onToggle={event => setToolsOpen(event.currentTarget.open)}><summary>Practise with count & music</summary>{toolsOpen && <><PracticePanel /><MusicPanel style={style.name} /></>}</details>
        </article>
    );
}

function StyleDirectory({ history }) {
    return <section className="prompt-card library-directory">
        <p className="library-eyebrow">{history ? 'Know the roots' : 'Choose a style'}</p>
        <h1>{history ? 'History & culture' : 'Move library'}</h1>
        <p>{history ? 'Read the stories, communities and musical contexts behind each dance, with inline citations and source-review notes.' : 'Find a movement you can recognize, learn its mechanics, and explore its teaching sources.'}</p>
        <div className="directory-styles">{libraryStyles.map(style => <Link key={style.id} to={`/${history ? 'history' : 'library'}/${style.id}`} className="btn btn-toggle directory-style">
            <strong>{style.name}</strong><span>{style.tagline}</span><span>{history ? 'Read history & culture' : `${style.moves.length} movement lessons`}</span>
        </Link>)}</div>
    </section>;
}

export default function LibraryPage({ history = false }) {
    const { styleId, moveId } = useParams();
    const [params, setParams] = useSearchParams();
    const navigate = useNavigate();
    const style = getLibraryStyle(styleId);
    const move = style?.moves.find(item => item.id === moveId);
    const query = params.get('q') || '';
    const requestedType = params.get('type');
    const type = Object.hasOwn(typeLabels, requestedType) ? requestedType : 'all';
    const matches = style ? filterMoves(style, { query, type }) : [];
    const search = params.size ? `?${params.toString()}` : '';
    const BrowserHeading = move ? 'h2' : 'h1';
    const availableTypes = [...new Set(style?.moves.map(item => item.type) || [])];
    const setFilter = (key, value) => {
        const updated = new URLSearchParams(params);
        if (value && value !== 'all') updated.set(key, value); else updated.delete(key);
        setParams(updated, { replace: true });
    };
    const clearFilters = () => setParams({}, { replace: true });

    return <div className="app-container learning-shell"><SiteHeader />
        <main className="app-content learning-content" id="main-content" tabIndex={-1}>
            {(!styleId && !moveId) ? <StyleDirectory history={history} /> : !style || (moveId && !move) ? <section className="prompt-card"><h1>That lesson isn’t here</h1><p>Choose a style to find its movements and history.</p><Link to="/library" className="btn btn-toggle">Browse styles</Link></section> : <>
                <section className="content-box library-toolbar" aria-label="Style and section navigation" style={{ '--style-color': styleColor(style.name) }}>
                    <nav className="genre-chips library-style-nav" aria-label="Dance style">{libraryStyles.map(item => <Link to={`/${history ? 'history' : 'library'}/${item.id}`} key={item.id} className={`genre-chip ${item.id === styleId ? 'active' : ''}`} aria-current={item.id === styleId ? 'page' : undefined}>{item.name}</Link>)}</nav>
                    <nav className="library-section-nav" aria-label={`${style.name} sections`}>
                        <Link className={`btn btn-toggle ${!history ? 'active' : ''}`} aria-current={!history ? 'page' : undefined} to={`/library/${style.id}`}><Library size={17} /> Movements</Link>
                        <Link className={`btn btn-toggle ${history ? 'active' : ''}`} aria-current={history ? 'page' : undefined} to={`/history/${style.id}`}><BookOpen size={17} /> History & culture</Link>
                        <Link className="library-text-link" to={`/practice?style=${encodeURIComponent(style.name)}`}><Sparkles size={16} /> {style.name} practice prompts</Link>
                    </nav>
                </section>
                {history ? <article className="prompt-card history-article">
                    <p className="library-eyebrow">{style.name} · History & culture</p>
                    <h1>{style.name}: beyond the steps</h1>
                    <SourceMarkdown text={histories[style.id]} />
                    <details className="verification-details"><summary>History source review · {style.historyReview.checkedAt}</summary><p>{style.historyReview.note}</p><ul>{style.historyReview.sources.map(source => <li key={source.url}><ExternalSource href={source.url}>{source.title}</ExternalSource></li>)}</ul></details>
                    <Link to={`/library/${style.id}`} className="btn btn-toggle">Explore {style.name} movements</Link>
                </article> : <div className={`library-layout ${move ? 'has-move' : ''}`}>
                    <aside className="content-box library-sidebar" aria-label={`${style.name} movement browser`}>
                        <BrowserHeading>{style.name}</BrowserHeading><p>{style.tagline}</p>
                        <label className="library-search"><span><Search size={16} aria-hidden="true" /> Find a movement</span><input type="search" value={query} placeholder="Name, technique or teacher" onChange={event => setFilter('q', event.target.value)} /></label>
                        <label className="library-type-filter">Entry type<select value={Object.hasOwn(typeLabels, type) ? type : 'all'} onChange={event => setFilter('type', event.target.value)}><option value="all">All entry types</option>{Object.entries(typeLabels).filter(([value]) => availableTypes.includes(value) || value === type).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
                        <p className="results-count" role="status">{matches.length} of {style.moves.length} movements</p>
                        {(query || type !== 'all') && <button type="button" className="library-reset" onClick={clearFilters}>Clear filters</button>}
                        <nav className="move-list" aria-label="Movements">{matches.map(item => <Link key={item.id} className={`move-list-item ${item.id === moveId ? 'selected' : ''}`} to={`/library/${style.id}/${item.id}${search}`} aria-current={item.id === moveId ? 'page' : undefined}><strong>{item.name}</strong><span>{typeLabels[item.type]}</span></Link>)}</nav>
                        {matches.length === 0 && <p>No movements match. Try another name or clear the filters.</p>}
                    </aside>
                    {move && <div className="mobile-move-switcher"><label>Browse {style.name} movements<select aria-label={`Switch ${style.name} movement`} value={matches.some(item => item.id === move.id) ? move.id : ''} onChange={event => navigate(event.target.value ? `/library/${style.id}/${event.target.value}${search}` : `/library/${style.id}${search}`)}><option value="">All matching movements</option>{matches.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label><Link to={`/library/${style.id}${search}`} className="library-text-link">Search & filter</Link></div>}
                    {move ? <MoveDetail key={`${style.id}/${move.id}`} style={style} move={move} search={search} sequence={matches} /> : <section className="prompt-card library-overview">
                        <p className="library-eyebrow">Learn the movement</p><h2>Explore {style.name}</h2><p>{style.description}</p>
                        <div className="library-entry-grid">{matches.map(item => <Link key={item.id} to={`/library/${style.id}/${item.id}${search}`} className="library-entry"><span className="lesson-badge">{typeLabels[item.type]}</span><h3>{item.name}</h3><p>{item.description}</p><span className="entry-video-status"><Video size={15} /> {item.video.status === 'verified' ? 'Demonstration verified' : 'Video pending'}</span></Link>)}</div>
                        {!matches.length && <div className="library-empty"><Search size={26} aria-hidden="true" /><h3>No matching movements.</h3><p>Try a movement name, an alternate spelling or a teacher. You can also start again with all {style.name} lessons.</p><button type="button" className="btn btn-toggle" onClick={clearFilters}>Clear filters</button></div>}
                        <p className="library-editorial-note">Named moves, foundational techniques and style-wide concepts are labelled separately. These are credited teaching versions, not a universal syllabus.</p>
                    </section>}
                </div>}
            </>}
        </main>
    </div>;
}
