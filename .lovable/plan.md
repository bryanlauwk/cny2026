

# 添加赞助/品牌列

## 概述

在歌曲排行表中新增一列显示赞助商或相关品牌名称（如 ZUS, Loong Kee, Watson, 亚发白咖啡等）。

---

## 方案分析

由于品牌赞助信息**无法从 YouTube API 自动获取**，需要选择一种方式来管理这些数据：

| 方案 | 优点 | 缺点 |
|-----|-----|-----|
| **A. 前端硬编码映射表** | 简单快速，无需改动后端 | 需手动维护，新歌需更新代码 |
| **B. 数据库新增字段** | 数据集中管理，可持久化 | 需手动填充数据 |
| **C. 基于关键词自动检测** | 自动化程度高 | 可能有误判，不够精准 |

### 推荐方案：A + C 组合

1. **自动检测**：从视频标题/频道名中检测常见品牌关键词
2. **手动映射**：为已知的热门视频建立精确的品牌映射表

---

## 技术实现

### 1. 扩展数据类型

**文件**：`src/hooks/useYouTubeVideos.ts`

```typescript
export interface YouTubeVideo {
  // ... 现有字段
  sponsors?: string[];  // 新增：赞助品牌列表
}
```

### 2. 创建品牌检测工具函数

**新文件**：`src/lib/sponsorDetector.ts`

```typescript
// 品牌关键词映射
const BRAND_KEYWORDS: Record<string, string> = {
  // 咖啡/饮料
  "zus": "ZUS Coffee",
  "zus coffee": "ZUS Coffee",
  "亚发": "亚发白咖啡",
  "ah huat": "亚发白咖啡",
  "old town": "Old Town",
  "益昌": "益昌老街",
  
  // 食品
  "loong kee": "Loong Kee",
  "龙记": "Loong Kee",
  "mamee": "Mamee",
  "maggi": "Maggi",
  "gardenia": "Gardenia",
  
  // 零售
  "watson": "Watsons",
  "watsons": "Watsons",
  "guardian": "Guardian",
  "aeon": "AEON",
  "mr diy": "MR DIY",
  
  // 银行/金融
  "maybank": "Maybank",
  "public bank": "Public Bank",
  "cimb": "CIMB",
  "rhb": "RHB",
  
  // 电信
  "maxis": "Maxis",
  "celcom": "Celcom",
  "digi": "Digi",
  "unifi": "Unifi",
  
  // 其他
  "petronas": "Petronas",
  "yeo's": "Yeo's",
  "f&n": "F&N",
  "dutch lady": "Dutch Lady",
};

// 已知视频的精确品牌映射（videoId -> brands）
const KNOWN_SPONSORS: Record<string, string[]> = {
  // 示例：可根据实际情况添加
  // "dQw4w9WgXcQ": ["ZUS Coffee", "Maybank"],
};

export function detectSponsors(
  videoId: string, 
  title: string, 
  channelTitle: string
): string[] {
  // 先检查精确映射
  if (KNOWN_SPONSORS[videoId]) {
    return KNOWN_SPONSORS[videoId];
  }
  
  // 自动检测
  const searchText = `${title} ${channelTitle}`.toLowerCase();
  const detected = new Set<string>();
  
  for (const [keyword, brand] of Object.entries(BRAND_KEYWORDS)) {
    if (searchText.includes(keyword.toLowerCase())) {
      detected.add(brand);
    }
  }
  
  return Array.from(detected);
}
```

### 3. 在 Edge Function 中应用检测

**文件**：`supabase/functions/youtube-cny-songs/index.ts`

在返回视频数据时，为每个视频添加 `sponsors` 字段：

```typescript
const videos = (songs || []).map((s, index) => ({
  // ... 现有字段
  sponsors: detectSponsors(s.id, s.title, s.channel_title),
}));
```

### 4. 更新表格 UI

**文件**：`src/components/dashboard/SongTable.tsx`

#### 桌面端 - 新增表头和列

在"歌曲"列之后、"观看"列之前添加"品牌"列：

```tsx
<TableHead className="w-28 text-xs uppercase tracking-wider font-normal text-muted-foreground">
  品牌
</TableHead>
```

#### 桌面端 - 新增数据列

```tsx
<TableCell>
  {video.sponsors && video.sponsors.length > 0 ? (
    <div className="flex flex-wrap gap-1">
      {video.sponsors.map(brand => (
        <span 
          key={brand}
          className="inline-block px-2 py-0.5 text-xs bg-accent rounded-full text-muted-foreground"
        >
          {brand}
        </span>
      ))}
    </div>
  ) : (
    <span className="text-muted-foreground/30">—</span>
  )}
</TableCell>
```

#### 移动端 - 在卡片中显示品牌

在频道名下方添加品牌标签行：

```tsx
{video.sponsors && video.sponsors.length > 0 && (
  <div className="mt-1 flex flex-wrap gap-1">
    {video.sponsors.map(brand => (
      <span 
        key={brand}
        className="inline-block px-1.5 py-0.5 text-[10px] bg-accent rounded text-muted-foreground"
      >
        {brand}
      </span>
    ))}
  </div>
)}
```

---

## 设计考量

| 方面 | 决定 |
|-----|-----|
| 样式 | 使用 `bg-accent` 背景的小标签，与诚品风格一致 |
| 空状态 | 显示淡灰色破折号 `—`，不占用视觉注意力 |
| 多品牌 | 支持显示多个品牌标签，换行显示 |
| 可扩展 | 品牌映射表可随时扩充 |

---

## 修改文件清单

| 文件 | 改动 |
|------|------|
| `src/lib/sponsorDetector.ts` | 新建：品牌检测工具函数 |
| `src/hooks/useYouTubeVideos.ts` | 扩展 `YouTubeVideo` 接口，添加 `sponsors` 字段 |
| `supabase/functions/youtube-cny-songs/index.ts` | 在数据返回前调用品牌检测 |
| `src/components/dashboard/SongTable.tsx` | 添加品牌列（桌面）和品牌标签行（移动） |

---

## 未来可扩展

- 如需更精准的品牌数据，可在数据库 `cny_songs` 表中新增 `sponsors` 字段，通过后台管理界面手动维护
- 可添加品牌筛选功能，让用户按品牌过滤歌曲

