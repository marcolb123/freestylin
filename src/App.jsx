import { useState, useEffect, useMemo, useCallback } from "react";
import { Routes, Route, Link, useNavigate, useSearchParams } from "react-router-dom";
import "./App.css";
import { apiFetch, fetchPages } from "./api";
import { isWebUrl } from "./web-url.js";
import { AuthContext, useAuth } from "./auth-context";
import { STYLE_META, STYLES, styleColor, styleTempo } from "../styles.js";
import { iconMap, availableIcons } from "./icons";
import YouTubeEmbed from "./components/YouTubeEmbed";
import { ProtectedRoute, AdminRoute } from "./components/RouteGuards";
import MusicPanel from "./components/MusicPanel";
import JournalPage from "./JournalPage";
import PracticeProvider from "./practice/PracticeProvider";
import PracticePanel from "./practice/PracticePanel";
import RoundTimer from "./practice/RoundTimer";
import OwnPromptDialog from "./practice/OwnPromptDialog";
import InspirationGrid from "./components/InspirationGrid";
import VideoManager from "./components/VideoManager";
import { usePractice } from "./practice/practice-context";
import HomePage from "./HomePage";
import LibraryPage from "./LibraryPage";
import SiteHeader from "./components/SiteHeader";
import SiteFooter from "./components/SiteFooter";
import RouteScrollReset from "./components/RouteScrollReset";
import "./library.css";
// Icons used directly in this file. The ones a drill can reference by name
// live in src/icons.js.
import {
    Sparkles,
    Lightbulb,
    Youtube,
    Trash2,
    Dumbbell,
    RotateCw,
    Heart,
    BookOpen,
    PenLine,
    Save,
    Send,
    ChevronDown,
    List as ListIcon,
    Link as LinkIcon
} from "lucide-react";

// ═══════════════════════════════════════════════════════════
// 🔐 AUTH CONTEXT
// ═══════════════════════════════════════════════════════════
function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    const login = useCallback((token, userData) => {
        localStorage.setItem('token', token);
        setUser(userData);
    }, []);

    const logout = useCallback(() => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setUser(null);
    }, []);

    useEffect(() => {
        const controller = new AbortController();
        window.addEventListener('freestylin:session-expired', logout);
        async function restoreSession() {
            try {
                const token = localStorage.getItem('token');
                if (token) {
                    const restored = await apiFetch('/api/auth/me', { signal: controller.signal });
                    if (!controller.signal.aborted && localStorage.getItem('token') === token) setUser(restored);
                }
            } catch {
                // A rejected token is handled by the shared 401 listener.
            } finally {
                if (!controller.signal.aborted) setLoading(false);
            }
        }
        restoreSession();
        return () => {
            controller.abort();
            window.removeEventListener('freestylin:session-expired', logout);
        };
    }, [logout]);

    // Memoized so consumers don't re-render on every AuthProvider render just
    // because the context value was a freshly-allocated object.
    const value = useMemo(() => ({ user, login, logout, loading }), [user, loading, login, logout]);

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
}

// ═══════════════════════════════════════════════════════════
// 📚 DATA SECTION: Prompts now stored in MongoDB database
// ═══════════════════════════════════════════════════════════
// All prompts are now fetched from the database via API.
// To add new prompts to the database, run: npm run seed



// ═══════════════════════════════════════════════════════════
// 📱 MAIN APP WITH ROUTING
// ═══════════════════════════════════════════════════════════
export default function App() {
    return (
        <AuthProvider>
            <PracticeProvider>
            <RouteScrollReset />
            <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/library" element={<LibraryPage />} />
                <Route path="/library/:styleId" element={<LibraryPage />} />
                <Route path="/library/:styleId/:moveId" element={<LibraryPage />} />
                <Route path="/history" element={<LibraryPage history />} />
                <Route path="/history/:styleId" element={<LibraryPage history />} />
                <Route path="/practice" element={<MainPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/submit" element={<SubmitPromptPage />} />
                <Route path="/favorites" element={<ProtectedRoute><FavoritesPage /></ProtectedRoute>} />
                <Route path="/journal" element={<ProtectedRoute><JournalPage /></ProtectedRoute>} />
                <Route path="/admin" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
            </Routes>
            </PracticeProvider>
        </AuthProvider>
    );
}

function MainPage() {
    return (
        <div className="site-shell">
            <SiteHeader />
            <main className="site-main page practice-page" id="main-content" tabIndex={-1}>
                <header className="page-head page-head-compact">
                    <p className="kicker"><Sparkles size={16} aria-hidden="true" /> Spin · Count · Dance</p>
                    <h1 className="display page-title">Practice prompts</h1>
                </header>
                <PromptCard />
            </main>
            <SiteFooter />
        </div>
    );
}

function AuthShell({ title, children }) {
    return (
        <div className="site-shell">
            <SiteHeader />
            <main className="site-main page auth-page" id="main-content" tabIndex={-1}>
                <section className="panel auth-panel" aria-labelledby="auth-title">
                    <h1 id="auth-title" className="display page-title">{title}</h1>
                    {children}
                </section>
            </main>
            <SiteFooter />
        </div>
    );
}

// ═══════════════════════════════════════════════════════════
// 🔑 LOGIN PAGE
// ═══════════════════════════════════════════════════════════
function LoginPage() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const data = await apiFetch('/api/auth/login', { body: { email, password }, authenticated: false });
            login(data.token, data.user);
            navigate('/');
        } catch (error) {
            alert(error.message || 'Login failed');
        }
    };

    return (
        <AuthShell title="Log in">
            <form onSubmit={handleSubmit} className="auth-form">
                <label className="field">Email<input type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} required /></label>
                <label className="field">Password<input type="password" autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} required /></label>
                <button type="submit" className="btn btn-primary btn-block">Log in</button>
                <Link to="/register" className="text-link">Don't have an account? Register</Link>
            </form>
        </AuthShell>
    );
}

// ═══════════════════════════════════════════════════════════
// 📝 REGISTER PAGE
// ═══════════════════════════════════════════════════════════
function RegisterPage() {
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const data = await apiFetch('/api/auth/register', { body: { username, email, password }, authenticated: false });
            login(data.token, data.user);
            navigate('/');
        } catch (error) {
            alert(error.message || 'Registration failed');
        }
    };

    return (
        <AuthShell title="Register">
            <form onSubmit={handleSubmit} className="auth-form">
                <label className="field">Username<input type="text" autoComplete="username" value={username} onChange={e => setUsername(e.target.value)} required /></label>
                <label className="field">Email<input type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} required /></label>
                <label className="field">Password <span className="meta">At least 8 characters</span><input type="password" autoComplete="new-password" minLength={8} value={password} onChange={e => setPassword(e.target.value)} required /></label>
                <button type="submit" className="btn btn-primary btn-block">Register</button>
                <Link to="/login" className="text-link">Already have an account? Log in</Link>
            </form>
        </AuthShell>
    );
}

// ═══════════════════════════════════════════════════════════
// ➕ SUBMIT PROMPT PAGE
// ═══════════════════════════════════════════════════════════
function SubmitPromptPage() {
    const [formData, setFormData] = useState({
        label: '',
        description: '',
        style: STYLES[0],
        tips: [''],
        drills: [{ icon: 'Target', text: '' }] ,
        links: [{ title: '', url: '', type: 'youtube' }]
    });
    const [message, setMessage] = useState({ type: '', text: '' });
    const navigate = useNavigate();

    // Available icons for drills
    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage({ type: '', text: '' });

        // Validation
        if (!formData.label.trim() || !formData.description.trim()) {
            setMessage({ type: 'error', text: 'Label and description are required.' });
            return;
        }

        // Filter out empty tips
        const cleanedTips = formData.tips.filter(tip => tip.trim() !== '');
        
        // Filter out incomplete drills
        const cleanedDrills = formData.drills.filter(drill => drill.text.trim() !== '');
        
        // Filter out incomplete links
        const cleanedLinks = formData.links.filter(link => link.title.trim() !== '' && link.url.trim() !== '');

        const submissionData = {
            ...formData,
            tips: cleanedTips,
            drills: cleanedDrills,
            links: cleanedLinks
        };

        try {
            await apiFetch('/api/prompts', { body: submissionData });
            setMessage({ type: 'success', text: 'Prompt submitted for review! Redirecting...' });
            setTimeout(() => navigate('/'), 2000);
        } catch (error) {
            setMessage({ type: 'error', text: error.message || 'Submission failed' });
        }
    };

    // Tip handlers
    const addTip = () => setFormData({...formData, tips: [...formData.tips, '']});
    const removeTip = (index) => {
        const newTips = formData.tips.filter((_, i) => i !== index);
        setFormData({...formData, tips: newTips.length ? newTips : ['']});
    };
    const updateTip = (index, value) => {
        const newTips = [...formData.tips];
        newTips[index] = value;
        setFormData({...formData, tips: newTips});
    };

    // Drill handlers
    const addDrill = () => setFormData({...formData, drills: [...formData.drills, { icon: 'Target', text: '' }]});
    const removeDrill = (index) => {
        const newDrills = formData.drills.filter((_, i) => i !== index);
        setFormData({...formData, drills: newDrills.length ? newDrills : [{ icon: 'Target', text: '' }]});
    };
    const updateDrill = (index, field, value) => {
        const newDrills = [...formData.drills];
        newDrills[index][field] = value;
        setFormData({...formData, drills: newDrills});
    };

    // Link handlers
    const addLink = () => setFormData({...formData, links: [...formData.links, { title: '', url: '', type: 'youtube' }]});
    const removeLink = (index) => {
        const newLinks = formData.links.filter((_, i) => i !== index);
        setFormData({...formData, links: newLinks.length ? newLinks : [{ title: '', url: '', type: 'youtube' }]});
    };
    const updateLink = (index, field, value) => {
        const newLinks = [...formData.links];
        newLinks[index][field] = value;
        setFormData({...formData, links: newLinks});
    };

    return (
        <div className="site-shell">
            <SiteHeader />
            <main className="site-main page" id="main-content" tabIndex={-1}>
                <header className="page-head">
                    <p className="kicker">Share a practice idea</p>
                    <h1 className="display page-title">Submit a prompt</h1>
                    <p className="standfirst">New prompts are reviewed before they appear in Practice.</p>
                </header>
                <form onSubmit={handleSubmit} className="panel submit-form">
                    {message.text && (
                        <p className={`notice ${message.type === 'success' ? 'notice-success' : 'notice-error'}`} role={message.type === 'success' ? 'status' : 'alert'}>{message.text}</p>
                    )}

                    <label className="field">Label *
                        <input type="text" placeholder="e.g., Bounce, Waves, Isolations" value={formData.label} onChange={e => setFormData({...formData, label: e.target.value})} required />
                    </label>

                    <label className="field">Description *
                        <textarea placeholder="Brief description of the dance concept" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} required rows={3} />
                    </label>

                    <fieldset className="field-group">
                        <legend>Style</legend>
                        <div className="genre-chips">
                            {STYLE_META.map(style => {
                                const selected = formData.style === style.name;
                                return (
                                    <button type="button" key={style.name} className={`genre-chip ${selected ? 'active' : ''}`} aria-pressed={selected} onClick={() => setFormData({ ...formData, style: style.name })} style={{ '--chip-color': style.color }}>
                                        {style.name}
                                    </button>
                                );
                            })}
                        </div>
                    </fieldset>

                    {/* Tips Section */}
                    <fieldset className="field-group">
                        <legend>Tips</legend>
                        {formData.tips.map((tip, index) => (
                            <div key={index} className="repeat-row">
                                <input className="input" type="text" aria-label={`Tip ${index + 1}`} placeholder={`Tip ${index + 1}`} value={tip} onChange={e => updateTip(index, e.target.value)} />
                                {formData.tips.length > 1 && (
                                    <button type="button" onClick={() => removeTip(index)} className="btn btn-secondary" aria-label={`Remove tip ${index + 1}`}><Trash2 size={16} aria-hidden="true" /></button>
                                )}
                            </div>
                        ))}
                        <button type="button" onClick={addTip} className="btn btn-secondary btn-sm">+ Add tip</button>
                    </fieldset>

                    {/* Drills Section */}
                    <fieldset className="field-group">
                        <legend>Drills</legend>
                        {formData.drills.map((drill, index) => (
                            <div key={index} className="repeat-block">
                                <div className="repeat-row">
                                    <select className="input" aria-label={`Drill ${index + 1} icon`} value={drill.icon} onChange={e => updateDrill(index, 'icon', e.target.value)}>
                                        {availableIcons.map(icon => <option key={icon} value={icon}>{icon}</option>)}
                                    </select>
                                    {formData.drills.length > 1 && (
                                        <button type="button" onClick={() => removeDrill(index)} className="btn btn-secondary" aria-label={`Remove drill ${index + 1}`}><Trash2 size={16} aria-hidden="true" /></button>
                                    )}
                                </div>
                                <textarea className="input" aria-label={`Drill ${index + 1} description`} placeholder={`Drill ${index + 1} description`} value={drill.text} onChange={e => updateDrill(index, 'text', e.target.value)} rows={3} />
                            </div>
                        ))}
                        <button type="button" onClick={addDrill} className="btn btn-secondary btn-sm">+ Add drill</button>
                    </fieldset>

                    {/* Links Section */}
                    <fieldset className="field-group">
                        <legend>Resource links</legend>
                        {formData.links.map((link, index) => (
                            <div key={index} className="repeat-block">
                                <div className="repeat-row">
                                    <input className="input" type="text" aria-label={`Link ${index + 1} title`} placeholder="Link title (e.g., Tutorial video)" value={link.title} onChange={e => updateLink(index, 'title', e.target.value)} />
                                    {formData.links.length > 1 && (
                                        <button type="button" onClick={() => removeLink(index)} className="btn btn-secondary" aria-label={`Remove link ${index + 1}`}><Trash2 size={16} aria-hidden="true" /></button>
                                    )}
                                </div>
                                <div className="radio-row" role="radiogroup" aria-label={`Link ${index + 1} resource type`}>
                                    <label><input type="radio" name={`linkType${index}`} value="youtube" checked={link.type === 'youtube'} onChange={e => updateLink(index, 'type', e.target.value)} /> <Youtube size={16} aria-hidden="true" /> YouTube video</label>
                                    <label><input type="radio" name={`linkType${index}`} value="website" checked={link.type === 'website'} onChange={e => updateLink(index, 'type', e.target.value)} /> <LinkIcon size={16} aria-hidden="true" /> Website link</label>
                                </div>
                                <input className="input" type="url" aria-label={`Link ${index + 1} URL`} placeholder={link.type === 'youtube' ? 'https://youtube.com/watch?v=...' : 'https://example.com/...'} value={link.url} onChange={e => updateLink(index, 'url', e.target.value)} />
                            </div>
                        ))}
                        <button type="button" onClick={addLink} className="btn btn-secondary btn-sm">+ Add link</button>
                    </fieldset>

                    <div className="form-actions">
                        <button type="submit" className="btn btn-primary">Submit for review</button>
                        <button type="button" onClick={() => navigate('/')} className="btn btn-secondary">Cancel</button>
                    </div>
                </form>
            </main>
            <SiteFooter />
        </div>
    );
}

// ═══════════════════════════════════════════════════════════
// 👑 ADMIN DASHBOARD
// ═══════════════════════════════════════════════════════════
function AdminDashboard() {
    const [stats, setStats] = useState(null);
    const [error, setError] = useState(null);
    const [allPrompts, setAllPrompts] = useState([]);
    const [filter, setFilter] = useState('pending'); // 'pending', 'approved', 'rejected', 'all'
    const [selectedPrompt, setSelectedPrompt] = useState(null);
    const [showDetails, setShowDetails] = useState(false);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(null);
    const navigate = useNavigate();

    const load = useCallback(async (signal) => {
        try {
            const [statsData, promptData] = await Promise.all([
                apiFetch('/api/admin/stats', { signal }),
                fetchPages('/api/admin/prompts/all', { signal })
            ]);
            if (!signal?.aborted) {
                setStats(statsData);
                setAllPrompts(promptData);
                setError(null);
            }
        } catch (error) {
            if (!signal?.aborted) setError(error.message);
        }
    }, []);

    useEffect(() => {
        const controller = new AbortController();
        load(controller.signal);
        return () => controller.abort();
    }, [load]);

    const moderatePrompt = async (id, status) => {
        try {
            await apiFetch(`/api/prompts/${id}`, { method: 'PUT', body: { status } });
            setShowDetails(false);
            await load();
        } catch (error) {
            setError(error.message);
        }
    };

    const approvePrompt = (id) => moderatePrompt(id, 'approved');
    const rejectPrompt = (id) => moderatePrompt(id, 'rejected');

    const deletePrompt = async (id) => {
        try {
            await apiFetch(`/api/prompts/${id}`, { method: 'DELETE' });
            setShowDeleteConfirm(null);
            await load();
        } catch (error) {
            setError(error.message);
        }
    };

    const viewDetails = (prompt) => {
        setSelectedPrompt(prompt);
        setShowDetails(true);
    };

    const prompts = allPrompts.filter(prompt => prompt.status === 'pending');
    const getFilteredPrompts = () => {
        if (filter === 'pending') return prompts;
        if (filter === 'all') return allPrompts;
        return allPrompts.filter(p => p.status === filter);
    };

    const statusTag = (status) => <span className={`tag status-tag status-${status}`}>{status}</span>;

    return (
        <div className="site-shell">
            <SiteHeader />
            <main className="site-main page admin-dashboard" id="main-content" tabIndex={-1}>
                <header className="page-head">
                    <p className="kicker">Moderation</p>
                    <h1 className="display page-title">Admin dashboard</h1>
                    <button onClick={() => navigate('/')} className="btn btn-secondary btn-sm">Back to home</button>
                </header>
                {error && <p className="notice notice-error" role="alert">{error}</p>}

                {stats && (
                    <dl className="stats-grid">
                        <div className="stat-card"><dt>Total prompts</dt><dd>{stats.totalPrompts}</dd></div>
                        <div className="stat-card"><dt>Total users</dt><dd>{stats.totalUsers}</dd></div>
                        <div className="stat-card"><dt>Total views</dt><dd>{stats.totalViews}</dd></div>
                        <div className="stat-card"><dt>Total likes</dt><dd>{stats.totalLikes}</dd></div>
                    </dl>
                )}

                <VideoManager />

                <h2 className="section-heading">Prompt management</h2>
                <div className="genre-chips admin-filters" role="group" aria-label="Filter prompts by status">
                    <button onClick={() => setFilter('pending')} className={`genre-chip ${filter === 'pending' ? 'active' : ''}`} aria-pressed={filter === 'pending'} style={{ '--chip-color': 'var(--signal)' }}>Pending ({prompts.length})</button>
                    <button onClick={() => setFilter('approved')} className={`genre-chip ${filter === 'approved' ? 'active' : ''}`} aria-pressed={filter === 'approved'} style={{ '--chip-color': 'var(--signal)' }}>Approved</button>
                    <button onClick={() => setFilter('rejected')} className={`genre-chip ${filter === 'rejected' ? 'active' : ''}`} aria-pressed={filter === 'rejected'} style={{ '--chip-color': 'var(--signal)' }}>Rejected</button>
                    <button onClick={() => setFilter('all')} className={`genre-chip ${filter === 'all' ? 'active' : ''}`} aria-pressed={filter === 'all'} style={{ '--chip-color': 'var(--signal)' }}>All ({allPrompts.length})</button>
                </div>

                <div className="prompts-list">
                    {getFilteredPrompts().length === 0 ? (
                        <p className="meta">No prompts in this category</p>
                    ) : (
                        getFilteredPrompts().map(prompt => (
                            <article key={prompt._id} className="prompt-item">
                                <div className="prompt-item-head">
                                    <h3>{prompt.label}</h3>
                                    {statusTag(prompt.status)}
                                </div>
                                <p>{prompt.description}</p>
                                <p className="meta">Tips: {prompt.tips?.length || 0} | Drills: {prompt.drills?.length || 0} | Links: {prompt.links?.length || 0}</p>
                                <div className="form-actions">
                                    <button onClick={() => viewDetails(prompt)} className="btn btn-secondary btn-sm">View details</button>
                                    {prompt.status === 'pending' && (
                                        <>
                                            <button onClick={() => approvePrompt(prompt._id)} className="btn btn-primary btn-sm">Approve</button>
                                            <button onClick={() => rejectPrompt(prompt._id)} className="btn btn-ai btn-sm">Reject</button>
                                        </>
                                    )}
                                    {showDeleteConfirm === prompt._id ? (
                                        <>
                                            <button onClick={() => deletePrompt(prompt._id)} className="btn btn-ai btn-sm">Confirm delete</button>
                                            <button onClick={() => setShowDeleteConfirm(null)} className="btn btn-secondary btn-sm">Cancel</button>
                                        </>
                                    ) : (
                                        <button onClick={() => setShowDeleteConfirm(prompt._id)} className="btn btn-clear btn-sm" aria-label={`Delete ${prompt.label}`}>
                                            <Trash2 size={16} aria-hidden="true" />
                                        </button>
                                    )}
                                </div>
                            </article>
                        ))
                    )}
                </div>

                {/* Prompt Details Modal */}
                {showDetails && selectedPrompt && (
                    <div className="modal-backdrop">
                        <div className="modal panel" role="dialog" aria-modal="true" aria-labelledby="prompt-detail-title">
                            <h2 id="prompt-detail-title" className="display page-title">{selectedPrompt.label}</h2>
                            <p>{statusTag(selectedPrompt.status)}</p>
                            <p className="modal-desc"><strong>Description:</strong> {selectedPrompt.description}</p>

                            {selectedPrompt.tips?.length > 0 && (
                                <section className="modal-section">
                                    <h3><Lightbulb size={20} aria-hidden="true" /> Tips</h3>
                                    <ul>{selectedPrompt.tips.map((tip, i) => <li key={i}>{tip}</li>)}</ul>
                                </section>
                            )}

                            {selectedPrompt.drills?.length > 0 && (
                                <section className="modal-section">
                                    <h3><Dumbbell size={20} aria-hidden="true" /> Drills</h3>
                                    <ul>{selectedPrompt.drills.map((drill, i) => <li key={i}><strong>{drill.icon}:</strong> {drill.text}</li>)}</ul>
                                </section>
                            )}

                            {selectedPrompt.links?.length > 0 && (
                                <section className="modal-section">
                                    <h3><LinkIcon size={20} aria-hidden="true" /> Resource links</h3>
                                    <ul>{selectedPrompt.links.map((link, i) => (
                                        <li key={i}><a href={isWebUrl(link.url) ? link.url : undefined} target="_blank" rel="noopener noreferrer">{link.title}</a></li>
                                    ))}</ul>
                                </section>
                            )}

                            <div className="form-actions">
                                {selectedPrompt.status === 'pending' && (
                                    <>
                                        <button onClick={() => approvePrompt(selectedPrompt._id)} className="btn btn-primary">Approve</button>
                                        <button onClick={() => rejectPrompt(selectedPrompt._id)} className="btn btn-ai">Reject</button>
                                    </>
                                )}
                                <button onClick={() => setShowDetails(false)} className="btn btn-secondary">Close</button>
                            </div>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}

// ═══════════════════════════════════════════════════════════
// ❤️ FAVORITE BUTTON COMPONENT
// ═══════════════════════════════════════════════════════════
function FavoriteButton({ prompt, isFavorited: initialFavorited, onToggle }) {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [isFavorited, setIsFavorited] = useState(initialFavorited || false);
    const [loading, setLoading] = useState(false);

    // Add useEffect to sync state when prompt changes
    useEffect(() => {
        setIsFavorited(initialFavorited || false);
    }, [initialFavorited, prompt._id]); // Reset when prompt ID or favorite status changes

    const handleFavoriteToggle = async (e) => {
        e.stopPropagation(); // Prevent event bubbling

        if (!user) {
            if (confirm('You need to be logged in to favorite prompts. Go to login page?')) {
                navigate('/login');
            }
            return;
        }

        // Optimistic update
        const newFavorited = !isFavorited;
        setIsFavorited(newFavorited);
        setLoading(true);

        try {
            await apiFetch(`/api/users/${user.id}/favorites/${prompt._id}`, {
                method: newFavorited ? 'POST' : 'DELETE'
            });

            if (onToggle) onToggle(prompt._id, newFavorited);
        } catch (error) {
            console.error('Error toggling favorite:', error);
            // Revert on error
            setIsFavorited(!newFavorited);
            alert('Failed to update favorite. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    if (!user) return null; // Don't show favorite button if not logged in

    return (
        <button
            type="button"
            onClick={handleFavoriteToggle}
            disabled={loading}
            className={`favorite-button ${isFavorited ? 'is-favorite' : ''}`}
            aria-pressed={isFavorited}
            aria-label={isFavorited ? `Remove ${prompt.label} from favorites` : `Add ${prompt.label} to favorites`}
            title={isFavorited ? 'Remove from favorites' : 'Add to favorites'}
        >
            <Heart size={24} aria-hidden="true" fill={isFavorited ? 'currentColor' : 'none'} />
        </button>
    );
}

// ═══════════════════════════════════════════════════════════
// ❤️ FAVORITES PAGE
// ═══════════════════════════════════════════════════════════
function FavoritesPage() {
    const { user } = useAuth();
    const [favorites, setFavorites] = useState([]);
    const [refresh, setRefresh] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (!user) return;
        const controller = new AbortController();
        setLoading(true);
        setError(null);
        apiFetch(`/api/users/${user.id}/favorites`, { signal: controller.signal })
            .then(data => { if (!controller.signal.aborted) setFavorites(data); })
            .catch(error => { if (!controller.signal.aborted) setError(error.message); })
            .finally(() => { if (!controller.signal.aborted) setLoading(false); });
        return () => controller.abort();
    }, [user, refresh]);

    const handleRemoveFavorite = (promptId) => {
        setFavorites(prev => prev.filter(p => p._id !== promptId));
    };

    return (
        <div className="site-shell">
            <SiteHeader />
            <main className="site-main page" id="main-content" tabIndex={-1}>
                <header className="page-head">
                    <p className="kicker"><Heart size={16} aria-hidden="true" /> Saved prompts</p>
                    <h1 className="display page-title">My favorites</h1>
                    {!loading && !error && favorites.length > 0 && <p className="standfirst">You have {favorites.length} favorite prompt{favorites.length !== 1 ? 's' : ''}.</p>}
                </header>
                {loading ? (
                    <p className="meta" role="status">Loading your favorites...</p>
                ) : error ? (
                    <div className="empty-state">
                        <p className="notice notice-error" role="alert">{error}</p>
                        <button onClick={() => setRefresh(value => value + 1)} className="btn btn-primary"><RotateCw size={18} aria-hidden="true" /> Retry</button>
                    </div>
                ) : favorites.length === 0 ? (
                    <div className="empty-state">
                        <Heart size={40} aria-hidden="true" />
                        <h2>No favorites yet</h2>
                        <p>Add prompts to your favorites with the heart on any practice prompt.</p>
                        <Link to="/practice" className="btn btn-primary">Browse prompts</Link>
                    </div>
                ) : (
                    <ol className="favorites-list">
                        {favorites.map(prompt => (
                            <li key={prompt._id} className="prompt-card favorite-card" style={{ '--style-color': styleColor(prompt.style) }}>
                                <div className="prompt-card-head">
                                    <span className="tag style-tag">{prompt.style}</span>
                                    <FavoriteButton prompt={prompt} isFavorited={true} onToggle={handleRemoveFavorite} />
                                </div>
                                <h2 className="display prompt-title">{prompt.label}</h2>
                                <p className="prompt-subtitle">{prompt.description}</p>
                                {prompt.tips && prompt.tips.length > 0 && (
                                    <section className="content-box tips-box">
                                        <h3><Lightbulb size={18} aria-hidden="true" /> Tips</h3>
                                        <ul>{prompt.tips.map((tip, i) => <li key={i}>{tip}</li>)}</ul>
                                    </section>
                                )}
                            </li>
                        ))}
                    </ol>
                )}
            </main>
            <SiteFooter />
        </div>
    );
}

const RECENT_KEY = 'freestylin:recent-prompts';
const SESSION_KEY = 'freestylin:session-prompts';
const readStore = (store, key) => {
    try {
        const value = JSON.parse(store.getItem(key));
        return Array.isArray(value) ? value : [];
    } catch {
        return [];
    }
};
const writeStore = (store, key, value) => {
    try {
        store.setItem(key, JSON.stringify(value));
    } catch {
        // Best effort: private mode or full storage only loses the shortcut.
    }
};
const OWN_STATUS = { session: 'This session', private: 'Saved', pending: 'In review', rejected: 'Not approved' };

function PromptCard() {
    const [searchParams] = useSearchParams();
    const { user } = useAuth();
    const { setBpm } = usePractice();
    const navigate = useNavigate();
    const [current, setCurrent] = useState(null);
    const [showTips, setShowTips] = useState(false);
    const [showResources, setShowResources] = useState(false);
    const [showDrills, setShowDrills] = useState(false);
    const [prompts, setPrompts] = useState([]);
    const [ownPrompts, setOwnPrompts] = useState([]);
    const [sessionPrompts, setSessionPrompts] = useState(() => readStore(sessionStorage, SESSION_KEY));
    const [recents, setRecents] = useState(() => readStore(localStorage, RECENT_KEY));
    const [refresh, setRefresh] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [selectedStyle, setSelectedStyle] = useState(() => {
        const requested = searchParams.get('style');
        return STYLES.includes(requested) ? requested : null;
    });
    const [browseOpen, setBrowseOpen] = useState(false);
    const [browseStyle, setBrowseStyle] = useState(() => selectedStyle || STYLES[0]);
    const [ownOpen, setOwnOpen] = useState(false);
    const [ownState, setOwnState] = useState({ status: 'idle', message: '' });

    const visiblePrompts = useMemo(
        () => selectedStyle ? prompts.filter(p => p.style === selectedStyle) : prompts,
        [prompts, selectedStyle]
    );

    useEffect(() => {
        const controller = new AbortController();
        const query = user ? `?userId=${encodeURIComponent(user.id)}` : '';
        setLoading(true);
        setError(null);
        fetchPages(`/api/prompts${query}`, { signal: controller.signal })
            .then(data => { if (!controller.signal.aborted) setPrompts(data); })
            .catch(error => { if (!controller.signal.aborted) setError(error.message); })
            .finally(() => { if (!controller.signal.aborted) setLoading(false); });
        return () => controller.abort();
    }, [user, refresh]);

    // The dancer's own saved and submitted prompts.
    useEffect(() => {
        if (!user) {
            setOwnPrompts([]);
            return undefined;
        }
        const controller = new AbortController();
        apiFetch('/api/me/prompts', { signal: controller.signal })
            .then(data => { if (!controller.signal.aborted) setOwnPrompts(data); })
            .catch(() => { /* the community list still works without these */ });
        return () => controller.abort();
    }, [user]);

    const closePanels = () => {
        setShowTips(false);
        setShowResources(false);
        setShowDrills(false);
    };

    const remember = (prompt) => setRecents(previous => {
        const next = [{ id: prompt._id, label: prompt.label, style: prompt.style }, ...previous.filter(item => item.id !== prompt._id)].slice(0, 5);
        writeStore(localStorage, RECENT_KEY, next);
        return next;
    });

    const loadPrompt = (prompt) => {
        closePanels();
        setCurrent(prompt);
        setOwnState({ status: 'idle', message: '' });
        remember(prompt);
    };

    const chooseStyle = (style) => {
        setSelectedStyle(style);
        if (style) {
            setBrowseStyle(style);
            // Seed the metronome at a tempo the style is danced at. Still adjustable.
            setBpm(styleTempo(style).default);
            if (current && current.style !== style) setCurrent(null);
        }
    };

    function spinPrompt() {
        const pool = visiblePrompts.length > 1 ? visiblePrompts.filter(p => p._id !== current?._id) : visiblePrompts;
        if (!pool.length) return;
        setBrowseOpen(false);
        loadPrompt(pool[Math.floor(Math.random() * pool.length)]);
    }

    const everyPrompt = [...prompts, ...ownPrompts, ...sessionPrompts];
    const openRecent = (item) => {
        const prompt = everyPrompt.find(p => p._id === item.id);
        if (prompt) {
            setBrowseOpen(false);
            loadPrompt(prompt);
            return;
        }
        setRecents(previous => {
            const next = previous.filter(entry => entry.id !== item.id);
            writeStore(localStorage, RECENT_KEY, next);
            return next;
        });
    };

    const applyOwnPrompt = (prompt) => {
        setSessionPrompts(previous => {
            const next = [prompt, ...previous].slice(0, 20);
            writeStore(sessionStorage, SESSION_KEY, next);
            return next;
        });
        setOwnOpen(false);
        loadPrompt(prompt);
    };

    const saveOwnPrompt = async (visibility) => {
        if (!user) {
            navigate('/login');
            return;
        }
        setOwnState({ status: 'saving', message: '' });
        try {
            const { label, description, style, tips } = current;
            const saved = await apiFetch('/api/prompts', { body: { label, description, style, tips, visibility } });
            setOwnPrompts(previous => [saved, ...previous]);
            setSessionPrompts(previous => {
                const next = previous.filter(p => p._id !== current._id);
                writeStore(sessionStorage, SESSION_KEY, next);
                return next;
            });
            setRecents(previous => {
                const next = previous.map(item => item.id === current._id ? { ...item, id: saved._id } : item);
                writeStore(localStorage, RECENT_KEY, next);
                return next;
            });
            setCurrent(saved);
            setOwnState({
                status: 'done',
                message: visibility === 'private'
                    ? 'Saved to your account. Find it under Browse prompts.'
                    : 'Sent for review. Once an admin approves it, everyone can spin it.'
            });
        } catch (error) {
            setOwnState({ status: 'error', message: error.message || 'That didn’t save. Try again.' });
        }
    };

    const browseCommunity = prompts.filter(p => p.style === browseStyle);
    const browseOwn = [...sessionPrompts, ...ownPrompts.filter(p => p.status !== 'approved')].filter(p => p.style === browseStyle);

    const browseButton = (
        <button type="button" className={`btn btn-secondary btn-lg browse-button ${browseOpen ? 'active' : ''}`} aria-expanded={browseOpen} aria-controls="browse-panel" onClick={() => setBrowseOpen(open => !open)}>
            <ListIcon size={20} aria-hidden="true" /> Browse prompts <ChevronDown size={18} aria-hidden="true" className="chevron" />
        </button>
    );

    const browsePanel = browseOpen && (
        <div id="browse-panel" className="browse-panel">
            <label className="field">Style
                <select value={browseStyle} onChange={e => setBrowseStyle(e.target.value)}>
                    {STYLE_META.map(style => <option key={style.name} value={style.name}>{style.name}</option>)}
                </select>
            </label>
            {browseCommunity.length > 0 ? (
                <ul className="browse-list" aria-label={`${browseStyle} prompts`}>
                    {browseCommunity.map(prompt => (
                        <li key={prompt._id}>
                            <button type="button" className={`browse-item ${current?._id === prompt._id ? 'selected' : ''}`} aria-current={current?._id === prompt._id ? 'true' : undefined} onClick={() => { setBrowseOpen(false); loadPrompt(prompt); }}>
                                <strong>{prompt.label}</strong>
                                <span>{prompt.description}</span>
                            </button>
                        </li>
                    ))}
                </ul>
            ) : <p className="practice-note">No {browseStyle} prompts yet.</p>}
            {browseOwn.length > 0 && (
                <>
                    <h3 className="kicker">Your prompts</h3>
                    <ul className="browse-list" aria-label={`Your ${browseStyle} prompts`}>
                        {browseOwn.map(prompt => (
                            <li key={prompt._id}>
                                <button type="button" className={`browse-item ${current?._id === prompt._id ? 'selected' : ''}`} onClick={() => { setBrowseOpen(false); loadPrompt(prompt); }}>
                                    <strong>{prompt.label} <span className="tag">{OWN_STATUS[prompt.status]}</span></strong>
                                    <span>{prompt.description}</span>
                                </button>
                            </li>
                        ))}
                    </ul>
                </>
            )}
            {recents.length > 0 && (
                <>
                    <h3 className="kicker">Recently used</h3>
                    <ul className="recent-list">
                        {recents.map(item => (
                            <li key={item.id}>
                                <button type="button" className="genre-chip" style={{ '--chip-color': styleColor(item.style) }} onClick={() => openRecent(item)}>{item.label}</button>
                            </li>
                        ))}
                    </ul>
                </>
            )}
        </div>
    );

    const styleFilter = (
        <div className="style-filter" role="group" aria-labelledby="style-filter-title">
            <h2 id="style-filter-title" className="kicker">Choose your style</h2>
            <div className="genre-chips">
                <button type="button" className={`genre-chip ${selectedStyle === null ? 'active' : ''}`} onClick={() => chooseStyle(null)} aria-pressed={selectedStyle === null} style={{ '--chip-color': 'var(--signal)' }}>
                    All styles
                </button>
                {STYLE_META.map(style => {
                    const active = selectedStyle === style.name;
                    return (
                        <button type="button" key={style.name} className={`genre-chip ${active ? 'active' : ''}`} onClick={() => chooseStyle(style.name)} aria-pressed={active} style={{ '--chip-color': style.color }}>
                            {style.name}
                        </button>
                    );
                })}
            </div>
        </div>
    );

    const spinButton = (
        <button type="button" className="btn btn-primary btn-lg spin-button" onClick={spinPrompt} disabled={!visiblePrompts.length}>
            <Sparkles size={20} aria-hidden="true" /> {current ? 'Spin again' : 'Spin'}
        </button>
    );

    let card;
    if (loading) {
        card = (
            <div className="prompt-card" role="status">
                <h2 className="display prompt-title">Loading prompts…</h2>
            </div>
        );
    } else if (error) {
        card = (
            <div className="prompt-card">
                <h2 className="display prompt-title">Prompts didn’t load</h2>
                <p className="notice notice-error" role="alert">{error}</p>
                <div className="button-group">
                    <button type="button" className="btn btn-primary" onClick={() => setRefresh(value => value + 1)}>
                        <RotateCw size={18} aria-hidden="true" /> Retry
                    </button>
                </div>
            </div>
        );
    } else if (!current) {
        card = (
            <article className="prompt-card prompt-card-blank" aria-labelledby="prompt-title" style={selectedStyle ? { '--style-color': styleColor(selectedStyle) } : undefined}>
                <p className="kicker">Practice prompt</p>
                <h2 id="prompt-title" className="display prompt-title">Pick a style and spin</h2>
                {styleFilter}
                {!visiblePrompts.length && (
                    <p className="practice-note">
                        {prompts.length ? `No ${selectedStyle} prompts yet. Write your own, or pick another style.` : 'No prompts yet. Run "npm run seed" to add the starter set.'}
                    </p>
                )}
                <div className="button-group">
                    {spinButton}
                    {browseButton}
                </div>
                {browsePanel}
            </article>
        );
    } else {
        const isOwn = current.status !== 'approved';
        const videoLinks = (current.links || []).filter(l => l.type === 'youtube' || !l.type);
        const webLinks = (current.links || []).filter(l => l.type === 'website' && isWebUrl(l.url));
        card = (
            <>
                {styleFilter}
                <article className="prompt-card" aria-labelledby="prompt-title" style={{ '--style-color': styleColor(current.style) }}>
                    <div className="prompt-card-head">
                        <span className="prompt-tags">
                            <span className="tag style-tag">{current.style}</span>
                            {isOwn && <span className="tag">{OWN_STATUS[current.status] || 'Yours'}</span>}
                        </span>
                        {user && !isOwn && (
                            <FavoriteButton
                                prompt={current}
                                isFavorited={current.isFavorited || false}
                                onToggle={(id, isFavorited) => {
                                    setPrompts(items => items.map(prompt => prompt._id === id ? { ...prompt, isFavorited } : prompt));
                                    setCurrent(prompt => prompt && prompt._id === id ? { ...prompt, isFavorited } : prompt);
                                }}
                            />
                        )}
                    </div>
                    <h2 id="prompt-title" className="display prompt-title" aria-live="polite">{current.label}</h2>
                    <p className="prompt-subtitle">{current.description}</p>

                    <div className="button-group">
                        {spinButton}
                        {browseButton}
                    </div>
                    {browsePanel}

                    {(current.tips?.length > 0 || current.links?.length > 0 || current.drills?.length > 0) && (
                        <div className="prompt-toggles">
                            {current.tips?.length > 0 && (
                                <button type="button" className={`btn btn-toggle ${showTips ? 'active' : ''}`} aria-pressed={showTips} onClick={() => setShowTips(s => !s)}>
                                    <Lightbulb size={18} aria-hidden="true" /> Tips
                                </button>
                            )}
                            {current.links?.length > 0 && (
                                <button type="button" className={`btn btn-toggle ${showResources ? 'active' : ''}`} aria-pressed={showResources} onClick={() => setShowResources(s => !s)}>
                                    <Youtube size={18} aria-hidden="true" /> Resources
                                </button>
                            )}
                            {current.drills?.length > 0 && (
                                <button type="button" className={`btn btn-toggle ${showDrills ? 'active' : ''}`} aria-pressed={showDrills} onClick={() => setShowDrills(s => !s)}>
                                    <Dumbbell size={18} aria-hidden="true" /> Drills
                                </button>
                            )}
                        </div>
                    )}
                    {user && !isOwn && (
                        <button type="button" className="text-link log-link" onClick={() => navigate('/journal', { state: { promptId: current._id } })}>
                            <BookOpen size={18} aria-hidden="true" /> Log this session
                        </button>
                    )}

                    {current.status === 'session' && (
                        <div className="own-actions">
                            <p className="practice-note">This prompt only lives in this session.</p>
                            {user ? (
                                <div className="form-actions">
                                    <button type="button" className="btn btn-secondary" disabled={ownState.status === 'saving'} onClick={() => saveOwnPrompt('private')}>
                                        <Save size={18} aria-hidden="true" /> Save to my account
                                    </button>
                                    <button type="button" className="btn btn-secondary" disabled={ownState.status === 'saving'} onClick={() => saveOwnPrompt('review')}>
                                        <Send size={18} aria-hidden="true" /> Share for everyone
                                    </button>
                                </div>
                            ) : (
                                <p className="practice-note"><Link to="/login" className="text-link">Log in</Link> to save it to your account or share it for review.</p>
                            )}
                        </div>
                    )}
                    {ownState.message && (
                        <p className={`notice ${ownState.status === 'error' ? 'notice-error' : 'notice-success'}`} role={ownState.status === 'error' ? 'alert' : 'status'}>{ownState.message}</p>
                    )}

                    {showTips && (
                        <section className="content-box tips-box">
                            <h3><Lightbulb size={20} aria-hidden="true" /> Practice tips</h3>
                            <ul>{current.tips.map((t, i) => <li key={i}>{t}</li>)}</ul>
                        </section>
                    )}

                    {showResources && (
                        <section className="content-box resources-box">
                            {videoLinks.length > 0 && (
                                <>
                                    <h3><Youtube size={20} aria-hidden="true" /> Video resources</h3>
                                    {videoLinks.map((link, i) => (
                                        <figure key={`video-${i}`} className="resource-video">
                                            <figcaption>{link.title}</figcaption>
                                            <YouTubeEmbed url={link.url} title={link.title} />
                                        </figure>
                                    ))}
                                </>
                            )}
                            {webLinks.length > 0 && (
                                <>
                                    <h3><LinkIcon size={20} aria-hidden="true" /> Website resources</h3>
                                    <ul className="resource-links">
                                        {webLinks.map((link, i) => (
                                            <li key={`link-${i}`}>
                                                <a href={link.url} target="_blank" rel="noreferrer" className="text-link">
                                                    <LinkIcon size={16} aria-hidden="true" /> {link.title}
                                                </a>
                                            </li>
                                        ))}
                                    </ul>
                                </>
                            )}
                            {videoLinks.length === 0 && webLinks.length === 0 && <p className="meta">No resources for this prompt yet.</p>}
                        </section>
                    )}

                    {showDrills && (
                        <section className="content-box drills-box">
                            <h3><Dumbbell size={20} aria-hidden="true" /> Practice drills</h3>
                            <ul className="drills-list">
                                {current.drills.map((drill, i) => {
                                    const IconComponent = iconMap[drill.icon];
                                    return (
                                        <li key={i} className="drill-item">
                                            {IconComponent && <IconComponent size={18} className="drill-icon" aria-hidden="true" />}
                                            <span>{drill.text}</span>
                                        </li>
                                    );
                                })}
                            </ul>
                        </section>
                    )}
                </article>
            </>
        );
    }

    return (
        <div className="practice-layout">
            <div className="practice-main">{card}</div>

            <aside className="practice-rail" aria-label="Practice tools">
                <button type="button" className="btn btn-secondary btn-block own-prompt-button" onClick={() => setOwnOpen(true)}>
                    <PenLine size={18} aria-hidden="true" /> Submit your own prompt
                </button>
                <PracticePanel />
                <RoundTimer prompt={current} />
                <MusicPanel style={selectedStyle || current?.style || null} />
            </aside>

            <div className="practice-inspire">
                <InspirationGrid style={selectedStyle} />
            </div>

            <OwnPromptDialog open={ownOpen} onClose={() => setOwnOpen(false)} onUse={applyOwnPrompt} defaultStyle={selectedStyle || current?.style} />
        </div>
    );
}
