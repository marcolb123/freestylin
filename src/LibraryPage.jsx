import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, BookOpen, ChevronLeft, ExternalLink, Library, Search, Sparkles, Video, VideoOff } from 'lucide-react';
import SiteHeader from './components/SiteHeader';
import SiteFooter from './components/SiteFooter';
import SourceMarkdown from './components/SourceMarkdown';
import { markdownOutline } from './content/markdown-outline';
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
const pad = n => String(n).padStart(2, '0');

function ExternalSource({ href, children, ...props }) {
    return <a href={href} target="_blank" rel="noopener noreferrer" {...props}>{children}<ExternalLink size={13} aria-hidden="true" /><span className="visually-hidden"> (opens in a new tab)</span></a>;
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
        <section className="lesson-section video-lesson" aria-labelledby="video-heading">
            <h2 id="video-heading" className="section-heading">{verified ? 'Watch the demonstration' : 'Video pending'}</h2>
            {verified && video.url ? <figure className="video-frame">
                <YouTubeEmbed key={video.url} url={video.url} title={video.title || name} />
                <figcaption><span className="tag tag-solid"><Video size={14} aria-hidden="true" /> Demonstration verified</span> {video.credit && <>Teacher / publisher: {video.credit}</>}</figcaption>
            </figure> : <div className="video-slot" role="note">
                <VideoOff size={28} aria-hidden="true" />
                <p className="video-slot-title display">No verified demo yet</p>
                <p>Use the sourced written lesson to get started. An exact demonstration still needs a visual check.</p>
            </div>}
            {verified && <p>{video.note}</p>}
            {video.url && <p><ExternalSource href={video.url} className="text-link">{verified ? video.title : 'Open candidate tutorial (not verified)'}</ExternalSource></p>}
            {!verified && video.credit && <p className="meta">Teacher / publisher: {video.credit}</p>}
            {!verified && <details className="disclosure"><summary>About this video status</summary><p>{video.note}</p><p>A matching link or title is not a visual check.</p></details>}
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
    const verified = move.video.status === 'verified';
    return (
        <article className="lesson" aria-labelledby="move-title">
            <Link to={`/library/${style.id}${search}`} className="text-link back-to-moves"><ChevronLeft size={18} aria-hidden="true" /> All {style.name} movements</Link>
            <header className="lesson-head">
                <p className="kicker"><span className="style-dot" aria-hidden="true" />{style.name} · {move.category}</p>
                <h1 id="move-title" className="display lesson-title" tabIndex={-1} ref={heading}>{move.name}</h1>
                <p className="lesson-lede">{move.description} <SourceRefs ids={move.sourceIds} move={move} styleId={style.id} /></p>
                <ul className="verification-badges" aria-label="Lesson status">
                    <li className="tag">{typeLabels[move.type]}</li>
                    <li className={`tag ${verified ? 'tag-solid' : 'tag-pending'}`}>{verified ? 'Demonstration verified' : 'Video pending'}</li>
                    <li className="tag">{move.verification.status === 'source-reviewed' ? 'Written sources reviewed' : 'Limited written verification'}</li>
                </ul>
                {move.aliases.length > 0 && <p className="meta">Also documented as: {move.aliases.join(', ')}</p>}
            </header>
            {index < 0 && <p className="notice filter-context">This lesson is outside your current filters. <Link to={`/library/${style.id}/${move.id}`} className="text-link">Clear filters for this lesson</Link></p>}
            <nav className="lesson-jump-nav" aria-label="Lesson sections">
                <a href="#mechanics-heading"><span className="jump-num">{move.mechanics.length}</span> Mechanics</a>
                <a href="#practice-heading"><span className="jump-num">{move.cues.length}</span> Practice cues</a>
                <a href="#video-heading">{verified ? <Video size={16} aria-hidden="true" /> : <VideoOff size={16} aria-hidden="true" />} Video</a>
                <a href="#sources-heading"><span className="jump-num">{move.sources.length}</span> Sources</a>
            </nav>
            <section className="lesson-section" aria-labelledby="mechanics-heading">
                <h2 id="mechanics-heading" className="section-heading">How the movement works</h2>
                <ol className="mechanics-list">
                    {move.mechanics.map((step, i) => <li key={i}><span className="step-num display" aria-hidden="true">{pad(i + 1)}</span><div><strong>{step.label}</strong><p>{step.text} <SourceRefs ids={step.sourceIds || move.sourceIds} move={move} styleId={style.id} /></p></div></li>)}
                </ol>
            </section>
            {move.context && <aside className="field-note" aria-label="Field note"><p className="kicker">Field note</p><p>{move.context}</p></aside>}
            <div className="lesson-practice-grid">
                <section className="lesson-section cue-card" aria-labelledby="practice-heading"><h2 id="practice-heading" className="section-heading">Keep in mind</h2><ul>{move.cues.map(cue => <li key={cue}>{cue}</li>)}</ul></section>
                <section className="lesson-section cue-card cue-card-warn" aria-labelledby="mistakes-heading"><h2 id="mistakes-heading" className="section-heading">Common mistakes</h2><ul>{move.mistakes.map(mistake => <li key={mistake}>{mistake}</li>)}</ul></section>
            </div>
            <section className="lesson-section" aria-labelledby="music-heading"><h2 id="music-heading" className="section-heading">Music &amp; groove</h2><p className="lesson-prose">{move.music}</p></section>
            <VideoLesson video={move.video} name={move.name} />
            {move.classLink && <p className="class-link"><ExternalSource href={move.classLink.url} className="text-link">{move.classLink.title}</ExternalSource>{move.classLink.credit && <span className="meta"> — {move.classLink.credit}</span>}</p>}
            <section className="lesson-section source-section" aria-labelledby="sources-heading">
                <h2 id="sources-heading" className="section-heading">Sources &amp; teaching credits</h2>
                <ol className="lesson-sources">{move.sources.map(source => <li id={`source-${style.id}-${move.id}-${source.id}`} key={source.id}>
                    <ExternalSource href={source.url}>{source.title}</ExternalSource>
                    {source.credit && <p className="meta">{source.credit}</p>}
                    {source.note && <details className="disclosure source-note"><summary>How this source was used</summary><p>{source.note}</p></details>}
                </li>)}</ol>
                <details className="disclosure verification-details"><summary>What was actually checked · {move.verification.checkedAt}</summary><p>{move.verification.note}</p><p>{move.video.note}</p></details>
            </section>
            <details className="practice-tools" onToggle={event => setToolsOpen(event.currentTarget.open)}>
                <summary><Sparkles size={18} aria-hidden="true" /> Practise with count &amp; music</summary>
                {toolsOpen && <div className="practice-tools-body"><PracticePanel /><MusicPanel style={style.name} /></div>}
            </details>
            <nav className="move-pagination" aria-label="Adjacent movements">
                {previous ? <Link className="page-link page-prev" to={`/library/${style.id}/${previous.id}${search}`}><span className="meta"><ArrowLeft size={16} aria-hidden="true" /> Previous</span><strong>{previous.name}</strong></Link> : <span />}
                {next && <Link className="page-link page-next" to={`/library/${style.id}/${next.id}${search}`}><span className="meta">Next <ArrowRight size={16} aria-hidden="true" /></span><strong>{next.name}</strong></Link>}
            </nav>
            {index >= 0 && <p className="lesson-position meta">Lesson {index + 1} of {sequence.length}{sequence.length !== style.moves.length ? ' in your results' : ` in ${style.name}`}</p>}
        </article>
    );
}

function StyleIndex({ history }) {
    return <ol className="style-index">{libraryStyles.map((style, i) => <li key={style.id} style={{ '--style-color': styleColor(style.name) }}>
        <Link to={`/${history ? 'history' : 'library'}/${style.id}`} className="style-index-link">
            <span className="style-index-num" aria-hidden="true">{pad(i + 1)}</span>
            <strong className="display">{style.name}</strong>
            <span className="style-index-tagline">{style.tagline}</span>
            <span className="meta">{history ? 'Read history & culture' : `${style.moves.length} movement lessons`}</span>
        </Link>
    </li>)}</ol>;
}

function StyleDirectory({ history }) {
    return <section className="guide-intro" aria-labelledby="directory-title">
        <p className="kicker">{history ? 'Know the roots' : 'Choose a style'}</p>
        <h1 id="directory-title" className="display page-title">{history ? 'History & culture' : 'Move library'}</h1>
        <p className="standfirst">{history ? 'Read the stories, communities and musical contexts behind each dance, with inline citations and source-review notes.' : 'Find a movement you can recognize, learn its mechanics, and explore its teaching sources.'}</p>
        <StyleIndex history={history} />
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
    const availableTypes = [...new Set(style?.moves.map(item => item.type) || [])];
    const setFilter = (key, value) => {
        const updated = new URLSearchParams(params);
        if (value && value !== 'all') updated.set(key, value); else updated.delete(key);
        setParams(updated, { replace: true });
    };
    const clearFilters = () => setParams({}, { replace: true });

    return <div className="site-shell" style={style ? { '--style-color': styleColor(style.name) } : undefined}><SiteHeader />
        <main className={`site-main guide ${move ? 'has-move' : ''}`} id="main-content" tabIndex={-1}>
            {(!styleId && !moveId) ? <StyleDirectory history={history} /> : !style || (moveId && !move) ? <section className="guide-intro"><h1 className="display page-title">That lesson isn’t here</h1><p className="standfirst">Choose a style to find its movements and history.</p><Link to="/library" className="btn btn-primary">Browse styles</Link></section> : <>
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
                        <p className="standfirst">{style.tagline}</p>
                    </header>
                    <div className="history-layout">
                        <nav className="history-contents" aria-label={`${style.name} history contents`}>
                            <p className="kicker">In this history</p>
                            <ol>{markdownOutline(histories[style.id]).map(item => <li key={item.id}><a href={`#${item.id}`}>{item.title}</a></li>)}</ol>
                            <Link to={`/library/${style.id}`} className="text-link">{style.name} movements <ArrowRight size={16} aria-hidden="true" /></Link>
                        </nav>
                        <div className="history-body">
                            <SourceMarkdown text={histories[style.id]} />
                            <details className="disclosure verification-details"><summary>History source review · {style.historyReview.checkedAt}</summary><p>{style.historyReview.note}</p><ul>{style.historyReview.sources.map(source => <li key={source.url}><ExternalSource href={source.url}>{source.title}</ExternalSource></li>)}</ul></details>
                            <Link to={`/library/${style.id}`} className="btn btn-primary">Explore {style.name} movements <ArrowRight size={18} aria-hidden="true" /></Link>
                        </div>
                    </div>
                </article> : <div className="guide-layout">
                    <aside className="move-index" aria-label={`${style.name} movement browser`}>
                        <h2 className="display move-index-title">{style.name}</h2>
                        <p className="move-index-tagline">{style.tagline}</p>
                        <div className="move-index-filters">
                            <label className="field library-search"><span><Search size={16} aria-hidden="true" /> Find a movement</span><input type="search" value={query} placeholder="Name, technique or teacher" onChange={event => setFilter('q', event.target.value)} /></label>
                            <label className="field library-type-filter">Entry type<select value={Object.hasOwn(typeLabels, type) ? type : 'all'} onChange={event => setFilter('type', event.target.value)}><option value="all">All entry types</option>{Object.entries(typeLabels).filter(([value]) => availableTypes.includes(value) || value === type).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
                        </div>
                        <div className="results-row"><p className="results-count" role="status">{matches.length} of {style.moves.length} movements</p>
                            {(query || type !== 'all') && <button type="button" className="library-reset text-link" onClick={clearFilters}>Clear filters</button>}</div>
                        <nav className="move-list" aria-label="Movements">{matches.map(item => <Link key={item.id} className={`move-list-item ${item.id === moveId ? 'selected' : ''}`} to={`/library/${style.id}/${item.id}${search}`} aria-current={item.id === moveId ? 'page' : undefined}><span className="move-list-num" aria-hidden="true">{pad(style.moves.indexOf(item) + 1)}</span><strong>{item.name}</strong><span>{typeLabels[item.type]}</span></Link>)}</nav>
                        {matches.length === 0 && <p className="meta">No movements match. Try another name or clear the filters.</p>}
                    </aside>
                    {move && <div className="mobile-move-switcher">
                        <Link to={`/library/${style.id}${search}`} className="switcher-back" aria-label={`All ${style.name} movements`}><ChevronLeft size={20} aria-hidden="true" /> {style.name}</Link>
                        <label><span className="visually-hidden">Browse {style.name} movements</span><select aria-label={`Switch ${style.name} movement`} value={matches.some(item => item.id === move.id) ? move.id : ''} onChange={event => navigate(event.target.value ? `/library/${style.id}/${event.target.value}${search}` : `/library/${style.id}${search}`)}><option value="">All matching movements</option>{matches.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
                    </div>}
                    {move ? <MoveDetail key={`${style.id}/${move.id}`} style={style} move={move} search={search} sequence={matches} /> : <section className="style-overview" aria-labelledby="overview-title">
                        <p className="kicker"><span className="style-dot" aria-hidden="true" />Learn the movement</p>
                        <h1 id="overview-title" className="display page-title">Explore {style.name}</h1>
                        <p className="standfirst">{style.description}</p>
                        <ol className="entry-list">{matches.map(item => <li key={item.id}><Link to={`/library/${style.id}/${item.id}${search}`} className="library-entry">
                            <span className="entry-num display" aria-hidden="true">{pad(style.moves.indexOf(item) + 1)}</span>
                            <span className="entry-body">
                                <span className="entry-type kicker">{typeLabels[item.type]}</span>
                                <h3>{item.name}</h3>
                                <span className="entry-desc">{item.description}</span>
                                <span className="entry-video-status">{item.video.status === 'verified' ? <><Video size={15} aria-hidden="true" /> Demonstration verified</> : <><VideoOff size={15} aria-hidden="true" /> Video pending</>}</span>
                            </span>
                            <ArrowRight className="entry-arrow" size={22} aria-hidden="true" />
                        </Link></li>)}</ol>
                        {!matches.length && <div className="library-empty"><Search size={26} aria-hidden="true" /><h3>No matching movements.</h3><p>Try a movement name, an alternate spelling or a teacher. You can also start again with all {style.name} lessons.</p><button type="button" className="btn btn-secondary" onClick={clearFilters}>Clear filters</button></div>}
                        <p className="meta library-editorial-note">Named moves, foundational techniques and style-wide concepts are labelled separately. These are credited teaching versions, not a universal syllabus.</p>
                    </section>}
                </div>}
            </>}
        </main>
        <SiteFooter />
    </div>;
}
