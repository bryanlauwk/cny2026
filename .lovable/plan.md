

# 添加品牌白名单

## 修改内容

需要在两个文件中同步更新品牌关键词列表：

### 1. `supabase/functions/youtube-cny-songs/index.ts`（后端）

在 `BRAND_KEYWORDS` 中新增：

```typescript
const BRAND_KEYWORDS: Record<string, string> = {
  // ... 现有内容 ...
  
  // 本地艺人/品牌（补充繁体）
  "金爷爷": "金爷爷",
  "金爺爺": "金爷爷",  // 新增繁体
  "jin ye ye": "金爷爷",
  
  // 媒体/娱乐
  "astro": "Astro",
  
  // 咖啡/饮料（补充）
  "nescafe": "Nescafe",
  "雀巢咖啡": "Nescafe",
  
  // 物流/服务
  "lalamove": "Lalamove",
  "啦啦快送": "Lalamove",
};
```

### 2. `src/lib/sponsorDetector.ts`（前端备用）

同步更新前端的品牌检测逻辑，保持一致性。

---

## 新增关键词清单

| 品牌 | 关键词 |
|------|--------|
| 金爷爺 | `金爺爺`（繁体）|
| Astro | `astro` |
| Nescafe | `nescafe`, `雀巢咖啡` |
| Lalamove | `lalamove`, `啦啦快送` |

---

## 修改文件清单

| 文件 | 改动 |
|------|------|
| `supabase/functions/youtube-cny-songs/index.ts` | 在 BRAND_KEYWORDS 中新增 4 个品牌 |
| `src/lib/sponsorDetector.ts` | 同步更新品牌关键词 |

