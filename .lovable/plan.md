

# 添加排行榜歌曲点击预览功能

## 当前状态

排行榜 (`SongTable.tsx`) 目前只是静态展示歌曲信息，没有任何点击交互：
- 缩略图：静态图片
- 歌曲标题：静态文字
- 没有播放按钮或链接

---

## 实现方案

### 方案选择

| 方案 | 优点 | 缺点 |
|------|------|------|
| **A. 弹窗内嵌播放** | 不跳转，体验流畅 | 需要 Dialog 组件 |
| B. 新窗口打开 YouTube | 实现简单 | 跳离应用 |
| C. 底部迷你播放器 | 可边看榜单边听歌 | 实现复杂 |

**推荐方案 A**：点击歌曲后弹出对话框，内嵌 YouTube 播放器预览。

---

## 用户体验设计

```text
┌─────────────────────────────────────────────────────────────┐
│  排行榜                                                      │
├─────────────────────────────────────────────────────────────┤
│  1 │ 🖼️ │ 新年行好运 - 3P          │ 17.5M 观看              │
│    │ ▶️ │ SHOPEE Malaysia          │                         │  ← 悬停显示播放图标
├─────────────────────────────────────────────────────────────┤
│  2 │ 🖼️ │ 时光大耳窿 - 3P          │ 15.0M 观看              │
│    │ ▶️ │ 亚发白咖啡               │                         │  ← 点击打开预览
└─────────────────────────────────────────────────────────────┘
                              ↓
                          点击歌曲
                              ↓
┌─────────────────────────────────────────────────────────────┐
│  ╭─────────────────────────────────────╮                    │
│  │         YouTube 内嵌播放器          │  ← 弹窗 Dialog       │
│  │    ┌───────────────────────────┐    │                    │
│  │    │                           │    │                    │
│  │    │     🎬 Video Player       │    │                    │
│  │    │                           │    │                    │
│  │    └───────────────────────────┘    │                    │
│  │                                     │                    │
│  │  新年行好运                          │                    │
│  │  SHOPEE Malaysia · 17.5M 观看       │                    │
│  │                                     │                    │
│  │  [在 YouTube 打开]                   │  ← 外链按钮         │
│  ╰─────────────────────────────────────╯                    │
└─────────────────────────────────────────────────────────────┘
```

---

## 技术实现

### 新增组件

**`src/components/dashboard/VideoPreviewDialog.tsx`**

```typescript
interface VideoPreviewDialogProps {
  video: YouTubeVideo | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}
```

功能：
- 使用 Radix Dialog 组件
- 内嵌 YouTube iframe 播放器
- 显示歌曲标题、频道、观看数
- 提供「在 YouTube 打开」外链按钮

### 修改组件

**`src/components/dashboard/SongTable.tsx`**

1. 添加状态管理选中的视频：
```typescript
const [selectedVideo, setSelectedVideo] = useState<YouTubeVideo | null>(null);
```

2. 桌面端：让整行可点击
```typescript
<TableRow 
  onClick={() => setSelectedVideo(video)}
  className="cursor-pointer ..."
>
```

3. 缩略图添加播放图标覆盖层：
```typescript
<div className="relative group">
  <img src={video.thumbnail} ... />
  <div className="absolute inset-0 flex items-center justify-center 
                  bg-black/30 opacity-0 group-hover:opacity-100 transition">
    <Play className="h-8 w-8 text-white" />
  </div>
</div>
```

4. 移动端：让整个卡片可点击

5. 在组件底部渲染 Dialog：
```typescript
<VideoPreviewDialog 
  video={selectedVideo}
  open={!!selectedVideo}
  onOpenChange={(open) => !open && setSelectedVideo(null)}
/>
```

---

## YouTube 内嵌播放器

使用标准 YouTube embed URL：

```typescript
const embedUrl = `https://www.youtube.com/embed/${video.id}?autoplay=1&rel=0`;
```

iframe 配置：
```html
<iframe
  src={embedUrl}
  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope"
  allowFullScreen
  className="w-full aspect-video"
/>
```

---

## 文件修改清单

| 文件 | 操作 | 说明 |
|------|------|------|
| `src/components/dashboard/VideoPreviewDialog.tsx` | 新增 | 视频预览弹窗组件 |
| `src/components/dashboard/SongTable.tsx` | 修改 | 添加点击事件和播放图标 |

---

## 预期效果

- **桌面端**：悬停歌曲行时显示播放图标，点击任意位置打开预览
- **移动端**：点击歌曲卡片打开预览
- **预览弹窗**：自动播放视频，显示歌曲信息，可全屏或跳转 YouTube

