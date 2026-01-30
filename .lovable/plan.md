


# 过滤非马来西亚跨年晚会影片

## 问题分析

视频 "臺北最High新年城-2026跨年晚會" 未被过滤，原因是：
- 当前排除列表使用简体"台北"，但该视频使用繁体"臺北"
- 需要补充更多台湾/中国地区的繁简体关键词

---

## 修改内容

### 文件：`supabase/functions/youtube-cny-songs/index.ts`

在 `excludeKeywords` 列表中新增以下关键词：

```typescript
const excludeKeywords = [
  // 跨年晚会
  "跨年", "晚会", "演唱会", "春晚", "春节联欢", "联欢晚会",
  "卫视", "湖南卫视", "浙江卫视", "江苏卫视", "东方卫视", "北京卫视",
  "cctv", "央视", "直播", "live concert", "countdown concert", 
  "new year eve", "gala", "countdown party",
  "新年城",  // 新增：过滤台北新年城等活动
  
  // 非马来西亚地区（繁简体）
  "台湾", "臺灣", "台北", "臺北",  // 新增繁体
  "香港", "singapore countdown", "hong kong", "taiwan", "taipei",
  "中国春晚", "北京", "上海", "广州", "深圳",
  "浙江", "江苏", "湖南", "四川", "山东",  // 新增：更多中国省份
  
  // ... 其他保持不变
];
```

### 新增关键词清单

| 类别 | 新增关键词 |
|------|-----------|
| 台湾繁体 | `臺灣`, `臺北`, `taipei` |
| 活动名称 | `新年城` |
| 中国省份 | `浙江`, `江苏`, `湖南`, `四川`, `山东` |

---

## 修改文件清单

| 文件 | 改动 |
|------|------|
| `supabase/functions/youtube-cny-songs/index.ts` | 在 excludeKeywords 中新增繁体字及更多地区关键词 |


