#  Freestyle Dance Prompt App

A React-based web application that helps dancers practice freestyle by providing random prompts, practice tips, video resources, curated practice drills, and music mixes to dance to.

![React](https://img.shields.io/badge/React-19.1.1-blue)
![Vite](https://img.shields.io/badge/Vite-7.3.8-purple)
![Lucide](https://img.shields.io/badge/Lucide_React-0.553.0-orange)

##  Tech Stack

### Frontend
- **React 19.1.1** - UI framework
- **Vite 7.3.8** - Build tool and dev server
- **React Router DOM** - Client-side routing
- **Lucide React** - Icon library
- **CSS3** - One shared design system (tokens, components) in `src/index.css`
- **Fontsource** - Self-hosted Archivo (display/UI) and Source Serif 4 (reading)
- **SoundCloud Embeds** - Music integration

### Backend
- **Node.js & Express** - Server and REST API
- **MongoDB & Mongoose** - Database and ODM
- **JWT** - Authentication
- **bcryptjs** - Password hashing

##  Features

### Core Features
-  **Random Prompt Generator** - Pick a style and spin, or browse a style's full list; recently used prompts are one tap away
-  **Practice Tips** - Detailed tips for each dance move
-  **Video Resources** - Embedded YouTube tutorials for visual learning
-  **Practice Drills** - Curated, specific drills to improve each movement concept
-  **Music Player** - A SoundCloud mix for each style, or paste your own
-  **Count & Tempo** - A minimised metronome with counts, "and" or 16ths
-  **Rounds** - A round timer where each round starts when you press Start (the metronome starts silent); signed-in dancers keep before and after notes per round and save them to the journal
-  **Get Inspired** - Battle and showcase videos by style, played inline; admins add them by pasting a YouTube link
-  **Your Own Prompts** - Use one for this session, save it to your account, or share it for admin review


### New Features (Database-Driven)
-  **MongoDB Integration** - All prompts stored in database
-  **User Authentication** - Login/Register system
-  **Submit Prompts** - Users can submit new prompts for review
-  **Admin Dashboard** - Manage prompts, view stats, approve/reject submissions, and edit the move library (rename moves, rewrite steps, swap videos, reorder, hide, or add moves)
-  **Analytics** - Track views, likes, and user engagement

### Training Journal
-  **Daily Log** - Record what you trained each day: which prompts, how long, how it felt, and freeform notes
-  **Streaks** - Consecutive-day training streak, so momentum is visible
-  **Stats** - Total sessions, total training time, and your most-trained prompt
-  **Log This Session** - Jump straight from a prompt you just practiced into the journal with it pre-selected
-  **One Entry Per Day** - Re-logging the same date edits that day's entry instead of creating duplicates


##  Usage

1. **Choose a Style** - Pick Hip-Hop, Krump, House or Waacking (Hip-Hop is selected to start)
2. **Spin a Prompt** - Click " Spin Prompt" to get a random prompt from the style you selected
3. **View Tips** - Click " Tips" to see practice suggestions
4. **Watch Tutorials** - Click " Resources" to view tutorials for that prompt
5. **Practice Drills** - Click " Practice Drills" to see curated exercises for that prompt
6. **Music** - Picking a style cues its SoundCloud mix; "Use your own" takes any SoundCloud, YouTube or Spotify link
7. **Log the Session** - Click " Log This Session" to record it in your training journal

### Seeding prompts

```bash
npm run seed
```

Re-running is safe: existing prompts are left alone. Seeded prompts from the
retired styles (Breaking, Popping, Foundation) are removed; dancer submissions
are kept but no longer served. Pass `--yes` to skip the
confirmation prompt in a non-interactive shell (CI, scripts):

```bash
npm run seed -- --yes
```

##  Project Structure

```
freestyle-prompt/
├── public/                       # Favicon and redirects
├── src/
│   ├── App.jsx                   # Main React component with routing
│   ├── App.css                   # Shell, practice and account styles
│   ├── library.css               # Homepage, library, lesson and history layouts
│   ├── main.jsx                  # React entry point
│   └── index.css                 # Design tokens and shared components
├── server.js                     # Express backend server
├── seed.js                       # Database seeding script
├── index.html                    # HTML template
├── package.json                  # Dependencies and scripts
├── vite.config.js               # Vite configuration
├── .env                          # Environment variables (create this)
└── README.md                     # You are here!
```

##  Dance Prompts Included

Prompts are grouped by street and club style. Use the **Choose Your Style**
picker on the practice page to spin within a style. Picking a style also sets
the metronome tempo and cues that style's music mix.

### Hip-Hop
1. **Bounce & Rock** - The down bounce and the up rock, the engine of the style
2. **Party Dances** - Running Man, Roger Rabbit, Cabbage Patch, the Wop
3. **Groove & Swagger** - Weight, texture and attitude

### Krump
4. **The Four Elements** - Jabs, arm swings, chest pops, stomps
5. **Buck Hops & Power** - Travelling with force, building energy in waves
6. **Character & Labbing** - Finding your krump character deliberately

### House
7. **The Jack** - The pulse through the torso on the four-to-the-floor
8. **House Footwork** - Shuffles, heel-toes, loose legs
9. **Lofting & Floor** - Dropping in and rising without losing the pulse

### Waacking
10. **Arm Whips & Rotations** - Rotational arms from the shoulder socket
11. **Posing & Punchlines** - Hitting the accents with shapes
12. **Walks, Struts & Attitude** - Travelling with presence

Each prompt includes:
-  A style tag
-  Detailed description
-  3-4 practice tips
-  4 progressive drills
-  Resource links

##  Music Genres

- **Hip-Hop** - Hip-Hop Battle Mix: Final Round Energy Vol. 6 (TheSmallGmG)
- **Krump** - DJ Paust: Amp Up 2K26 Krump
- **House** - SonSuma's House Dance Battle & Trainings Mix Vol. 8
- **Waacking** - Waacking mixtape (yessyaa)

##  Database Schema

### Prompt Schema
```javascript
{
  style: String,           // 'Hip-Hop' | 'Krump' | 'House' | 'Waacking'
  label: String,           // e.g., "Bounce", "Waves"
  description: String,     // Brief description
  tips: [String],          // Array of practice tips
  drills: [{
    icon: String,          // Icon name from Lucide
    text: String           // Drill description
  }],
  links: [{
    title: String,         // Link title
    url: String            // YouTube/resource URL
  }],
  submittedBy: ObjectId,   // User who submitted
  status: String,          // 'private' (own account only), 'pending', 'approved', 'rejected'
  likes: Number,           // Like count
  views: Number,           // View count
  createdAt: Date
}
```

### User Schema
```javascript
{
  username: String,
  email: String,
  password: String,        // Hashed with bcryptjs
  isAdmin: Boolean,
  createdAt: Date
}
```

### Journal Entry Schema
```javascript
{
  user: ObjectId,          // Owner (always taken from the JWT, never the URL)
  date: String,            // 'YYYY-MM-DD' in the dancer's own timezone
  prompts: [ObjectId],     // Which prompts were trained
  notes: String,           // Freeform reflection
  durationMinutes: Number, // 0-1440
  energy: Number,          // 1-5, optional
  createdAt: Date,
  updatedAt: Date
}
```
`date` is a string rather than a `Date` on purpose: it anchors an entry to the
dancer's own calendar day. Storing a timestamp would let an evening session in a
negative-offset timezone roll over into tomorrow and break the streak count.
A unique index on `(user, date)` enforces one entry per dancer per day.

##  API Endpoints

### Public Endpoints
- `GET /api/prompts` - Get all approved prompts
- `GET /api/prompts?style=Krump` - Get approved prompts for one style
- `GET /api/videos?style=House` - Get inspired videos, optionally for one style
- `GET /api/library` - Admin edits to the move library, applied over the moves in `src/content`
- `GET /api/styles` - List the valid style names
- `GET /api/prompts?status=pending` - Get prompts by status (admin token required)
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Protected Endpoints (Requires JWT)
- `POST /api/prompts` - Submit a prompt; `visibility: "private"` saves it to your account, `"review"` (default) sends it for review
- `GET /api/me/prompts` - Your own saved and submitted prompts
- `DELETE /api/me/prompts/:id` - Delete one of your private prompts
- `POST /api/videos` - Add a video by YouTube link and style (admin); the title comes from YouTube's oEmbed
- `DELETE /api/videos/:id` - Remove a video (admin)
- `PUT /api/library/:styleId/:slug` - Create or change one move: `name`, `steps`, `videoUrl` (empty for no video), `hidden`, `order` (admin)
- `PUT /api/library/:styleId` - Save a style's move order: `{ order: [slug, ...] }` (admin)
- `DELETE /api/library/:styleId/:slug` - Undo every edit to a move; a move an admin added is deleted (admin)
- `PUT /api/prompts/:id` - Update prompt status
- `DELETE /api/prompts/:id` - Delete prompt
- `POST /api/users/:userId/favorites/:promptId` - Add to favorites
- `DELETE /api/users/:userId/favorites/:promptId` - Remove from favorites
- `GET /api/users/:userId/favorites` - Get user's favorites

### Journal Endpoints (Requires JWT, scoped to the logged-in user)
- `GET /api/journal` - List your journal entries, newest first
- `GET /api/journal/stats?today=YYYY-MM-DD` - Streak, total sessions, total minutes, most-trained prompt
- `GET /api/journal/:date` - Get your entry for one date (`YYYY-MM-DD`)
- `POST /api/journal` - Create or update your entry for a date
- `DELETE /api/journal/:id` - Delete one of your entries

### Admin Endpoints
- `GET /api/admin/stats` - Get platform statistics
- `GET /api/admin/users` - Get all users
- `GET /api/admin/prompts/all` - Get all prompts (any status)


```

##  Adding New Prompts



###  Through the Web Interface 
- Register/Login to the app
- Click "Submit Prompt" button
- Fill out the form with:
  - Label and description
  - Tips (add multiple)
  - Drills (with icon selection)
  - Resource links (YouTube videos, etc.)
- Submit for admin review
- Admin approves/rejects from the Admin Dashboard


For questions or feedback, reach out at marcobarot@gmail.com

---

**Happy Dancing!** 💃🕺✨
