
# Improvements to CNY 2026 Song Tracker

## Overview
Four main improvements to make the tracker more accurate, functional, and visually appealing:
1. Better filtering for Malaysia-produced CNY songs only
2. Fix YouTube link opening issue
3. Remove refresh button and adjust to 6-hour auto-refresh
4. Whimsical design refresh (no emojis)

---

## 1. Backend: Improved Filtering Logic
**File:** `supabase/functions/youtube-cny-songs/index.ts`

Add keyword-based filtering to exclude irrelevant content:

**Exclusion Keywords** (titles containing these will be filtered out):
- "fireworks", "countdown", "parade", "BBC", "NBC", "news", "live stream"
- "London", "Beijing", "Sydney", "Times Square", "New York"

**Inclusion Requirement** (titles must contain at least one):
- Chinese characters (detect using regex)
- OR keywords: "CNY", "新年", "賀歲", "Malaysia", "大马", "马来西亚", "Astro", "988"

**Updated Search Queries** (more specific):
- Focus on Malaysian music channels and Chinese language terms
- Remove generic "chinese new year" queries that attract news content

---

## 2. Fix YouTube Link Issue
**File:** `src/components/dashboard/SongTable.tsx`

The current `window.open()` should work, but the preview iframe blocks external navigations. Change the link to open via an anchor tag with `target="_blank"` and `rel="noopener noreferrer"` instead of JavaScript click handler.

**Solution:** Wrap the row content in an anchor tag or use a dedicated "Watch" button that opens the link properly.

---

## 3. Remove Refresh Button + 6-Hour Auto-Refresh
**Files:** 
- `src/components/dashboard/DashboardHeader.tsx` - Remove button and simplify props
- `src/hooks/useYouTubeVideos.ts` - Change interval to 6 hours
- `src/pages/Index.tsx` - Remove refetch prop passing

**Changes:**
- Remove the refresh button entirely from the header
- Change `refetchInterval` from 10 minutes to 6 hours (21,600,000 ms)
- Update `staleTime` to 3 hours

---

## 4. Whimsical Design Refresh
**Files:**
- `src/index.css` - New color palette with soft, playful tones
- `src/components/dashboard/DashboardHeader.tsx` - Remove emoji, add decorative elements
- `src/pages/Index.tsx` - Add subtle background pattern or gradient

**Design Direction:**
- Soft warm gradient background (cream to light peach)
- Rounded corners and soft shadows
- Playful typography with slightly larger, friendlier fonts
- Decorative flourishes (CSS-based) instead of emojis
- Accent color: warm coral/terracotta for CNY feel without being garish

**Header Text Change:**
- From: "🐴 CNY 2026 Song Tracker"
- To: "CNY 2026 Song Tracker" with decorative underline or flourish

---

## Technical Implementation

### Edge Function Filter Logic
```text
const excludeKeywords = ["fireworks", "countdown", "parade", "BBC", "NBC", "news", "London", "Beijing", "Sydney"];
const includePatterns = [/[\u4e00-\u9fff]/, /CNY|Astro|988|Malaysia|大马/i];

// Filter videos after fetching
const filtered = videos.filter(video => {
  const title = video.title.toLowerCase();
  if (excludeKeywords.some(kw => title.includes(kw.toLowerCase()))) return false;
  return includePatterns.some(pattern => pattern.test(video.title));
});
```

### CSS Whimsical Additions
```text
- Background: linear-gradient(135deg, hsl(40, 30%, 97%) 0%, hsl(25, 40%, 95%) 100%)
- Card shadows: soft, warm-tinted (0 4px 20px rgba(200, 150, 100, 0.1))
- Border radius: increased to 12px for cards
- Typography: slightly increased letter-spacing for headings
```

---

## Files to Modify
1. `supabase/functions/youtube-cny-songs/index.ts` - Add filtering logic
2. `src/components/dashboard/SongTable.tsx` - Fix link opening
3. `src/components/dashboard/DashboardHeader.tsx` - Remove button, remove emoji
4. `src/hooks/useYouTubeVideos.ts` - 6-hour refresh interval
5. `src/pages/Index.tsx` - Simplified header props
6. `src/index.css` - Whimsical color palette
