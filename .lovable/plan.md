

# 理想型世界杯 - 只使用前32首歌

## 问题分析

当前实现存在两个问题：

1. **随机选择问题**：`generateBracket` 函数使用 `shuffleArray(videos).slice(0, size)`，会从整个歌曲库中随机选取，而不是使用排名最高的歌曲

2. **过滤不够严格**：虽然后端已有过滤逻辑，但仍可能有不相关内容漏入，如：
   - 台北跨年晚会
   - 春节音乐精选/合辑
   - 经典新年歌汇编
   - 其他非马来西亚2026新年歌

---

## 解决方案

### 1. 使用排名前32首歌曲

修改 `worldCupUtils.ts` 的 `generateBracket` 函数：
- 先取前32首歌曲（按观看数排序，API已排好序）
- 再进行随机配对（打乱对阵顺序，但不改变参赛歌曲池）

### 2. 增加前端过滤层

在 `WorldCup.tsx` 页面增加额外过滤，确保排除：
- 台北/台湾相关内容
- 跨年晚会/演唱会
- 精选/合辑/经典歌曲集
- 非马来西亚来源

---

## 技术实现

### 修改文件

| 文件 | 改动 |
|------|------|
| `src/lib/worldCupUtils.ts` | 修改 `generateBracket`，使用前N首而非随机N首 |
| `src/pages/WorldCup.tsx` | 新增前端过滤函数，确保只使用纯正马来西亚2026新年歌 |

### 详细改动

#### `worldCupUtils.ts`

```typescript
export function generateBracket(videos: YouTubeVideo[], size: BracketSize): Match[] {
  if (videos.length < size) {
    throw new Error(`Not enough videos. Need ${size}, got ${videos.length}`);
  }

  // 使用前N首歌曲（已按观看数排序）
  const topVideos = videos.slice(0, size);
  
  // 只打乱配对顺序，确保使用的是排名最高的歌曲
  const shuffled = shuffleArray(topVideos);
  
  // ... 其余逻辑不变
}
```

#### `WorldCup.tsx`

新增过滤函数：

```typescript
function filterValidSongs(videos: YouTubeVideo[]): YouTubeVideo[] {
  const excludePatterns = [
    // 台湾/台北相关
    /台北/i, /台湾/i, /taiwan/i, /taipei/i,
    
    // 跨年晚会/演唱会
    /跨年/i, /晚会/i, /演唱会/i, /countdown/i, /gala/i,
    
    // 合辑/精选
    /精选/i, /合辑/i, /经典/i, /collection/i, /compilation/i,
    /best of/i, /greatest hits/i,
    
    // 非原创内容
    /串烧/i, /medley/i, /mix/i, /remix/i,
    
    // 中国大陆春晚
    /春晚/i, /cctv/i, /央视/i, /卫视/i,
  ];

  return videos.filter(video => {
    const title = video.title.toLowerCase();
    const channel = video.channelTitle.toLowerCase();
    
    // 排除匹配任何排除模式的歌曲
    return !excludePatterns.some(pattern => 
      pattern.test(title) || pattern.test(channel)
    );
  });
}
```

使用过滤后的歌曲：

```typescript
const videos = data?.videos || [];
const validVideos = filterValidSongs(videos);
const hasEnoughSongs = validVideos.length >= 16;
```

---

## 实现效果

1. **使用排名最高的歌曲**：32强赛使用观看数前32的歌曲，16强赛使用前16
2. **双重过滤保障**：
   - 后端 Edge Function 已有过滤
   - 前端增加额外过滤层，确保漏网之鱼被拦截
3. **随机性保留**：配对顺序仍然随机，保持游戏趣味性

