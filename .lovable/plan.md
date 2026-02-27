

# 冻结排行榜 — 停止更新，保留浏览

## 背景

农历新年已结束，排行榜数据不再需要每日更新。需要：
1. 停止每日自动刷新（cron job）
2. 将最后更新日期设为 2026年3月1日
3. Edge Function 改为直接返回缓存数据（不再调用 YouTube API）
4. 页面显示绝对日期而非相对时间

---

## 修改内容

### 1. 停止 cron 定时任务

通过 SQL 取消 `refresh-cny-songs-daily` 定时任务，不再每天凌晨调用 Edge Function。

```sql
SELECT cron.unschedule('refresh-cny-songs-daily');
```

### 2. 更新数据库最后更新时间

将 `cache_metadata` 中的 `last_updated` 设为 2026-03-01。

```sql
UPDATE cache_metadata SET last_updated = '2026-03-01T00:00:00+08:00' WHERE id = 'cny_songs';
```

### 3. 简化 Edge Function（只返回缓存）

修改 `supabase/functions/youtube-cny-songs/index.ts`：将 `serve` 处理函数简化为直接调用 `fetchFromCache()` 返回数据，不再执行 YouTube API 搜索。保留 `fetchFromCache` 和 `detectSponsors` 等辅助函数。

### 4. 显示绝对日期

**`src/lib/formatters.ts`** — 添加绝对日期格式化函数：

```typescript
export function formatDateFull(dateString: string): string {
  return new Date(dateString).toLocaleDateString("zh-MY", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}
```

**`src/components/dashboard/DashboardHeader.tsx`** — 将 `formatTimeAgo` 改为 `formatDateFull`，标签从"上次更新"改为"最后更新"。

---

## 文件修改清单

| 文件 | 操作 | 说明 |
|------|------|------|
| 数据库 cron job | 删除 | 取消每日定时刷新 |
| 数据库 cache_metadata | 更新 | 设置 last_updated 为 3月1日 |
| `supabase/functions/youtube-cny-songs/index.ts` | 简化 | 只返回缓存数据 |
| `src/lib/formatters.ts` | 添加 | `formatDateFull` 函数 |
| `src/components/dashboard/DashboardHeader.tsx` | 修改 | 显示绝对日期 |

## 预期效果

- 页面显示 "最后更新：2026年3月1日"
- 排行榜数据保持冻结，用户仍可正常浏览
- 不再消耗 YouTube API 配额
