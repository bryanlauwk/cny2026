

# 更新时间标签优化

## 概述

为"XX小时前"添加前缀说明文字，帮助用户理解这是"上一次更新"的时间。

---

## 当前状态

```tsx
<span>{formatTimeAgo(lastUpdated)}</span>
// 输出: "3小时前"
```

用户可能不清楚这个时间指的是什么。

---

## 改进方案

```tsx
<span>上次更新：{formatTimeAgo(lastUpdated)}</span>
// 输出: "上次更新：3小时前"
```

### 设计考量

| 方面 | 决定 |
|-----|-----|
| 文案 | "上次更新：" - 简洁、口语化 |
| 样式 | 保持与现有 `text-sm text-muted-foreground` 一致 |
| 语气 | 与整体诚品风格的优雅简约相符 |

---

## 修改文件

| 文件 | 改动 |
|------|------|
| `src/components/dashboard/DashboardHeader.tsx` | 第 52 行添加 "上次更新：" 前缀 |

