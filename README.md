# 有品味的设计 · Design Taste Skill

> 一个为 AI 编码助手打造的 UI 设计 Skill，融合三个开源项目的精华：**去 AI 味** + **有辨识度的设计工作流** + **行业分类的艺术指导**。

让 AI 从"通用模板"中走出来，做出有品味、有辨识度、去 AI 味的界面。

---

## 它解决什么问题

AI 生成的产品都丑在同一种方式：靛紫渐变、发光卡片、emoji 泛滥、每个角落一个吉祥物、全大写数据卡。机器在"没有品味却想显得高级"时，就会伸手拿这些东西——而它们如此常见，你已经看不见了。

本 skill 做三件事：

1. **减法（去 AI 味）**：一份 35 个"AI 模板味"tell 的清单，配合无依赖扫描器，定位并消除机器默认值。
2. **定义（建立辨识度）**：探索 → 定义 → 交付的工作流，用创意 brief 与真实截图评审收敛出有辨识度的方向。
3. **艺术指导（行业分类）**：按软件/游戏/技术/产品/服务/线下场所分类，注入恰当的材质与气质——效果只为对的行业打开，其余保持平静。

---

## 核心理念

**AI 味的本质是"缺失的决定"。** 每一种 slop 都是无人主动选择、只是被默认开启的效果。同一个元素，只要被刻意选择并为之辩护，就不再是 slop。

六条原则贯穿始终：

1. 先决定，再装饰。
2. 一个强调色，一种声音。
3. 层级来自尺度与留白。
4. 先做减法。
5. 具体胜过口号。
6. 装饰必须有意义。

---

## 目录结构

```
design-taste-skill/
├── SKILL.md                          # skill 入口与执行指令
├── references/
│   ├── taxonomy.md                   # 35 个 tell：是什么、为什么是 AI 味、怎么修
│   ├── detection.md                  # 每个 tell 的检测模式与误报
│   ├── fixes.md                      # before→after 修复方向
│   ├── art-direction.md              # 行业分类与材质/气质指南
│   └── review-and-media.md           # 独立评审提示与媒体使用规则
├── scripts/
│   └── scan.mjs                      # 无依赖扫描器（纯 Node，只读）
├── README.md
└── LICENSE
```

---

## 安装

### 方式一：让 Agent 安装

把下面这段发给你的编码助手（Claude Code、Cursor、Codex 等），它会抓取 skill 并放入自己的 skills 目录：

```
Install the design-taste-skill from
https://github.com/<your-name>/design-taste-skill

Copy everything in the skill directory into a design-taste-skill/ folder
inside your agent's skills directory, then confirm it's registered.
```

### 方式二：手动安装

macOS / Linux（默认用户 skill 目录）：

```bash
mkdir -p ~/.agents/skills
git clone https://github.com/<your-name>/design-taste-skill.git ~/.agents/skills/design-taste-skill
```

Windows：将仓库克隆或解压到用户目录下的 `.agents/skills/design-taste-skill`（旧版本可能用 `~/.codex/skills` 或 `CODEX_HOME/skills`，请按本机版本确认）。

目标目录必须尚不存在。已安装时请先查看本地修改，不要直接覆盖。

---

## 使用

### 去 AI 味（减法）

```bash
node scripts/scan.mjs path/to/project            # 分组可读报告
node scripts/scan.mjs path/to/project --json     # 机器可读
node scripts/scan.mjs path/to/project --only=01,06   # 按 tell 过滤
node scripts/scan.mjs path/to/project --skip=19     # 跳过某 tell
node scripts/scan.mjs path/to/project --exclude=legacy  # 排除路径
node scripts/scan.mjs path/to/project --rules=extra.mjs # 加载额外规则
```

扫描器是纯 Node（零依赖）、只读，永不改动文件。它的输出是起点地图，不是结论——每个命中都需打开文件确认。

### 在 Agent 中调用

在目标项目中提供页面位置、主要任务与约束，然后调用 skill：

```
使用 $design-taste-skill 改进当前首页。
目标用户是独立开发者，主要操作是查看产品功能并开始试用。
先去掉 AI 味，再提出三个真正不同的视觉方向，选择最合适的一版实现。
沿用现有技术栈和组件，依据实际截图评审并精修。
```

### 三种典型场景

**先探索，不实施：**

```
使用 $design-taste-skill 为我的产品设计主界面方向。
我想要克制、清晰的氛围，避免霓虹和过度装饰。
给出三个构图与信息组织不同的概念，说明各自如何突出主操作。
本轮只提供概念与 brief，等我选择后再实现。
```

**在已有方向下完善页面：**

```
使用 $design-taste-skill 改进产品详情页。
保留现有品牌色和内容，采用偏编辑式的布局与清楚的字体层级。
无需重新探索方向。先实现关键视图，再用截图找出最影响效果的三个问题。
```

**专注于去 AI 味：**

```
使用 $design-taste-skill 清除当前页面的 AI 味。
保留业务功能与必要状态提示，检查靛紫渐变、玻璃拟态、emoji 泛滥、发明式数据。
优先通过删减和调整层级改善体验，不增加新的视觉素材。
```

---

## 扫描器规则说明

- **扫描范围**：仅前端源码（`.html .css .scss .tsx .jsx .ts .js .vue .svelte .astro .md .mdx .php .twig` 及 `tailwind.config.*`），跳过 `node_modules dist build .git out .next .astro coverage vendor`、`*.min.*` 与 lockfile。
- **抑制指令**：用户为某命中辩护后，在源码中用注释固化决定——`deslop-ignore`（本行）、`deslop-ignore-next-line`、`deslop-ignore-file`，各自可加 tell id（如 `/* deslop-ignore-next-line 06 */`）。优先用带 id 的形式。
- **扩展**：`--rules=extra.mjs` 加载额外 tell，用于语言特定的文案规则（英文模式打不中非英文 slop）。注意 JavaScript 的 `\b` 仅限 ASCII。

---

## 来源与致谢

本 skill 综合改编自三个开源项目：

| 项目 | 许可证 | 贡献 |
|------|--------|------|
| [yetone/kill-ai-slop](https://github.com/yetone/kill-ai-slop) | Apache-2.0 | 35 个 AI-slop tell 的清单与扫描器 |
| [houxin0010/distinctive-ai-design](https://github.com/houxin0010/distinctive-ai-design) | — | 探索→定义→交付工作流与独立截图评审 |
| [Leonxlnx/taste-skill](https://github.com/Leonxlnx/taste-skill) | MIT | 行业分类、真实照片/真实 UI、浏览器校验的 art direction |

本 skill 是独立的执行性改编，不包含上述项目的原文全文。如参考其许可证要求，请在衍生作品中保留相应版权声明。

---

## License

MIT License · Copyright (c) 2026
