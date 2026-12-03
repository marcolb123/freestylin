import { useState } from 'react';
import { extractYouTubeId } from '../youtube';

export default function YouTubeEmbed({ videoId, url, title }) {
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);

    const extractedVideoId = extractYouTubeId(url) || (/^[\w-]{11}$/.test(videoId ?? '') ? videoId : null);

    if (!extractedVideoId) {
        return <p className="notice notice-error">Invalid YouTube URL</p>;
    }

    return (
        // A 16:9 box that scales with the container.
        <div className="video-embed">
            {loading && <p className="video-embed-loading" role="status">Loading video...</p>}
            <iframe
                src={`https://www.youtube.com/embed/${extractedVideoId}`}
                title={title || 'YouTube video'}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                onLoad={() => setLoading(false)}
                onError={() => {
                    setLoading(false);
                    setError(true);
                }}
            />
            {error && <p className="notice notice-error video-embed-error">Failed to load video</p>}
        </div>
    );
}
