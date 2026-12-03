import { Fragment } from 'react';
import { headingId, stripFrontmatter } from '../content/markdown-outline';

// A deliberately small, text-only Markdown renderer for the authored histories.
// React escapes all text; raw HTML is never interpreted. Links are allowlisted.
function safeContentUrl(url) {
    if (/^\/(?!\/)/.test(url)) return url;
    try {
        const parsed = new URL(url);
        return ['https:', 'http:'].includes(parsed.protocol) ? url : null;
    } catch { return null; }
}

function inline(text) {
    const parts = text.split(/(\[[^\]]+\]\([^\s)]+\)|\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g);
    return parts.map((part, i) => {
        const link = part.match(/^\[([^\]]+)\]\(([^\s)]+)\)$/);
        if (link) {
            const href = safeContentUrl(link[2]);
            return href ? <a key={i} href={href} target={href.startsWith('/') ? undefined : '_blank'} rel="noopener noreferrer">{link[1]}</a> : link[1];
        }
        if (part.startsWith('**') && part.endsWith('**')) return <strong key={i}>{part.slice(2, -2)}</strong>;
        if (part.startsWith('*') && part.endsWith('*')) return <em key={i}>{part.slice(1, -1)}</em>;
        if (part.startsWith('`') && part.endsWith('`')) return <code key={i}>{part.slice(1, -1)}</code>;
        return <Fragment key={i}>{part}</Fragment>;
    });
}

export default function SourceMarkdown({ text }) {
    const clean = stripFrontmatter(text);
    const lines = clean.split(/\r?\n/);
    const blocks = [];
    for (let i = 0; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line || /^---+$/.test(line)) continue;
        if (line.startsWith('```')) {
            const code = [];
            while (++i < lines.length && !lines[i].startsWith('```')) code.push(lines[i]);
            // The original histories include a JSON vocabulary list. Present
            // that vocabulary as readable text rather than an agent schema.
            try {
                const vocabulary = JSON.parse(code.join('\n'));
                if (Array.isArray(vocabulary) && vocabulary.every(item => typeof item === 'string')) {
                    blocks.push(<p key={i} className="history-vocabulary">{vocabulary.join(' · ')}</p>);
                    continue;
                }
            } catch { /* Non-JSON code remains escaped text. */ }
            blocks.push(<pre key={i}><code>{code.join('\n')}</code></pre>);
        } else if (/^#{1,6} /.test(line)) {
            const heading = line.replace(/^#{1,6}\s+/, '');
            const Heading = line.startsWith('###') ? 'h3' : 'h2';
            // The page already names the selected style.
            if (!/^# /.test(line)) blocks.push(<Heading key={i} id={Heading === 'h2' ? headingId(heading) : undefined}>{inline(heading)}</Heading>);
        } else if (/^[-*] /.test(line) || /^\d+\. /.test(line)) {
            const ordered = /^\d+\. /.test(line);
            const items = [];
            const pattern = ordered ? /^\d+\. / : /^[-*] /;
            while (i < lines.length && pattern.test(lines[i].trim())) {
                items.push(<li key={i}>{inline(lines[i].trim().replace(pattern, ''))}</li>);
                i++;
            }
            i--;
            const List = ordered ? 'ol' : 'ul';
            blocks.push(<List key={i}>{items}</List>);
        } else {
            const paragraph = [line.replace(/^>\s?/, '')];
            while (i + 1 < lines.length && lines[i + 1].trim() && !/^(#{1,6} |[-*] |\d+\. |```|---)/.test(lines[i + 1].trim())) paragraph.push(lines[++i].trim());
            blocks.push(<p key={i}>{inline(paragraph.join(' '))}</p>);
        }
    }
    return <div className="history-prose">{blocks}</div>;
}
