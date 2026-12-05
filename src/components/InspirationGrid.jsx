import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Play, Clapperboard, Minimize2 } from 'lucide-react';
import { apiFetch } from '../api';
import { useAuth } from '../auth-context';
import { STYLE_META } from '../../styles.js';
import { thumbnailUrl } from '../youtube';

/**
 * "Get inspired": battle and showcase clips, filtered by style. A tapped
 * thumbnail expands to the full width of the grid and plays in place, so
 * nothing leaves the page.
 */
export default function InspirationGrid({ style }) {
    const { user } = useAuth();
    const [filter, setFilter] = useState(style || null);
    const [videos, setVideos] = useState([]);
    const [status, setStatus] = useState('loading');
    const [playing, setPlaying] = useState(null);

    // Follow the practice style picker when it changes.
    useEffect(() => { setFilter(style || null); }, [style]);

    useEffect(() => {
        const controller = new AbortController();
        setStatus('loading');
        setPlaying(null);
        apiFetch(`/api/videos${filter ? `?style=${encodeURIComponent(filter)}` : ''}`, { signal: controller.signal, authenticated: false })
            .then(data => { if (!controller.signal.aborted) { setVideos(data); setStatus('ready'); } })
            .catch(() => { if (!controller.signal.aborted) setStatus('error'); });
        return () => controller.abort();
    }, [filter]);

    // Bring the expanded player fully into view.
    useEffect(() => {
        if (!playing) return;
        const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
        document.getElementById(`inspiration-${playing}`)?.scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' });
    }, [playing]);

    return (
        <section className="inspiration" aria-labelledby="inspiration-title">
            <header className="inspiration-head">
                <h2 id="inspiration-title" className="rail-title"><Clapperboard size={18} aria-hidden="true" /> Get inspired</h2>
                <p className="practice-note">Battles and showcases to watch between rounds.</p>
            </header>
            <div className="genre-chips" role="group" aria-label="Filter videos by style">
                <button type="button" className={`genre-chip ${filter === null ? 'active' : ''}`} aria-pressed={filter === null} onClick={() => setFilter(null)} style={{ '--chip-color': 'var(--signal)' }}>All</button>
                {STYLE_META.map(item => (
                    <button type="button" key={item.name} className={`genre-chip ${filter === item.name ? 'active' : ''}`} aria-pressed={filter === item.name} onClick={() => setFilter(item.name)} style={{ '--chip-color': item.color }}>{item.name}</button>
                ))}
            </div>

            {status === 'loading' && <p className="practice-note" role="status">Loading videos…</p>}
            {status === 'error' && <p className="notice notice-error" role="alert">Videos didn’t load. Check your connection and try again.</p>}
            {status === 'ready' && videos.length === 0 && (
                <div className="inspiration-empty">
                    <p>No {filter ? `${filter} ` : ''}videos yet.</p>
                    {user?.isAdmin && <Link to="/admin#videos" className="text-link">Add videos in the admin dashboard</Link>}
                </div>
            )}
            {status === 'ready' && videos.length > 0 && (
                <ul className="inspiration-grid">
                    {videos.map(video => (
                        <li key={video._id} id={`inspiration-${video._id}`} className={`inspiration-item ${playing === video._id ? 'is-playing' : ''}`}>
                            {playing === video._id ? (
                                <div className="video-embed">
                                    <iframe
                                        src={`https://www.youtube.com/embed/${video.videoId}?autoplay=1&rel=0`}
                                        title={video.title}
                                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                        allowFullScreen
                                    />
                                </div>
                            ) : (
                                <button type="button" className="inspiration-thumb" onClick={() => setPlaying(video._id)} aria-label={`Play ${video.title}`}>
                                    <img src={thumbnailUrl(video.videoId)} alt="" loading="lazy" width="480" height="360" />
                                    <span className="inspiration-play" aria-hidden="true"><Play size={22} fill="currentColor" /></span>
                                </button>
                            )}
                            <div className="inspiration-caption">
                                <p className="inspiration-title">{video.title}</p>
                                {playing === video._id && (
                                    <button type="button" className="btn btn-secondary" onClick={() => setPlaying(null)}>
                                        <Minimize2 size={18} aria-hidden="true" /> Close video
                                    </button>
                                )}
                            </div>
                            <p className="inspiration-meta">
                                <span className="style-dot" aria-hidden="true" style={{ '--style-color': STYLE_META.find(s => s.name === video.style)?.color }} />
                                {video.style}{video.author ? ` · ${video.author}` : ''}
                            </p>
                        </li>
                    ))}
                </ul>
            )}
        </section>
    );
}
