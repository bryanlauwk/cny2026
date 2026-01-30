

# 优化理想型世界杯 - 过滤与选曲改进

## 问题分析

### 当前问题
1. **过滤不够严格** - 以下内容可能漏入比赛：
   - 台北最high新年城-2026跨年晚会
   - 浙江卫视、央视、北京广播电视等中国电视台
   - 新闻片段（如帮补农历新年斋戒月开销）
   - 贺岁歌合集/串烧

2. **选曲范围太窄** - 当前 `generateBracket` 只从前32/16首歌中选取，缺乏多样性

3. **缺少必选歌曲** - 3P 和 BBK 的《就是你》是马来西亚家喻户晓的新年歌，应确保参赛

---

## 解决方案

### 1. 增强前端过滤器

在 `WorldCup.tsx` 的 `filterValidSongs` 函数中增加更多排除规则：

| 类别 | 新增排除关键词 |
|------|---------------|
| 跨年晚会 | `最high`, `新年城` |
| 中国电视台 | `浙江卫视`, `北京广播`, `北京卫视`, `湖南卫视`, `东方卫视`, `江苏卫视` |
| 新闻片段 | `新闻`, `斋戒月`, `开销`, `news`, `报道`, `採访` |
| 合集内容 | `贺岁歌合集`, `合辑`, `精选`, `串烧` |

### 2. 优化选曲逻辑

修改 `generateBracket` 函数：
- 从前 **100首** 有效歌曲中随机抽取参赛选手
- 增加游戏多样性，避免每次都是相同的歌曲

### 3. 必选歌曲机制

创建必选歌曲列表，确保以下歌曲一定参赛：
- 3P & BBK -《就是你》(2026)

逻辑：
1. 先从歌曲池中找出必选歌曲
2. 从剩余歌曲中随机抽取补足名额
3. 打乱配对顺序

---

## 技术实现

### 修改文件

| 文件 | 改动 |
|------|------|
| `src/pages/WorldCup.tsx` | 增强过滤规则，增加更多排除模式 |
| `src/lib/worldCupUtils.ts` | 修改选曲逻辑：从前100随机抽取 + 必选歌曲机制 |

### 详细改动

#### `src/pages/WorldCup.tsx`

```typescript
function filterValidSongs(videos: YouTubeVideo[]): YouTubeVideo[] {
  const excludePatterns = [
    // 台湾/台北相关
    /台北/i, /台湾/i, /taiwan/i, /taipei/i,
    /最high/i, /新年城/i,
    
    // 跨年晚会/演唱会
    /跨年/i, /晚会/i, /演唱会/i, /countdown/i, /gala/i,
    
    // 中国电视台
    /春晚/i, /cctv/i, /央视/i,
    /浙江卫视/i, /北京广播/i, /北京卫视/i,
    /湖南卫视/i, /东方卫视/i, /江苏卫视/i,
    /卫视/i,
    
    // 新闻片段
    /新闻/i, /斋戒月/i, /开销/i, /news/i, /报道/i, /採访/i,
    
    // 合集/精选
    /贺岁歌合集/i, /精选/i, /合辑/i, /经典/i,
    /collection/i, /compilation/i, /best of/i, /greatest hits/i,
    
    // 非原创内容
    /串烧/i, /medley/i, /mix\b/i, /remix/i,
  ];

  return videos.filter(video => {
    const title = video.title;
    const channel = video.channelTitle;
    
    return !excludePatterns.some(pattern => 
      pattern.test(title) || pattern.test(channel)
    );
  });
}
```

#### `src/lib/worldCupUtils.ts`

```typescript
// 必选歌曲 - 马来西亚家喻户晓的新年歌
const MUST_INCLUDE_SONGS = [
  { keywords: ["就是你", "3p", "bbk"], year: "2026" },
];

// 从前100首随机抽取，确保必选歌曲参赛
export function generateBracket(videos: YouTubeVideo[], size: BracketSize): Match[] {
  // 扩大候选池至前100首
  const candidatePool = videos.slice(0, 100);
  
  if (candidatePool.length < size) {
    throw new Error(`Not enough videos. Need ${size}, got ${candidatePool.length}`);
  }

  // 1. 找出必选歌曲
  const mustInclude: YouTubeVideo[] = [];
  const remaining: YouTubeVideo[] = [];
  
  for (const video of candidatePool) {
    const titleLower = video.title.toLowerCase();
    const isMustInclude = MUST_INCLUDE_SONGS.some(song => 
      song.keywords.some(kw => titleLower.includes(kw.toLowerCase()))
    );
    
    if (isMustInclude && mustInclude.length < size) {
      mustInclude.push(video);
    } else {
      remaining.push(video);
    }
  }

  // 2. 从剩余歌曲中随机补足
  const shuffledRemaining = shuffleArray(remaining);
  const neededCount = size - mustInclude.length;
  const randomPicks = shuffledRemaining.slice(0, neededCount);

  // 3. 合并并打乱配对顺序
  const selectedVideos = shuffleArray([...mustInclude, ...randomPicks]);

  // 创建对阵表
  const matches: Match[] = [];
  const matchesInFirstRound = size / 2;

  for (let i = 0; i < matchesInFirstRound; i++) {
    matches.push({
      id: `r1-m${i + 1}`,
      round: 1,
      matchInRound: i + 1,
      song1: selectedVideos[i * 2],
      song2: selectedVideos[i * 2 + 1],
    });
  }

  return matches;
}
```

---

## 实现效果

1. **更干净的歌曲池**：排除所有非马来西亚原创内容
2. **更高多样性**：从前100首中随机抽取，每次游戏体验不同
3. **必选热门歌曲**：3P & BBK《就是你》确保参赛
4. **公平随机配对**：打乱顺序，避免种子选手提前相遇

