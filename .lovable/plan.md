

# YouTube API Quota Optimization Plan

## Current Quota Consumption Analysis

### API Cost Breakdown (per YouTube Data API v3)

| API Call | Cost per Call | Calls per Refresh |
|----------|---------------|-------------------|
| search.list | 100 units | 40 calls (20 queries x 2 pages) |
| videos.list (statistics) | 1 unit | 40 calls (one per page) |

### Total Cost Per Full Refresh
```text
Search calls:     20 queries x 2 pages x 100 units = 4,000 units
Statistics calls: 20 queries x 2 pages x 1 unit   =    40 units
────────────────────────────────────────────────────────────────
Total per refresh:                                  4,040 units
```

---

## Refresh Interval Options

| Refresh Interval | Refreshes/Day | Daily Usage | Buffer | Recommendation |
|------------------|---------------|-------------|--------|----------------|
| Every 3 hours    | 8             | 32,320 units| None   | Not viable |
| Every 6 hours    | 4             | 16,160 units| None   | Not viable |
| Every 8 hours    | 3             | 12,120 units| None   | Risky |
| Every 12 hours   | 2             | 8,080 units | ~20%   | Safe choice |
| Every 24 hours   | 1             | 4,040 units | ~60%   | Most conservative |

---

## Recommended Configuration

### Option A: Safe and Functional (Recommended)
**Refresh every 12 hours**
- 2 refreshes per day = 8,080 units
- Leaves ~1,920 units buffer for edge cases
- Rankings update twice daily (morning and evening in Malaysia time)

### Option B: Conservative
**Refresh every 24 hours**  
- 1 refresh per day = 4,040 units
- Maximum buffer for quota safety
- Rankings update once daily

---

## Technical Changes Required

### File: `src/hooks/useYouTubeVideos.ts`

Update the refresh interval from 6 hours to 12 hours:

```text
Current:  refetchInterval: 6 * 60 * 60 * 1000  (6 hours)
Updated:  refetchInterval: 12 * 60 * 60 * 1000 (12 hours)

Current:  staleTime: 3 * 60 * 60 * 1000  (3 hours)
Updated:  staleTime: 6 * 60 * 60 * 1000  (6 hours)
```

---

## Alternative: Reduce Quota Usage

If you prefer more frequent updates (e.g., every 8 hours), we can reduce quota consumption by:

1. **Reduce pagination to 1 page per query** (50 results instead of 100)
   - Cuts search costs in half: 2,000 units instead of 4,000
   - Total per refresh: ~2,040 units
   - Allows 4 refreshes/day (every 6 hours)

2. **Reduce to 15 high-priority queries** (instead of 20)
   - Focus on the most productive searches
   - Further reduces costs

---

## Summary

| Approach | Refresh Interval | Pages/Query | Queries | Cost/Refresh | Daily Usage |
|----------|------------------|-------------|---------|--------------|-------------|
| Current  | 6 hours          | 2           | 20      | 4,040        | 16,160 (over quota) |
| Option A | 12 hours         | 2           | 20      | 4,040        | 8,080 (safe) |
| Option B | 6 hours          | 1           | 20      | 2,040        | 8,160 (safe) |

**My recommendation: Option A (12-hour refresh)** provides the best balance of comprehensive coverage (300-400 songs) while staying safely within the daily quota.

