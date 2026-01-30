
# 添加右上角 Text Logo

## 概述

在页面右上角添加 "bryanlauwk.fun" 文字链接，点击后跳转至 www.bryanlauwk.fun。

---

## 实现方案

在 `src/pages/Index.tsx` 的主容器顶部添加一个固定在右上角的链接元素。

### 设计风格

| 属性 | 值 |
|-----|-----|
| 位置 | 页面右上角（fixed 或 absolute） |
| 字体 | 小号、简约、与现有设计一致 |
| 颜色 | `text-muted-foreground`，hover 时高亮 |
| 链接 | `https://www.bryanlauwk.fun`（外部链接） |

---

## 技术实现

**文件**：`src/pages/Index.tsx`

在 `<div className="min-h-screen bg-background">` 内的最顶部添加：

```tsx
{/* Site logo/credit */}
<a 
  href="https://www.bryanlauwk.fun" 
  target="_blank" 
  rel="noopener noreferrer"
  className="fixed top-4 right-4 z-50 text-xs tracking-wide text-muted-foreground hover:text-foreground transition-colors"
>
  bryanlauwk.fun
</a>
```

### 样式说明

- `fixed top-4 right-4` - 固定在右上角，距离边缘 16px
- `z-50` - 确保在其他元素之上
- `text-xs tracking-wide` - 小字号，微宽字距
- `text-muted-foreground hover:text-foreground` - 默认柔和灰色，hover 时变深
- `transition-colors` - 平滑过渡效果
- `target="_blank" rel="noopener noreferrer"` - 外部链接安全打开

---

## 修改文件

| 文件 | 改动 |
|------|------|
| `src/pages/Index.tsx` | 添加右上角 bryanlauwk.fun 链接 |
