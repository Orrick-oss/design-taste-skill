# 检测模式（Detection patterns）

每个 tell 的具体代码级信号。`scripts/scan.mjs` 编码了这些模式；本文件是人读参考，也是针对特定技术栈扩展模式的入口。

**扫描范围。** 仅前端源码：`.html .css .scss .tsx .jsx .ts .js .vue .svelte .astro .md .mdx .php .twig` 及 `tailwind.config.*`。跳过 `node_modules dist build .git out .next .astro coverage vendor`、`*.min.*` 与 lockfile。

**每个命中是线索，不是结论。** 打开文件确认。下面列的误报是模式说谎的常见方式。

**抑制。** 用户为某命中辩护后，用指令固化决定，让重扫保持安静：`--only=` / `--skip=` 按 tell id 过滤，`--exclude=` 排除路径；源码内用注释指令抑制——`deslop-ignore`（本行）、`deslop-ignore-next-line`、`deslop-ignore-file`，各自可加 tell id（如 `/* deslop-ignore-next-line 06 */`）。优先用带 id 的形式，让其他 tell 仍能在这些行浮现。

**扩展。** `--rules=extra.mjs` 加载额外 tell（与核心 tell 同构；字符串模式不区分大小写编译）。用于语言特定的文案规则——像 tell 14 那样的英文模式打不中非英文 slop。注意 JavaScript 的 `\b` 仅限 ASCII：它几乎不会匹配西里尔文及多数非拉丁文旁边，所以写纯子串即可。

---

### 01 靛紫渐变
```bash
rg -n -i 'from-(indigo|violet|purple|fuchsia)-[0-9]+ ?.*to-(purple|violet|fuchsia|pink)-[0-9]+'
rg -n -i '(linear-gradient|bg-gradient)[^;]*(#6366f1|#8b5cf6|#a855f7|#7c3aed)'
rg -n -i 'shadow-(purple|violet|indigo)-[0-9]+/[0-9]+'
```
*误报：* 真·紫色品牌（查 logo/设计 token）；一次性插画。slop 是组合——紫渐变 + 光晕 + 药丸按钮 + "AI-powered" eyebrow。

### 02 渐变标题文字
```bash
rg -n 'bg-clip-text.*text-transparent|text-transparent.*bg-clip-text'
rg -n '(-webkit-)?background-clip:\s*text'
rg -n -i '-webkit-text-fill-color:\s*transparent'
```
*误报：* logo 字标；单一刻意的 hero 处理。slop 是渐变文字作为默认标题样式。

### 03 暖色"温馨"调色板
```bash
rg -n -i '\b(amber|orange|stone)-(50|100|200|300)\b'
rg -n -i 'bg-\[#(fdf6ec|fef3e2|faf3e8|fff7ed|fdf4e3)\]'
rg -n -i 'text-amber-[0-9]+|border-amber-[0-9]+'
rg -n -i 'text-(gray|slate|zinc|neutral)-(400|500)[^"]{0,60}bg-(amber|stone|orange|rose|blue|indigo|green)-'
```
*误报：* 食品/咖啡/手作品牌，暖色是其身份。slop 是"暖色当默认、无品牌理由"。

### 04 默认语义调色板
```bash
rg -n -i 'bg-(blue|indigo)-50|bg-amber-50|bg-green-50|bg-emerald-50|bg-red-50'
rg -n -i 'text-(blue|indigo)-(600|700).*text-(green|emerald)-(600|700)'
rg -n -i 'info.*blue|warning.*amber|success.*green|error.*red'
```
*确认：* 三四个库存 `-50 / -600` 语义对一起用（info=蓝、tip=琥珀、success=绿、error=红），与品牌无关。单一刻意的状态色没问题。

### 05 单一色相状态框
```bash
rg -n -i 'border-(red|amber|yellow|green|blue)-[0-9]+[^"]*text-\1-[0-9]+'
rg -n -i 'bg-(red|amber|yellow|green)-[0-9]+/(5|10|15|20)'
rg -n -i '(error|warning|success)[^\n]{0,40}(red|amber|yellow|green)-[0-9]+'
```

### 06 渐变当氛围
```bash
rg -n -i 'radial-gradient|bg-\[radial-gradient'
rg -n -i 'linear-gradient[^;]*(to bottom|180deg|to top)'
rg -n -i 'bg-gradient-to-(b|t)\b[\s\S]{0,40}from-'
rg -n -i 'repeating-(linear|radial)-gradient'
rg -n -i 'bg-gradient-to-(br|tr|bl|tl)\b[\s\S]{0,40}from-(emerald|green|teal|cyan|purple|violet|fuchsia)-\d+/(5|10|15|20|25)'
rg -n -i 'box-shadow:[^;]*(#(6366f1|8b5cf6|a855f7|22d3ee|06b6d4)|rgba?\(139|rgba?\(168)'
```

### 07 单个词的衬线斜体
难纯 grep；找无衬线标题里套用的衬线字体族或 `*/italic`。
```bash
rg -n -i 'font-serif|font-family:\s*(georgia|"?playfair|"?lora|"?cormorant)'
rg -n '|italic' -g '*.{tsx,jsx,vue,svelte,astro,html}'
```

### 08 该用无衬线处用衬线
```bash
rg -n -i 'font-family:\s*[^;]*(playfair|cormorant|lora|"?dm serif|"?libre baskerville)'
rg -n -i "fontFamily.*(Playfair|Cormorant|Lora)"
rg -n -i 'font-serif[^"]{0,60}(italic|text-[4-9]xl)|(italic|text-[4-9]xl)[^"]{0,60}font-serif'
```
*误报：* 编辑/出版产品想要衬线。slop 是工具/仪表盘上的展示衬线，或斜体衬线 hero 大标题。

### 09 装饰性删除线与高亮
```bash
rg -n -i 'line-through' -g '*.{css,scss,tsx,jsx,vue,svelte,astro,html}'
rg -n '<(mark|s|u|del|strike)[\s>]' -g '*.{md,mdx,html,tsx,jsx,vue,svelte,astro}'
rg -n -i 'text-decoration:\s*(line-through|underline)'
```

### 10 每个标题上的 kicker
```bash
rg -n -i 'uppercase[\s\S]{0,40}tracking-(wide|wider|widest)|tracking-(wide|wider|widest)[\s\S]{0,40}uppercase'
rg -n -i '\b(eyebrow|kicker|overline)\b' -g '*.{css,scss,tsx,jsx,vue,svelte,astro,html}'
rg -n -i 'text-transform:\s*uppercase[\s\S]{0,80}letter-spacing:\s*0?\.[0-9]+em'
```

### 11 整句展示级标题
```bash
rg -n 'text-(5|6|7|8|9)xl' -g '*.{tsx,jsx,vue,svelte,astro,html}'
rg -n -i 'tracking-tighter?\b[\s\S]{0,40}font-(extrabold|black)|font-(extrabold|black)[\s\S]{0,40}tracking-tighter?\b'
rg -n -i 'font-size:\s*(clamp\([^)]*[4-9](rem|\.[0-9]+rem)|[5-9][0-9]px|[4-9]rem)'
```
*确认：* 展示字号放 10 词以上完整句、超粗、字距压紧、折三行以上。压得过紧的字距本身也是同一 tell：`letter-spacing` 超过字符保持形状的临界点（`rg -n -i 'letter-spacing:\s*-0?\.0[5-9]'`）。

### 12 扁平的字体层级
多为视觉判断：打开页面数实际用到的字号。*确认：* 标题只比正文略大（步进不足约 1.25×），层级靠灰色深浅。

### 13 高亮关键词
```bash
rg -n '<(strong|b|em|span)[^>]*class="[^"]*(font|text|bg|color)' -g '*.{tsx,jsx,vue,svelte,astro,html}'
rg -n -i 'background-image:[^;]*linear-gradient[^;]*(to right|to bottom)' -g '*.css'
```

### 14 AI 文案腔
```bash
rg -n -i 'not just [^.]{0,60}[-—–][^.]{0,60}it.?s|not only [^.]{0,60}[-—–]'
rg -n -i 'say goodbye to|unleash|supercharge|revolutioni[sz]e|game-?chang|level up|turbocharge'
rg -n -i 'seamless|frictionless|effortless|cutting-?edge|world-?class|next-?gen'
rg -n -i '(streamline|empower|elevate|transform)\s+(your|the)\s+(workflow|experience|journey)'
rg -n -i '\b(supercharge|turbocharge|skyrocket)\b'
```
*误报：* 品牌口号是刻意选择。slop 是空洞排比当正文。

### 15 emoji 泛滥
```bash
rg -n '[\x{1F300}-\x{1FAFF}\x{2600}-\x{27BF}\x{2B00}-\x{2BFF}]' -g '*.{tsx,jsx,vue,svelte,astro,html,md,mdx}'
```
*确认：* 标题/按钮/列表项里的 emoji。状态类信息性 emoji 可留。

### 16 发光状态点
```bash
rg -n -i 'animate-(ping|pulse)'
rg -n -i 'shadow-(green|emerald|red)-(400|500)/[0-9]+'
rg -n -i '(green|emerald|red)-[0-9]+[^"]{0,40}rounded-full[^"]{0,40}(h|w)-(2|3|4)\b'
```

### 17 圆角卡片 + 彩色左边框
```bash
rg -n -i 'border-l-(2|4)\s+border-(blue|green|amber|purple|indigo|red|yellow)-[0-9]+'
rg -n -i '(note|tip|info|warning|success|danger|error)[^"]{0,40}border-l-'
```

### 18 圆角方块图标瓦片
```bash
rg -n -i 'rounded-(xl|2xl|lg)[^"]{0,40}(p|padding)[^"]{0,40}bg-(indigo|purple|blue|pink)-(50|100)'
rg -n -i 'rounded-(xl|2xl|lg)[^"]{0,40}grid[^"]{0,40}grid-cols-'
rg -n '<svg[^>]*(width|height)="(9[6-9]|[1-9][0-9]{2})"'
```

### 19 超大圆角 + 玻璃拟态
```bash
rg -n 'rounded-full' -g '*.{tsx,jsx,vue,svelte,astro,html}'
rg -n -i 'backdrop-blur|backdrop-filter:\s*blur|bg-white/(5|10|20|30)|bg-black/(5|10|20|30)'
rg -n -i 'border-radius:\s*(9999px|50%|2rem|24px)'
```

### 20 过大的投影
```bash
rg -n -i 'box-shadow:[^;{}]*\b([6-9][0-9]|[0-9]{3,})px'
rg -n -i 'shadow-\[[^\]]*\b([6-9][0-9]|[0-9]{3,})px'
rg -n -i 'filter:[^;{}]*drop-shadow\([^)]*\b([6-9][0-9]|[0-9]{3,})px'
rg -n -i '\bborder\b[\s\S]{0,40}shadow-(xl|2xl)|shadow-(xl|2xl)[\s\S]{0,40}\bborder\b'
```

### 21 不嵌套的圆角
```bash
rg -n -i 'rounded-(xl|2xl|3xl)' -g '*.{tsx,jsx,vue,svelte,astro,html}'
rg -n -i 'border-radius:\s*(1rem|1\.5rem|24px|32px)'
```

### 22 在角落消失的边框
```bash
rg -n -i 'rounded-(lg|xl|2xl|3xl)[^"]{0,60}overflow-(hidden|clip)|overflow-(hidden|clip)[^"]{0,60}rounded-(lg|xl|2xl|3xl)'
rg -n -i 'clip-path:\s*inset\([^)]*round'
rg -n -i 'border-[trbl]\b[^"]{0,60}rounded-(lg|xl|2xl|3xl)|rounded-(lg|xl|2xl|3xl)[^"]{0,60}border-[trbl]\b'
```

### 23 徽章与药丸泛滥
```bash
rg -n -i 'rounded-full .*(bg-(indigo|purple|green|amber|pink)-(50|100|200))'
rg -n -i '>(\s*[✨🔥🎉🚀]\s*)?(new|beta|hot|popular|pro|coming soon)\s*<'
```

### 24 AI 画的 SVG 图标
grep 找内联 SVG，判断靠视觉。*确认：* 原语拼成的"点眼/团块身体"式吉祥物图标，或 `(mascot|blob|logo).svg`。

### 25 自染色图标
```bash
rg -n -i '(bg|text)-(indigo|purple|blue|green|amber)-(50|100|200)[^"]{0,40}<svg|<svg[^"]{0,40}(bg|text)-(indigo|purple|blue|green|amber)-(50|100|200)'
```

### 26 弹簧式悬浮
```bash
rg -n -i 'transition-all'
rg -n -i 'hover:scale-(10[5-9]|11[0-9]|12[0-9])'
rg -n -i 'hover:-translate-y-[0-9]'
rg -n -i 'duration-(500|700|1000)'
rg -n -i 'hover:shadow-(xl|2xl)'
```

### 27 摇晃的 spinner
```bash
rg -n -i '@keyframes\s+\w*spin\w*[^}]*transform:\s*(translate\([^)]*\))?\s*rotate'
rg -n -i 'animation:\s*spin[^;]*transform:\s*translate'
```

### 28 全大写卡片网格
```bash
rg -n -i 'grid[^"]{0,60}grid-cols-[236]'
rg -n -i 'uppercase[^"]{0,40}text-(xs|sm)[^"]{0,40}(tracking|font-bold)'
```

### 29 发明式数据行
```bash
rg -n -i '>\s*(10k?\+?|99\.9%?|24/7|100%|1M\+?|million|billion)\s*<'
rg -n -i '(uptime|developers|customers|users)\s*(\+|\%|k)'
```

### 30 01/02/03 序号标记
```bash
rg -n -i '(01|02|03|04|05|06)[^"]{0,20}(text-(xs|sm)|font-(bold|semibold))'
```

### 31 卡片套卡片
视觉判断为主：同一区域内嵌套多个带 `rounded` + `bg-white`/`shadow` 的表面。

### 32 到处同一个间距
视觉判断：所有 `gap-`/`space-y-`/`p-` 同一值。

### 33 到处都是 Inter
```bash
rg -n -i 'font-family:\s*[^;]*Inter[^;]*'
rg -n -i '"(Inter|Space Grotesk)"'
rg -n -i 'fontFamily.*(Inter|Space Grotesk)'
```

### 34 附庸风雅的终端
```bash
rg -n -i '(monospace|font-mono)[^"]{0,40}(hero|welcome|title)'
rg -n '╔|╗|╚|╝|───|┌|┐|└|┘' -g '*.{tsx,jsx,vue,svelte,astro,html}'
```

### 35 编辑式仪表盘
```bash
rg -n -i 'font-serif[^"]{0,60}(dashboard|chart|table|grid|metric|stat)'
rg -n -i '(dashboard|chart|table|metric)[^"]{0,60}font-serif'
```
