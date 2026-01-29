

# 红墨水涂鸦批注风格设计

## 创意概念

将现有的优雅马匹插画改造成一张充满"老师批改作业"或"编辑审稿"感觉的涂鸦插画：
- 用红墨水/红笔在马匹周围疯狂批注
- 加入吐槽新年歌排行榜的中文手写字
- 贴上小剪贴画（红包、鞭炮、财神等）
- 营造一种"谁在这张图上乱涂乱画"的趣味感

---

## 涂鸦内容创意（吐槽风）

围绕马来西亚新年歌排行榜的主题，涂鸦内容可以包括：

**吐槽类批注：**
- "又是恭喜发财！"
- "年年都是这几首..."  
- "阿牛老师我爱你！"
- "小薇最可爱♡"
- "这首我妈最爱"
- "洗脑神曲→"
- "每年必听"
- "大马人的DNA"
- "童年回忆杀"

**小剪贴画风格元素：**
- 手绘红包
- 小橘子
- 鞭炮
- 爱心
- 星星
- 箭头指向
- 圈圈重点

---

## 技术实现

### 步骤 1：使用 Nano Banana 生成涂鸦插画

用 Google Gemini 2.5 Flash Image 模型，基于现有马匹图像进行编辑，添加红墨水涂鸦效果：

```
提示词：
"Take this elegant horse illustration and add chaotic red ink handwritten Chinese annotations, doodles, and scribbles all around it, as if someone frantically critiqued and decorated this image with a red pen. Include:
- Messy handwritten Chinese text like '又是恭喜发财！', '年年都这几首', '洗脑神曲', '每年必听', '童年回忆'
- Small cute clipart-style stickers: red envelopes (红包), oranges, firecrackers, hearts, stars
- Red circles, arrows pointing at the horse
- The style should look like a student's notebook with teacher's red ink corrections mixed with playful doodles
- Keep the original horse visible but surrounded by this chaotic red ink decoration"
```

### 步骤 2：更新 DashboardHeader 组件

将新生成的涂鸦插画替换现有的 `horse-ink.png`，并调整透明度让涂鸦效果更明显（从 8% 提高到 15-20%）

### 步骤 3：可选 - 添加多层涂鸦

可以生成额外的涂鸦元素作为独立图层，分布在页面不同位置：
- 角落的小红包贴纸
- 表格旁的箭头批注
- Footer 附近的小涂鸦

---

## 文件改动

| 文件 | 改动 |
|------|------|
| `src/assets/horse-ink.png` | 替换为带红墨水涂鸦的版本 |
| `src/components/dashboard/DashboardHeader.tsx` | 调整插画透明度，让涂鸦更可见 |
| `src/pages/Index.tsx` | 可选：添加额外涂鸦装饰元素 |

---

## 预期效果

**Before**: 优雅安静的水墨马匹，作为淡淡的背景水印

**After**: 同一匹马，但周围被红墨水涂满了吐槽批注、小剪贴画、箭头和圈圈，像是一个新年歌死忠粉在上面疯狂留言

这种风格既保持了诚品书店的文艺底蕴，又加入了互联网时代的吐槽文化，形成有趣的反差萌

