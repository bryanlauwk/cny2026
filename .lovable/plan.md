
# Chinese Translation, Subtitle & Trend Indicators

## Overview
This plan implements three features:
1. **Chinese language as default** - Translate all UI text to Chinese
2. **Informative subtitle** - Add description about YouTube-based Malaysian CNY 2026 rankings
3. **Dynamic trend indicators** - Show rank changes (up/down/new) for each song

---

## 1. Chinese Language Translation

### Files to Update

**DashboardHeader.tsx**
| English | Chinese |
|---------|---------|
| CNY 2026 Song Tracker | 2026新年歌排行榜 |
| Year of the Horse — Live Rankings | 蛇年 — 即时排名 |
| X videos tracked | 已追踪 X 首歌曲 |
| Cached | 已缓存 |
| Updated X ago | X前更新 |
| (from cache) | (来自缓存) |

**SongTable.tsx**
| English | Chinese |
|---------|---------|
| Sort by: | 排序: |
| Views | 观看次数 |
| Likes | 点赞数 |
| Comments | 评论数 |
| Showing X-Y of Z | 显示 X-Y 共 Z |
| Per page: | 每页: |
| First | 首页 |
| Last | 末页 |
| of | / |
| X per page | 每页 X 条 |

**Index.tsx**
| English | Chinese |
|---------|---------|
| No CNY 2026 songs found yet... | 暂无2026新年歌曲，请稍后再来！ |

**ErrorState.tsx / LoadingState.tsx**
- Translate any visible English text to Chinese

---

## 2. Add Subtitle with Context

### Location
In `DashboardHeader.tsx`, below the title and above the stats.

### Content (Chinese)
```
排名依据 YouTube 2026年马来西亚新年歌曲的观看数据
```
Translation: "Rankings based on YouTube view data for Malaysian CNY songs in 2026"

### Design
- Smaller text size (text-sm)
- Muted color for secondary information
- Optional YouTube icon for visual context

---

## 3. Dynamic Trend Indicators

### How Trends Work
To track rank changes, we need to store the previous ranking position for each song and compare it with the current position.

### Database Changes
Add a new column to `cny_songs` table:
- `previous_rank` (INTEGER, nullable) - Stores the song's rank from the last update

### Edge Function Logic
1. Before updating songs, capture current ranks from database
2. After fetching new data, calculate new ranks based on view counts
3. Compare new rank vs previous rank:
   - **Trend Up** (green arrow): New rank < Previous rank
   - **Trend Down** (red arrow): New rank > Previous rank  
   - **New** (sparkle): No previous rank (newly added song)
   - **No change** (dash): Same rank
4. Store rank change info in response

### API Response Enhancement
```typescript
interface YouTubeVideo {
  // ... existing fields
  rankChange?: number; // positive = moved up, negative = moved down, 0 = same, null = new
}
```

### UI Display
| Trend | Visual |
|-------|--------|
| Moved up by X | Green up arrow with "+X" |
| Moved down by X | Red down arrow with "-X" |
| New entry | Yellow sparkle icon with "新" badge |
| No change | Gray dash |

### Placement
- **Desktop**: New column after rank number, before thumbnail
- **Mobile**: Badge overlay on rank circle or below rank

---

## Implementation Steps

### Step 1: Database Migration
Add `previous_rank` column to `cny_songs` table for tracking historical position.

### Step 2: Update Edge Function
Modify `youtube-cny-songs/index.ts`:
- Fetch current ranks before updating
- Calculate rank changes after sorting
- Save new ranks to `previous_rank`
- Include `rankChange` in response

### Step 3: Update Frontend Types
Extend `YouTubeVideo` interface in `useYouTubeVideos.ts` with `rankChange` field.

### Step 4: Translate UI Components
Update all text in:
- `DashboardHeader.tsx` - Title, subtitle, stats
- `SongTable.tsx` - All labels, pagination
- `Index.tsx` - Empty state message
- `LoadingState.tsx` - Loading message
- `ErrorState.tsx` - Error message

### Step 5: Add Trend Indicator Component
Create a `TrendIndicator` component displaying:
- Up arrow (TrendingUp icon) in green
- Down arrow (TrendingDown icon) in red  
- New badge (Sparkles icon) in yellow
- Dash (Minus icon) for unchanged

### Step 6: Integrate Trend Display
- Desktop table: Add trend column
- Mobile cards: Add trend badge near rank

---

## Technical Details

### New Database Column
```sql
ALTER TABLE cny_songs ADD COLUMN previous_rank INTEGER;
```

### Trend Calculation Logic
```typescript
// In edge function
const calculateRankChange = (currentRank: number, previousRank: number | null) => {
  if (previousRank === null) return null; // New song
  return previousRank - currentRank; // Positive = improved, Negative = dropped
};
```

### Trend Display Component
```typescript
// Green up arrow for positive change
// Red down arrow for negative change
// Yellow sparkle for new entries
// Gray dash for no change
```

---

## Visual Preview

### Desktop Header
```
┌─────────────────────────────────────────────────────────────────┐
│  2026新年歌排行榜                          已追踪 164 首歌曲    │
│  蛇年 — 即时排名                           2小时前更新          │
│  排名依据 YouTube 2026年马来西亚新年歌曲的观看数据              │
└─────────────────────────────────────────────────────────────────┘
```

### Desktop Table Row
```
┌───────┬───────┬──────────────┬─────────────────────┬─────────┐
│ 排名  │ 趋势  │   缩略图     │      歌曲名称       │ 观看次数│
├───────┼───────┼──────────────┼─────────────────────┼─────────┤
│   1   │  ▲+3  │   [image]    │  恭喜发财 2026     │  1.2M   │
│   2   │  ▼-1  │   [image]    │  新年快乐          │  980K   │
│   3   │  新   │   [image]    │  财神到            │  750K   │
└───────┴───────┴──────────────┴─────────────────────┴─────────┘
```

### Mobile Card
```
┌───────────────────────────────────────┐
│  ① ▲+2   [thumb]   恭喜发财 2026    ▶ │
│                    Astro              │
├───────────────────────────────────────┤
│   👁 1.2M    👍 50K    💬 2.3K        │
└───────────────────────────────────────┘
```
