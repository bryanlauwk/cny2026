
# 新年歌理想型世界杯

## 概念

玩家从 16 或 32 首新年歌中，通过两两对决、淘汰赛的方式，选出自己心目中的「理想型新年歌」。类似韩国综艺的「理想型世界杯」玩法，每轮从两首歌中选择更喜欢的那一首，直到决出最终冠军。

---

## 用户流程

```text
首页 → 点击「理想型世界杯」→ 选择规模(16/32强) → 进入对决 → N轮淘汰 → 冠军诞生 → 分享结果
```

**详细流程：**
1. 用户点击入口按钮
2. 选择比赛规模：16强（4轮）或 32强（5轮）
3. 系统随机抽取歌曲并配对
4. 每轮展示两首歌，用户点击选择
5. 胜出者进入下一轮
6. 决赛后，展示用户的完整晋级路线
7. 生成可分享的结果卡片

---

## 界面设计

### 对决界面

**布局**：左右对称的双卡片设计

```text
┌─────────────────────────────────────────────┐
│           16强 · 第 3/8 场                  │
│                                             │
│   ┌───────────┐     VS     ┌───────────┐   │
│   │  缩略图   │            │  缩略图   │   │
│   │           │            │           │   │
│   │ 恭喜发财  │            │ 大地回春  │   │
│   │   阿牛    │            │ 巧千金    │   │
│   └───────────┘            └───────────┘   │
│                                             │
│        [           进度条           ]       │
└─────────────────────────────────────────────┘
```

**交互**：
- 悬停时卡片微微放大
- 点击后胜出者有动画效果（放大 + 高亮）
- 落选者淡出
- 短暂停顿后自动进入下一场

### 结果页面

**展示内容**：
- 冠军歌曲大图
- 晋级路线回顾（可选展开查看）
- 分享按钮
- 「再玩一次」按钮

---

## 技术实现

### 新增文件

| 文件路径 | 说明 |
|----------|------|
| `src/pages/WorldCup.tsx` | 世界杯游戏主页面 |
| `src/components/worldcup/WorldCupIntro.tsx` | 开始界面 + 规模选择 |
| `src/components/worldcup/BattleArena.tsx` | 对决主界面 |
| `src/components/worldcup/SongCard.tsx` | 歌曲对决卡片 |
| `src/components/worldcup/WorldCupResult.tsx` | 结果展示页 |
| `src/components/worldcup/BracketView.tsx` | 晋级路线图（可选） |
| `src/hooks/useWorldCupGame.ts` | 游戏状态管理 |
| `src/lib/worldCupUtils.ts` | 淘汰赛逻辑 |

### 修改文件

| 文件路径 | 改动说明 |
|----------|----------|
| `src/App.tsx` | 新增 `/worldcup` 路由 |
| `src/pages/Index.tsx` | 首页新增入口按钮 |
| `src/index.css` | 新增对决动画样式 |

### 需要安装的依赖

```
html-to-image  # 用于生成分享图片
```

---

## 核心逻辑

### 淘汰赛机制 (`worldCupUtils.ts`)

```typescript
// 生成初始对阵表
function generateBracket(videos: YouTubeVideo[], size: 16 | 32): Match[]

// 单场比赛
interface Match {
  id: string;
  round: number;      // 1=16强, 2=8强, 3=4强, 4=决赛
  song1: YouTubeVideo;
  song2: YouTubeVideo;
  winner?: YouTubeVideo;
}

// 处理选择，返回下一场比赛
function processChoice(
  bracket: Match[], 
  matchId: string, 
  winner: YouTubeVideo
): { bracket: Match[]; nextMatch: Match | null; isComplete: boolean }
```

### 游戏状态 (`useWorldCupGame.ts`)

```typescript
interface WorldCupState {
  size: 16 | 32;
  bracket: Match[];
  currentMatch: Match | null;
  currentRound: number;
  matchesInRound: number;
  matchIndex: number;
  champion: YouTubeVideo | null;
  history: { match: Match; winner: YouTubeVideo }[];
  isComplete: boolean;
}

// 主要方法
- startGame(videos, size)     // 开始新游戏
- selectWinner(song)          // 选择胜出者
- resetGame()                 // 重置
```

---

## 视觉动画

### 卡片悬停

```css
.song-card:hover {
  transform: scale(1.03);
  box-shadow: 0 8px 30px rgba(0,0,0,0.12);
}
```

### 选择反馈

**胜出者**：
- 缩放放大 (scale 1.05)
- 边框变为主色调
- 轻微上浮

**落选者**：
- 淡出 (opacity 0.3)
- 轻微缩小
- 灰度化

### 进入下一场

```css
@keyframes slide-in-battle {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}
```

---

## 分享卡片设计

结果页生成的分享图片：

```text
┌─────────────────────────────────┐
│                                 │
│   我的新年歌理想型世界杯        │
│   ────────────────────          │
│                                 │
│   👑 冠军 👑                    │
│   [歌曲缩略图]                  │
│   《恭喜发财》                  │
│   阿牛                          │
│                                 │
│   亚军：大地回春                │
│   四强：xxx、xxx                │
│                                 │
│   ─────────────────────         │
│   cny2026.lovable.app           │
│   2026 马年新年歌               │
└─────────────────────────────────┘
```

---

## 首页入口

在 `DashboardHeader` 下方添加一个优雅的入口按钮：

```tsx
<div className="mt-8 flex justify-center">
  <Link to="/worldcup">
    <Button variant="outline" className="gap-2">
      <Trophy className="h-4 w-4" />
      理想型世界杯
    </Button>
  </Link>
</div>
```

---

## 响应式设计

**桌面**：
- 左右并排的大卡片
- 显示完整歌曲信息 + 缩略图
- 悬停效果明显

**移动端**：
- 上下堆叠或左右紧凑布局
- 较小的缩略图
- 触摸友好的点击区域
- 简化的动画效果

---

## 实现顺序

1. **基础设施**
   - 安装 `html-to-image`
   - 创建工具函数 `worldCupUtils.ts`
   - 创建状态管理 `useWorldCupGame.ts`

2. **核心组件**
   - `SongCard.tsx` - 单个歌曲卡片
   - `BattleArena.tsx` - 对决主界面
   - `WorldCupIntro.tsx` - 开始界面

3. **页面整合**
   - `WorldCup.tsx` 主页面
   - 路由配置
   - 首页入口按钮

4. **结果与分享**
   - `WorldCupResult.tsx` 结果页
   - 分享图片生成
   - 晋级路线回顾

5. **样式润色**
   - 诚品风格统一
   - 动画细节
   - 响应式调整
