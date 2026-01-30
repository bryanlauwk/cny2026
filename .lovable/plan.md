
# 副标题更新 + 必选歌曲扩展 + 搜索优化

## 概述

本计划将：
1. 更新副标题为诗意的新版本
2. 新增两首必选歌曲（班兰华小《新年贺不玩》、培永《Money Happy 都拿拿》）
3. 扩展搜索查询以接近 400 首歌曲

---

## 1. 副标题更新

**文件**：`src/components/dashboard/DashboardHeader.tsx`

将第 42-44 行的副标题改为：

```
唐诗只有300首，但今年马来西亚的新年歌竟然有400首。谁是 2026 最火新年歌？
```

这个副标题既有趣味性又能突显马来西亚新年歌的数量之多。

---

## 2. 新增必选歌曲

**文件**：`src/lib/worldCupUtils.ts`

### 新增必选频道/关键词

| 必选项目 | 匹配方式 |
|---------|---------|
| 柔佛新山班兰华小《新年贺不玩》 | 频道名 + 标题关键词 |
| 培永《Money Happy 都拿拿》 | 频道名 + 标题关键词 |

**更新 `MUST_INCLUDE_CHANNELS`**：
```typescript
const MUST_INCLUDE_CHANNELS = [
  "threep", "3p", "three p",             // 3P
  "bbk", "bbk network",                   // BBK  
  "1119", "triple1nine", "triple one nine", // 1119 TRIPLE1NINE
  "班兰华小", "pandan primary",           // 柔佛新山班兰华小
  "培永", "pui yong",                     // 培永
];
```

**更新 `MUST_INCLUDE_KEYWORDS`**：
```typescript
const MUST_INCLUDE_KEYWORDS = [
  "就是你",          // 3P & BBK 2026 hit
  "新年贺不玩",      // 班兰华小 (Nonstop CNY)
  "nonstop cny",     // 班兰华小英文版
  "money happy",     // 培永
  "都拿拿",          // 培永
];
```

---

## 3. 搜索优化 - 接近 400 首歌

**文件**：`supabase/functions/youtube-cny-songs/index.ts`

### 3.1 扩展搜索查询

当前只有 20 个查询，需要扩展至约 40 个以覆盖更多歌曲：

| 新增类别 | 新增查询示例 |
|---------|-------------|
| 学校/机构 | `学校 新年歌 2026`, `华小 贺岁 2026` |
| 更多艺人 | `巧千金 新年歌 2026`, `MY Astro 群星 2026`, `庄群施 2026`, `钟盛忠 新年 2026` |
| 电台 | `988 新年 2026`, `OneGM 贺岁 2026` |
| 唱片公司 | `J-Musics 2026`, `Global Music 贺岁 2026` |
| 本地品牌合作 | `Yeo's CNY 2026`, `Petronas 新年 2026` |
| 地区搜索 | `Johor CNY song 2026`, `柔佛 新年歌 2026`, `槟城 贺岁 2026` |
| 2026专属 | `蛇年 新年歌 2026`, `Year of Snake CNY song Malaysia` |

### 3.2 增加分页深度

当前每个查询只搜索 2 页（最多 100 个结果），可增加至 3 页：

```typescript
const maxPages = 3;  // 从 2 增加到 3
```

### 3.3 放宽发布日期过滤

当前只搜索 `2025-10-01` 之后发布的视频。可调整为 `2025-09-01` 以捕获更早发布的预热歌曲：

```typescript
searchUrl.searchParams.set("publishedAfter", "2025-09-01T00:00:00Z");
```

### 3.4 扩展马来西亚频道白名单

新增更多已知的马来西亚新年歌频道：

```typescript
const malaysiaChannels = [
  // ... 现有频道
  // 学校/教育
  "华小", "华中", "华文学校", "sjkc", "primary school", "班兰",
  "新山", "johor bahru", "jb",
  
  // 更多艺人
  "培永", "pui yong", "amberair", "z-chen",
  
  // 更多唱片/媒体
  "j-musics", "one fm", "melody fm",
];
```

---

## 实现效果预期

| 指标 | 当前值 | 目标值 |
|-----|-------|-------|
| 搜索查询数 | 20 | 40+ |
| 分页深度 | 2 页 | 3 页 |
| 预期歌曲数 | ~200 | ~350-400 |

---

## 技术实现步骤

1. **更新副标题** - 修改 `DashboardHeader.tsx`
2. **扩展必选歌曲** - 修改 `worldCupUtils.ts` 的频道和关键词列表
3. **优化搜索** - 修改 `youtube-cny-songs/index.ts`：
   - 新增搜索查询
   - 增加分页深度
   - 放宽发布日期
   - 扩展频道白名单

---

## 修改文件清单

| 文件 | 改动描述 |
|------|---------|
| `src/components/dashboard/DashboardHeader.tsx` | 更新副标题文案 |
| `src/lib/worldCupUtils.ts` | 新增班兰华小和培永的必选规则 |
| `supabase/functions/youtube-cny-songs/index.ts` | 扩展搜索查询、增加分页、放宽日期、扩展白名单 |
