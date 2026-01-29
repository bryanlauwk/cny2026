
# 优化马来西亚新年歌搜索引擎

## 问题分析

### 当前过滤器的不足

**排除关键词太少**（第360-364行）：
```javascript
const excludeKeywords = [
  "fireworks", "countdown", "parade", "BBC", "NBC", "ABC", "CBS", "news", 
  "live stream", "London", "Beijing", "Sydney", "Times Square", "New York", 
  "celebration", "documentary", "vlog", "reaction", "tutorial", "cover by",
  "karaoke version", "instrumental"
];
```

缺少：
- 跨年晚会相关词汇
- 非马来西亚地区词汇（中国、台湾、香港、新加坡晚会）
- 品牌广告（Pizza Hut等）
- 重复歌曲检测

**包含关键词太宽松**（第368-372行）：
- 只要有中文字符就可能通过
- 没有严格要求马来西亚来源

---

## 优化方案

### 1. 扩充排除关键词

新增跨年晚会相关：
```
跨年, 晚会, 演唱会, 春晚, 春节联欢, 卫视, 湖南卫视, 浙江卫视, 
江苏卫视, 东方卫视, 北京卫视, CCTV, 央视, 直播, Live Concert,
Countdown Concert, New Year Eve, Gala
```

新增非马来西亚地区：
```
台湾, 香港, 新加坡晚会, Singapore Countdown, Hong Kong, Taiwan,
中国, 北京, 上海, 广州, 深圳
```

新增品牌广告：
```
Pizza Hut, McDonald, KFC, Shopee, Lazada, 广告, Advertisement, 
Commercial, Promo
```

新增低质量内容：
```
翻唱, 合辑, Compilation, Medley, Remix DJ, 抖音, TikTok, Shorts,
预告, Teaser, Behind the scenes, 幕后
```

### 2. 添加重复歌曲检测

基于标题相似度去重：
- 规范化标题（移除特殊字符、年份、版本号）
- 保留观看数最高的版本
- 例如："恭喜发财 2026" 和 "恭喜发财（2026版）" 视为重复

### 3. 强化马来西亚来源验证

必须满足以下条件之一：
- 频道名包含马来西亚关键词（Astro, 988, MY, Malaysia等）
- 标题明确标注"马来西亚"或"大马"
- 来自已知马来西亚厂牌频道（白名单）

### 4. 增加马来西亚频道白名单

已知可信频道：
```
Astro, MY Astro, 988, Melody FM, One FM, Global Music Malaysia,
南方唱片, 红人 Red People, M-Girls, 巧千金, 钟盛忠, 四叶草,
王雪晶, 小薇, 龚柯允, Nick钟盛忠, 阿牛, 八大巨星
```

---

## 实现细节

### 更新 `excludeKeywords` 数组

```typescript
const excludeKeywords = [
  // 跨年晚会
  "跨年", "晚会", "演唱会", "春晚", "春节联欢", "联欢晚会",
  "卫视", "湖南卫视", "浙江卫视", "江苏卫视", "东方卫视", "北京卫视",
  "CCTV", "央视", "直播", "live concert", "countdown concert", 
  "new year eve", "gala", "countdown party",
  
  // 非马来西亚地区
  "台湾", "香港", "singapore countdown", "hong kong", "taiwan",
  "中国春晚", "北京", "上海", "广州", "深圳",
  
  // 原有国际
  "fireworks", "parade", "BBC", "NBC", "ABC", "CBS", "news",
  "london", "beijing", "sydney", "times square", "new york",
  
  // 品牌广告
  "pizza hut", "mcdonald", "kfc", "shopee", "lazada", 
  "广告", "advertisement", "commercial", "promo",
  
  // 低质量内容
  "翻唱", "cover by", "合辑", "compilation", "medley", 
  "remix dj", "抖音", "tiktok", "shorts", "预告", "teaser",
  "behind the scenes", "幕后", "reaction", "tutorial",
  "karaoke", "instrumental", "伴奏", "ktv",
  
  // 其他
  "documentary", "vlog", "celebration"
];
```

### 添加马来西亚频道白名单

```typescript
const malaysiaChannels = [
  "astro", "my astro", "988", "melody", "one fm", 
  "global music malaysia", "南方唱片", "红人", "red people",
  "m-girls", "巧千金", "钟盛忠", "nick钟盛忠", "四叶草", "joyce chu",
  "王雪晶", "crystal ong", "小薇", "龚柯允", "阿牛", "黄一飞",
  "八大巨星", "3p", "nick chung", "stella chung"
];
```

### 添加标题去重函数

```typescript
function normalizeTitle(title: string): string {
  return title
    .toLowerCase()
    .replace(/[【】\[\]()（）《》\-–—]/g, " ")  // 移除括号
    .replace(/20\d{2}/g, "")                    // 移除年份
    .replace(/official\s*(mv|video|music video)/gi, "")
    .replace(/mv|m\/v/gi, "")
    .replace(/\s+/g, " ")
    .trim();
}

function deduplicateVideos(videos: YouTubeVideo[]): YouTubeVideo[] {
  const seen = new Map<string, YouTubeVideo>();
  
  for (const video of videos) {
    const normalized = normalizeTitle(video.title);
    const existing = seen.get(normalized);
    
    if (!existing || video.viewCount > existing.viewCount) {
      seen.set(normalized, video);
    }
  }
  
  return Array.from(seen.values());
}
```

### 强化过滤逻辑

```typescript
const filteredVideos = Array.from(allVideos.values()).filter(video => {
  const titleLower = video.title.toLowerCase();
  const channelLower = video.channelTitle.toLowerCase();
  
  // 1. 排除黑名单关键词
  if (excludeKeywords.some(kw => titleLower.includes(kw.toLowerCase()))) {
    return false;
  }
  
  // 2. 必须来自马来西亚来源
  const isFromMalaysia = 
    malaysiaChannels.some(ch => channelLower.includes(ch)) ||
    titleLower.includes("malaysia") ||
    titleLower.includes("马来西亚") ||
    titleLower.includes("大马");
  
  // 3. 必须是新年歌相关
  const isCNYSong = [
    "新年", "贺岁", "cny", "恭喜", "发财", "春节", "红包", "拜年"
  ].some(kw => titleLower.includes(kw.toLowerCase()));
  
  return isFromMalaysia && isCNYSong;
});

// 4. 去重
const uniqueVideos = deduplicateVideos(filteredVideos);
```

---

## 文件改动

| 文件 | 改动 |
|------|------|
| `supabase/functions/youtube-cny-songs/index.ts` | 更新过滤逻辑 |

---

## 预期效果

**排除内容**：
- 跨年晚会（湖南卫视跨年、CCTV春晚等）
- 非马来西亚新年歌（台湾、香港、中国大陆）
- 品牌广告（Pizza Hut新年广告等）
- 重复歌曲（保留观看数最高版本）
- 低质量内容（翻唱、合辑、预告等）

**保留内容**：
- 仅2026年马来西亚制作的新年歌
- 来自Astro、988等马来西亚频道
- 已知马来西亚新年歌手作品
