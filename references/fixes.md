# 修复方向（Fix patterns）

每个 tell 的 before→after。这些是**方向**，不是查找替换规则——适配到项目的 token 与框架。优先改共享 token/组件一次，而非每个调用点。总体顺序：

1. 先改设计 token/主题（颜色、圆角、字体），很多命中会一次性消失。
2. 再改组件，最后改一次性调用点。
3. 最后改文案。

---

### 01 靛紫渐变
```diff
- class="bg-gradient-to-r from-indigo-500 to-purple-500 shadow-lg shadow-purple-500/50"
+ class="bg-[--accent]" /* 一个纯色、选定的强调色 */
```
若真要渐变，让它微妙且有方向（单一色相、低对比），并为其辩护。去掉彩色光晕阴影。

### 02 渐变标题文字
```diff
- <h1 class="bg-clip-text text-transparent bg-gradient-to-r from-pink-500 to-violet-500">…
+ <h1>… /* 纯色；用更大/更重来制造冲击 */
```

### 03 暖色"温馨"调色板
```diff
- bg-[#fdf6ec] text-amber-900 border-amber-200
+ bg-[--paper] text-[--ink] border-[--rule] /* 强调色只留一个元素 */
```
先提出中性值，让用户确认后再全局应用。

### 04 默认语义调色板
把框架彩虹换成从你的色板长出的连贯集合：中性色 + 至多一两个刻意的语义色。大多数提示不需要颜色。

### 05 单一色相状态框
先用词承载状态；去掉边框/文字/底色同一色相。
```diff
- <div class="border-red-500 text-red-500 bg-red-500/10">Something went wrong.</div>
+ <div class="border-[--rule] text-[--ink]"><strong>Error</strong> — something went wrong.</div>
```

### 06 渐变当氛围
保持一个纯色背景；用发丝线而非渐变建立表面层次。若必须有光晕，让它指向一个元素而非填满虚空。

### 07 单个词的衬线斜体
```diff
- The editor that *actually* ships.
+ The editor that **ships**. /* 用字重/位置强调，一种声音 */
```

### 08 该用无衬线处用衬线
在字体 token 里把展示衬线换成项目 UI 无衬线；只有产品声音真·编辑气质才保留（且用正文衬线）。
```diff
- font-family: "Playfair Display", serif;
+ font-family: var(--font-sans);
```

### 09 装饰性删除线与高亮
删除用于强调的删除线/下划线/高亮，让结构承载。保留真正的编辑、链接、注释各自的本职用法。

### 10 每个标题上的 kicker
删掉复述标题的 kicker；只在它真能增加维度时保留一个。
```diff
- FEATURES
- **What it does**
+ **What it does** /* 用尺度与空间引出 section */
```

### 11 整句展示级标题
把要点压成展示字号的几个词，其余移到正常字号副标题。缩短后重查为旧标题设定的 `max-width`——过窄的 `20ch` 会把你的几个词重新折成两行，白改。验证渲染结果，而不只是文案。

### 12 扁平的字体层级
```diff
- Usage this month
- API calls: 48,210 (+12% vs May)
+ API calls this month
+ 48,210
+ +12% vs May
```
合并相差一两像素的字号；步进 ≥1.25×。

### 13 高亮关键词
让结构承载强调，最多一个强调短语。
```diff
- Our revolutionary platform helps ambitious teams move faster.
+ A project tracker for engineering teams. It updates issues from your commits.
```

### 14 AI 文案腔
改写为具体事实。删三连排比、破折号戏剧、"XX 剧场"式框架。
```diff
- It's not just an editor — it's a movement. Say goodbye to friction.
+ A code editor. Opens in under a second, ~half the memory of Electron editors.
- We killed the standup theater.
+ It replaces the daily standup with a three-line summary of yesterday's PRs.
```

### 15 emoji 泛滥
从标题/按钮/项目符号移除 emoji；只在它真能承载信息（状态）时留一个。

### 16 发光状态点
去掉光晕、脉冲、发光阴影；纯色点 + 词就够了。

### 17 圆角卡片 + 彩色左边框
把堆叠 callout 折叠成正文；最多保留一个真正的 aside。
```diff
- Note … / Tip …
+ … 把 note 写进正文普通句子 …
+ Beta: exports may change format before 1.0.
```

### 18 圆角方块图标瓦片
用带真实细节的标注列表替代装饰瓦片。
```diff
- **Fast**  Very fast.
+ **Fast** — cold start in 180 ms, measured on a 2020 laptop.
```

### 19 超大圆角 + 玻璃拟态
```diff
- class="rounded-full backdrop-blur bg-white/10 border border-white/20"
+ class="rounded-[--radius] bg-[--card] border border-[--rule]"
```

### 20 过大的投影
```diff
- box-shadow: 0 16px 80px 10px rgba(0,0,0,0.36);
+ border: 1px solid var(--rule);
+ box-shadow: 0 1px 2px rgba(0,0,0,0.06), 0 4px 10px -6px rgba(0,0,0,0.1);
```
保持无色；带色光晕不是深度。"鬼卡片"变体：卡片既有发丝边框又有宽软阴影时，保留一个（通常是发丝线）。

### 21 不嵌套的圆角
内层圆角 = 外层减内边距，或干脆不给内层圆角。
```diff
- … /* 都是 16px */
+ … /* 16 − 12 ≈ 8 */
```

### 22 在角落消失的边框
圆角与边框落在同一盒子；绝不让 clip 吃掉描边。或把发丝线当分隔线拉通、去掉填充的圆角。

### 23 徽章与药丸泛滥
```diff
- **Dashboard** ✨ New 🔥 Popular β Beta
+ **Dashboard** v2.1
```

### 24 AI 画的 SVG 图标
找真正高质量的图标（请设计师，或用最好的图像模型生成后反复打磨到锐利、符合品牌）。别交付模型粗勾的团块，也别退回一个光秃字母；粗糙生成图标比没有图更糟。

### 25 自染色图标
让图标继承文字色、不加容器；真需要容器就给刻意的实色表面。

### 26 弹簧式悬浮
```diff
- class="transition-all duration-500 hover:scale-105 hover:-translate-y-2 hover:shadow-2xl"
+ class="transition-colors duration-150 hover:bg-[--surface-2] hover:border-[--rule-strong]"
```
永不动画布局属性（width/height/margin/padding）；spring 缓动留给真正穿越空间的物体。

### 27 摇晃的 spinner
```diff
- .spinner { position:absolute; top:50%; left:50%;
-   transform: translate(-50%,-50%); animation: spin 1s linear infinite; }
- @keyframes spin { to { transform: rotate(360deg); } } /* 覆盖了 translate */
+ .spinner-box { position:absolute; inset:0; display:grid; place-items:center; }
+ .spinner { animation: spin 1s linear infinite; } /* 原地旋转 */
```
居中 SVG 弧的 viewBox，`transform-origin` 留 center（或用独立 `rotate` 属性，它与 `translate` 组合而非替换）。看满一整圈再继续。

### 28 全大写卡片网格
用最重要的一个点讲完整，去掉全大写微标签。

### 29 发明式数据行
```diff
- **10k+** Developers **99.9%** Uptime **24/7** Support
+ **1,847** CI runs yesterday, median 3m 12s — from the public status page.
```
一个真实可查的数字胜过三个凑整的。还没数字？讲产品做了什么。

### 30 01/02/03 序号标记
删掉无序 section 的装饰序数；只给真实序列编号。安装步骤、更新日志、目录保留编号。

### 31 卡片套卡片
每个区域一个表面，内部用间距和发丝线分组；只有真正独立的物体（预览、嵌入）保留自己的表面。

### 32 到处同一个间距
按关系留白：标题贴近自己的行，组与组推开。用小刻度 + 真实跳跃（4/8/16/32/64），有意识地不均匀。

### 33 到处都是 Inter
像选 logo 一样选字体：试几个、用你自己的文案各排一遍、能说清为什么。比较后回到 Inter 是选择，一上来就用不是。提出候选让用户选——永不静默换品牌字体。

### 34 附庸风雅的终端
```diff
- ╔══════════════╗
- ║   WELCOME    ║
- ╚══════════════╝
+ **Welcome** /* 等宽字体留在真正的代码里 */
```

### 35 编辑式仪表盘
字体跟随任务：扫描型表面用无衬线 + 表格数字；只有真正编辑气质的表面才用衬线展示。
