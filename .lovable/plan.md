

# 后台定时更新方案

## 配额分析

| 资源 | 数量 | 消耗 |
|------|------|------|
| 搜索查询 | 58 个 | 每个 100 单位 |
| 每查询页数 | 3 页 | - |
| 视频统计请求 | ~400 次 | 每个 1 单位 |
| **单次完整刷新** | - | **约 17,400+ 单位** |

**YouTube API 每日配额：10,000 单位**

---

## 建议方案：每 24 小时刷新一次

由于单次刷新已超出每日配额，建议：

1. **刷新频率**：每 24 小时（凌晨 4:00 马来西亚时间）
2. **配额策略**：减少搜索页数从 3 页降至 1 页，降低消耗至 ~6,000 单位

---

## 技术实现

### 第一步：启用 pg_cron 扩展

在数据库中启用定时任务功能。

```sql
CREATE EXTENSION IF NOT EXISTS pg_cron;
CREATE EXTENSION IF NOT EXISTS pg_net;
```

### 第二步：创建定时任务

设置每日凌晨 4:00（马来西亚时间 UTC+8，即 UTC 20:00）自动调用 Edge Function。

```sql
SELECT cron.schedule(
  'refresh-cny-songs-daily',
  '0 20 * * *',
  $$
  SELECT net.http_post(
    url := 'https://hedyxxevecyrbvecjmum.supabase.co/functions/v1/youtube-cny-songs',
    headers := '{"Content-Type": "application/json", "Authorization": "Bearer <ANON_KEY>"}'::jsonb,
    body := '{"source": "cron"}'::jsonb
  ) AS request_id;
  $$
);
```

### 第三步：优化搜索页数

修改 Edge Function，将 `maxPages` 从 3 降至 1，减少 API 消耗：

```typescript
// supabase/functions/youtube-cny-songs/index.ts
const maxPages = 1; // 从 3 改为 1
```

---

## 可选方案对比

| 方案 | 频率 | 优点 | 缺点 |
|------|------|------|------|
| 每 24 小时 | 1次/天 | 配额安全 | 数据更新较慢 |
| 每 12 小时 + 减少查询 | 2次/天 | 更及时 | 需大幅减少搜索词 |
| 手动触发 | 按需 | 完全控制 | 需人工干预 |

---

## 修改文件清单

| 文件 | 改动 |
|------|------|
| 数据库 | 启用 `pg_cron` 和 `pg_net` 扩展 |
| 数据库 | 创建定时任务 `refresh-cny-songs-daily` |
| `supabase/functions/youtube-cny-songs/index.ts` | 将 `maxPages` 从 3 改为 1 |

---

## 附加建议

1. **添加手动刷新按钮**：让管理员可随时触发更新
2. **配额监控**：记录每次 API 调用的配额消耗
3. **分批执行**：将 58 个查询分成多批，错开时间执行

