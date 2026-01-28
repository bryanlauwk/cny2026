

# Malaysia CNY 2026 Song Tracker Dashboard 🐴🎵

A live-tracking web app to monitor and rank the hottest Chinese New Year 2026 songs from Malaysia.

---

## Core Features

### 1. Live Rankings Table
- **Sortable table** displaying all discovered CNY 2026 songs
- Columns: Rank, Thumbnail, Song Title, Artist/Channel, Views, Likes, Comments
- Visual indicators for rank changes (↑ ↓ -)
- Click any row to watch the video (opens YouTube)

### 2. Auto-Discovery Engine
- Automatically searches YouTube for Malaysian CNY 2026 songs
- Search queries: "CNY 2026 Malaysia", "新年歌 2026 马来西亚", "賀歲歌曲 2026"
- Filters to show only videos uploaded in 2025-2026
- Discovers songs from 3P, BBK, Astro, and other Malaysian artists

### 3. Real-Time Stats
- View count with formatted numbers (e.g., 1.2M views)
- Like count
- Comment count
- Auto-refresh every 10 minutes to keep rankings current
- "Last updated" timestamp displayed

### 4. Dashboard Header
- Clean title: "🐴 CNY 2026 Song Tracker"
- Subtitle: "Year of the Horse - Live Rankings"
- Total videos tracked count
- Manual refresh button

---

## Design Style
- **Modern minimal** aesthetic
- Clean white background with subtle shadows
- Typography-focused with good spacing
- Responsive layout (works on mobile and desktop)

---

## Technical Requirements
- **YouTube Data API** integration for fetching video statistics
- **Backend** (Lovable Cloud) to securely handle API calls
- You'll need to provide a YouTube API key (free to obtain from Google Cloud Console)

