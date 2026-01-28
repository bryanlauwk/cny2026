
# Filter 2026-Only Songs + Add Sorting Controls

## Overview
Two enhancements to the CNY Song Tracker:
1. Filter backend to only return songs released in 2026
2. Add clickable column headers to sort by Views, Likes, or Comments

---

## Changes Required

### 1. Backend: Update Date Filter
**File:** `supabase/functions/youtube-cny-songs/index.ts`

Change the `publishedAfter` parameter from `2025-01-01` to `2026-01-01`:
- Current: `publishedAfter: "2025-01-01T00:00:00Z"`
- New: `publishedAfter: "2026-01-01T00:00:00Z"`

This ensures only videos uploaded from January 1, 2026 onwards are discovered.

---

### 2. Frontend: Add Sortable Columns
**File:** `src/components/dashboard/SongTable.tsx`

Add interactive sorting to the table:

- **Sort State**: Track which column is active (`views` | `likes` | `comments`) and direction (`asc` | `desc`)
- **Clickable Headers**: Make Views, Likes, Comments columns clickable with hover effect
- **Sort Indicator**: Show arrow icon (↑/↓) on the active sort column
- **Sort Logic**: Sort the videos array client-side based on selected column

**User Experience:**
- Click a column header to sort by that metric (descending first)
- Click again to toggle ascending/descending
- Visual feedback shows which column is actively sorted

---

## Technical Details

### SongTable Component Changes
```text
- Add useState for sortField and sortDirection
- Create sortedVideos using useMemo to sort based on state
- Add onClick handlers to TableHead components
- Add ChevronUp/ChevronDown icons from lucide-react
- Style active header with different color/weight
```

### Default Behavior
- Initial sort: Views (descending) - highest views first
- Maintains current ranking display with dynamic re-ranking on sort change
