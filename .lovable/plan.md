

# 添加更多马来西亚品牌关键词

## 概述

在品牌检测系统中新增以下马来西亚知名品牌：
- **Shopee** - 电商平台
- **Pizza Hut** - 餐饮连锁
- **Aiken** - 本地护肤品牌
- **金爷爷** - 本地艺人/品牌

---

## 注意事项

目前 `excludeKeywords` 中包含了 `"pizza hut"` 和 `"shopee"`，这些是用来过滤广告视频的。如果要检测这些品牌赞助的新年歌曲（而非纯广告），需要从排除列表中移除它们。

---

## 修改内容

### 1. 前端品牌检测工具

**文件**：`src/lib/sponsorDetector.ts`

在 `BRAND_KEYWORDS` 中新增：

```typescript
// 电商
"shopee": "Shopee",

// 餐饮
"pizza hut": "Pizza Hut",
"pizzahut": "Pizza Hut",

// 护肤/美容
"aiken": "Aiken",

// 本地艺人/品牌
"金爷爷": "金爷爷",
"jin ye ye": "金爷爷",
```

### 2. 后端 Edge Function

**文件**：`supabase/functions/youtube-cny-songs/index.ts`

同样在 `BRAND_KEYWORDS` 中添加相同的品牌关键词。

### 3. 调整排除列表（可选）

如果希望保留 Shopee 和 Pizza Hut 赞助的新年歌曲 MV，需要从 `excludeKeywords` 中移除这两个关键词。

---

## 修改文件清单

| 文件 | 改动 |
|------|------|
| `src/lib/sponsorDetector.ts` | 添加 Shopee, Pizza Hut, Aiken, 金爷爷 品牌关键词 |
| `supabase/functions/youtube-cny-songs/index.ts` | 同步添加品牌关键词，并从 excludeKeywords 移除相关项 |

