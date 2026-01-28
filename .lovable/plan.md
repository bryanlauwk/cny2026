
# Database Caching for CNY Songs

## Problem
When the YouTube API quota is exceeded, the page displays an error state instead of showing the previously fetched songs. This results in a blank/error page for users until the quota resets.

## Solution
Implement database caching so that successful API responses are stored and served as a fallback when the YouTube API is unavailable.

---

## Architecture Overview

```text
┌─────────────┐     ┌──────────────────┐     ┌─────────────────┐
│   Frontend  │────▶│  Edge Function   │────▶│  YouTube API    │
│             │     │                  │     │                 │
└─────────────┘     └────────┬─────────┘     └─────────────────┘
                             │                        │
                             │  On Success:           │
                             │  Save to DB            │
                             ▼                        │
                    ┌──────────────────┐              │
                    │  Database Cache  │◀─────────────┘
                    │  (cny_songs +    │   On Failure:
                    │   cache_metadata)│   Return cached data
                    └──────────────────┘
```

---

## Database Changes

### Table 1: `cny_songs`
Stores individual video data for the song rankings.

| Column | Type | Description |
|--------|------|-------------|
| id | TEXT (PK) | YouTube video ID |
| title | TEXT | Video title |
| channel_title | TEXT | Channel name |
| thumbnail | TEXT | Thumbnail URL |
| published_at | TIMESTAMPTZ | Video publish date |
| view_count | BIGINT | Number of views |
| like_count | BIGINT | Number of likes |
| comment_count | BIGINT | Number of comments |
| updated_at | TIMESTAMPTZ | Last update timestamp |

### Table 2: `cache_metadata`
Tracks when the cache was last successfully updated.

| Column | Type | Description |
|--------|------|-------------|
| id | TEXT (PK) | Cache identifier (e.g., "cny_songs") |
| last_updated | TIMESTAMPTZ | Last successful update time |

### RLS Policies
- Enable public read access (no authentication required for viewing)
- No insert/update/delete from client (only edge function writes)

---

## Edge Function Changes

Update `supabase/functions/youtube-cny-songs/index.ts`:

1. **On successful YouTube API response:**
   - Upsert all videos to `cny_songs` table
   - Update `cache_metadata` with current timestamp
   - Return fresh data to client

2. **On YouTube API failure (quota exceeded):**
   - Fetch cached data from `cny_songs` table
   - Return cached data with `lastUpdated` from `cache_metadata`
   - Include a flag indicating data is from cache

3. **Response structure:**
```typescript
{
  videos: [...],
  lastUpdated: "2026-01-28T...",
  totalVideos: 164,
  fromCache: boolean  // New field to indicate if data is cached
}
```

---

## Frontend Changes

### File: `src/hooks/useYouTubeVideos.ts`
- Add `fromCache` to the response interface
- No other changes needed (caching is handled server-side)

### File: `src/components/dashboard/DashboardHeader.tsx`
- Display an indicator when showing cached data
- Show "Last updated X hours ago (cached)" when `fromCache` is true

---

## Implementation Steps

1. Create database migration with `cny_songs` and `cache_metadata` tables
2. Add RLS policies for public read access
3. Update edge function to:
   - Save successful responses to database
   - Fall back to cached data on API failures
4. Update frontend to display cache status indicator

---

## Benefits

- **No more blank pages** - Users always see the last successful ranking
- **Graceful degradation** - API quota limits don't break the user experience
- **Clear communication** - Users see when they're viewing cached data
- **Efficient** - Database caching reduces redundant API calls
