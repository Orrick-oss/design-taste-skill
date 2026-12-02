#!/usr/bin/env node
/**
 * design-taste-skill 扫描器
 *
 * 纯 Node（无依赖）、只读，扫描前端源码中 35 个 "AI 味" tell 的代码级信号。
 * 输出按 tell 分组的 file:line 命中。它是一张起点地图，不是结论——每个命中都需人工确认。
 *
 * 用法：
 *   node scan.mjs path/to/project               # 分组可读报告
 *   node scan.mjs path/to/project --json        # 机器可读
 *   node scan.mjs path/to/project --only=01,06  # 按 tell id 过滤
 *   node scan.mjs path/to/project --skip=19     # 跳过某 tell
 *   node scan.mjs path/to/project --exclude=legacy  # 排除路径子串
 *   node scan.mjs path/to/project --rules=extra.mjs # 加载额外 tell
 */

import { readdirSync, readFileSync, statSync, existsSync } from "node:fs";
import { join, relative, extname } from "node:path";

// ---------------------------------------------------------------------------
// tell 定义：每个 tell 有 id、名称、一组正则（不区分大小写）。
// 与 references/detection.md 对应。字符串模式统一 ci 编译。
// ---------------------------------------------------------------------------

const TELLS = [
  {
    id: "01",
    name: "Indigo→violet gradient",
    patterns: [
      /from-(indigo|violet|purple|fuchsia)-[0-9]+\s*.*to-(purple|violet|fuchsia|pink)-[0-9]+/i,
      /(linear-gradient|bg-gradient)[^;]*(#6366f1|#8b5cf6|#a855f7|#7c3aed)/i,
      /shadow-(purple|violet|indigo)-[0-9]+\/[0-9]+/i,
    ],
  },
  {
    id: "02",
    name: "Gradient headline text",
    patterns: [
      /bg-clip-text[\s\S]{0,40}text-transparent|text-transparent[\s\S]{0,40}bg-clip-text/i,
      /(-webkit-)?background-clip:\s*text/i,
      /-webkit-text-fill-color:\s*transparent/i,
    ],
  },
  {
    id: "03",
    name: "Warm 'cozy' palette",
    patterns: [
      /\b(amber|orange|stone)-(50|100|200|300)\b/i,
      /bg-\[#(fdf6ec|fef3e2|faf3e8|fff7ed|fdf4e3)\]/i,
      /text-amber-[0-9]+|border-amber-[0-9]+/i,
    ],
  },
  {
    id: "04",
    name: "Default semantic palette",
    patterns: [
      /bg-(blue|indigo)-50|bg-amber-50|bg-green-50|bg-emerald-50|bg-red-50/i,
      /info.*blue|warning.*amber|success.*green|error.*red/i,
    ],
  },
  {
    id: "05",
    name: "One-hue status box",
    patterns: [
      /bg-(red|amber|yellow|green)-[0-9]+\/(5|10|15|20)/i,
      /(error|warning|success)[^\n]{0,40}(red|amber|yellow|green)-[0-9]+/i,
    ],
  },
  {
    id: "06",
    name: "Gradients as atmosphere",
    patterns: [
      /radial-gradient|bg-\[radial-gradient/i,
      /linear-gradient[^;]*(to bottom|180deg|to top)/i,
      /repeating-(linear|radial)-gradient/i,
      /bg-gradient-to-(br|tr|bl|tl)\b[\s\S]{0,40}from-(emerald|green|teal|cyan|purple|violet|fuchsia)-\d+\/(5|10|15|20|25)/i,
      /box-shadow:[^;]*(#(6366f1|8b5cf6|a855f7|22d3ee|06b6d4)|rgba?\(139|rgba?\(168)/i,
    ],
  },
  {
    id: "07",
    name: "Serif-italic on one word",
    patterns: [
      /font-serif|font-family:\s*(georgia|"?playfair|"?lora|"?cormorant)/i,
    ],
  },
  {
    id: "08",
    name: "Serif where sans belongs",
    patterns: [
      /font-family:\s*[^;]*(playfair|cormorant|lora|"?dm serif|"?libre baskerville)/i,
      /fontFamily[^,;]*(Playfair|Cormorant|Lora)/i,
      /font-serif[^"]{0,60}(italic|text-[4-9]xl)|(italic|text-[4-9]xl)[^"]{0,60}font-serif/i,
    ],
  },
  {
    id: "09",
    name: "Decorative strikes & highlights",
    patterns: [
      /line-through/i,
      /<(mark|s|u|del|strike)[\s>]/i,
      /text-decoration:\s*(line-through|underline)/i,
    ],
  },
  {
    id: "10",
    name: "Kicker above every heading",
    patterns: [
      /uppercase[\s\S]{0,40}tracking-(wide|wider|widest)|tracking-(wide|wider|widest)[\s\S]{0,40}uppercase/i,
      /\b(eyebrow|kicker|overline)\b/i,
    ],
  },
  {
    id: "11",
    name: "Full-sentence display headline",
    patterns: [
      /text-(5|6|7|8|9)xl/i,
      /tracking-tighter?\b[\s\S]{0,40}font-(extrabold|black)|font-(extrabold|black)[\s\S]{0,40}tracking-tighter?\b/i,
      /letter-spacing:\s*-0?\.0[5-9]/i,
    ],
  },
  {
    id: "12",
    name: "Flat type hierarchy",
    patterns: [
      // 视觉判断为主；这里仅做弱信号（14-18px 字号密度）。
      /font-size:\s*1[4-8]px/gi,
    ],
  },
  {
    id: "13",
    name: "Highlighted keywords",
    patterns: [
      /<(strong|b|em|span)[^>]*class="[^"]*(font|text|bg|color)/i,
    ],
  },
  {
    id: "14",
    name: "AI copywriting voice",
    patterns: [
      /not just [^.\n]{0,60}[-—–][^.\n]{0,60}it.?s|not only [^.\n]{0,60}[-—–]/i,
      /say goodbye to|unleash|supercharge|revolutioni[sz]e|game-?chang|level up|turbocharge|skyrocket/i,
      /seamless|frictionless|effortless|cutting-?edge|world-?class|next-?gen/i,
      /(streamline|empower|elevate|transform)\s+(your|the)\s+(workflow|experience|journey)/i,
    ],
  },
  {
    id: "15",
    name: "Emoji everywhere",
    patterns: [
      /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}]/u,
    ],
  },
  {
    id: "16",
    name: "Glowing status dot",
    patterns: [
      /animate-(ping|pulse)/i,
      /shadow-(green|emerald|red)-(400|500)\/[0-9]+/i,
    ],
  },
  {
    id: "17",
    name: "Rounded card, colored left border",
    patterns: [
      /border-l-(2|4)\s+border-(blue|green|amber|purple|indigo|red|yellow)-[0-9]+/i,
      /(note|tip|info|warning|success|danger|error)[^"]{0,40}border-l-/i,
    ],
  },
  {
    id: "18",
    name: "Rounded-square icon tiles",
    patterns: [
      /rounded-(xl|2xl|lg)[^"]{0,40}(p|padding)[^"]{0,40}bg-(indigo|purple|blue|pink)-(50|100)/i,
      /<svg[^>]*(width|height)="(9[6-9]|[1-9][0-9]{2})"/i,
    ],
  },
  {
    id: "19",
    name: "Max radius + glassmorphism",
    patterns: [
      /rounded-full/i,
      /backdrop-blur|backdrop-filter:\s*blur|bg-white\/(5|10|20|30)|bg-black\/(5|10|20|30)/i,
      /border-radius:\s*(9999px|50%|2rem|24px)/i,
    ],
  },
  {
    id: "20",
    name: "Oversized drop shadow",
    patterns: [
      /box-shadow:[^;{}]*\b([6-9][0-9]|[0-9]{3,})px/i,
      /shadow-\[[^\]]*\b([6-9][0-9]|[0-9]{3,})px/i,
      /filter:[^;{}]*drop-shadow\([^)]*\b([6-9][0-9]|[0-9]{3,})px/i,
    ],
  },
  {
    id: "21",
    name: "Corners that don't nest",
    patterns: [
      /rounded-(xl|2xl|3xl)/i,
      /border-radius:\s*(1rem|1\.5rem|24px|32px)/i,
    ],
  },
  {
    id: "22",
    name: "Border that dies at the corner",
    patterns: [
      /rounded-(lg|xl|2xl|3xl)[^"]{0,60}overflow-(hidden|clip)|overflow-(hidden|clip)[^"]{0,60}rounded-(lg|xl|2xl|3xl)/i,
      /clip-path:\s*inset\([^)]*round/i,
      /border-[trbl]\b[^"]{0,60}rounded-(lg|xl|2xl|3xl)|rounded-(lg|xl|2xl|3xl)[^"]{0,60}border-[trbl]\b/i,
    ],
  },
  {
    id: "23",
    name: "Badge & pill spam",
    patterns: [
      /rounded-full[\s\S]{0,60}(bg-(indigo|purple|green|amber|pink)-(50|100|200))/i,
      />(\s*[\u{2728}\u{1F525}\u{1F389}\u{1F680}]\s*)?(new|beta|hot|popular|pro|coming soon)\s*</iu,
    ],
  },
  {
    id: "24",
    name: "AI-drawn SVG icons",
    patterns: [
      /(mascot|blob|logo)\.svg/i,
    ],
  },
  {
    id: "25",
    name: "Icon in a tint of itself",
    patterns: [
      /(bg|text)-(indigo|purple|blue|green|amber)-(50|100|200)[^"]{0,40}<svg|<svg[^"]{0,40}(bg|text)-(indigo|purple|blue|green|amber)-(50|100|200)/i,
    ],
  },
  {
    id: "26",
    name: "The springy hover",
    patterns: [
      /transition-all/i,
      /hover:scale-(10[5-9]|11[0-9]|12[0-9])/i,
      /hover:-translate-y-[0-9]/i,
      /duration-(500|700|1000)/i,
    ],
  },
  {
    id: "27",
    name: "The wobbling spinner",
    patterns: [
      /@keyframes\s+\w*spin\w*[^}]*transform:\s*(translate\([^)]*\))?\s*rotate/i,
      /animation:\s*spin[^;]*transform:\s*translate/i,
    ],
  },
  {
    id: "28",
    name: "The all-caps card grid",
    patterns: [
      /grid[^"]{0,60}grid-cols-[236]/i,
      /uppercase[^"]{0,40}text-(xs|sm)[^"]{0,40}(tracking|font-bold)/i,
    ],
  },
  {
    id: "29",
    name: "The invented stat row",
    patterns: [
      />\s*(10k?\+?|99\.9%?|24\/7|100%|1M\+?|million|billion)\s*</i,
      /(uptime|developers|customers|users)\s*(\+|\%|k)/i,
    ],
  },
  {
    id: "30",
    name: "The 01/02/03 section markers",
    patterns: [
      /(01|02|03|04|05|06)[^"]{0,20}(text-(xs|sm)|font-(bold|semibold))/i,
    ],
  },
  {
    id: "31",
    name: "Cards inside cards",
    patterns: [
      // 视觉判断为主，弱信号：同区域内多个 rounded+shadow/bg-white 表面。
      /rounded-(xl|2xl|lg)[\s\S]{0,40}(bg-white|shadow)[\s\S]{0,40}rounded-(xl|2xl|lg)/i,
    ],
  },
  {
    id: "32",
    name: "One gap everywhere",
    patterns: [
      // 视觉判断，无可靠正则；保留占位，人工检查。
    ],
  },
  {
    id: "33",
    name: "Inter everywhere",
    patterns: [
      /font-family:\s*[^;]*Inter[^;]*/i,
      /"(Inter|Space Grotesk)"/i,
      /fontFamily[^,;]*(Inter|Space Grotesk)/i,
    ],
  },
  {
    id: "34",
    name: "The tasteful terminal",
    patterns: [
      /(monospace|font-mono)[^"]{0,40}(hero|welcome|title)/i,
      /[╔╗╚╝┌┐└┘]/,
    ],
  },
  {
    id: "35",
    name: "The editorial dashboard",
    patterns: [
      /font-serif[^"]{0,60}(dashboard|chart|table|grid|metric|stat)/i,
      /(dashboard|chart|table|metric)[^"]{0,60}font-serif/i,
    ],
  },
];

// ---------------------------------------------------------------------------
// 配置解析
// ---------------------------------------------------------------------------

const EXTENSIONS = new Set([
  ".html", ".css", ".scss", ".tsx", ".jsx", ".ts", ".js", ".vue",
  ".svelte", ".astro", ".md", ".mdx", ".php", ".twig",
]);

const SKIP_DIRS = new Set([
  "node_modules", "dist", "build", ".git", "out", ".next", ".astro",
  "coverage", "vendor",
]);

function parseArgs(argv) {
  const opts = { only: null, skip: null, exclude: [], rules: null, json: false, target: null };
  const positional = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--json") opts.json = true;
    else if (a.startsWith("--only=")) opts.only = new Set(a.slice(7).split(",").map((s) => s.trim()).filter(Boolean));
    else if (a.startsWith("--skip=")) opts.skip = new Set(a.slice(7).split(",").map((s) => s.trim()).filter(Boolean));
    else if (a.startsWith("--exclude=")) opts.exclude.push(a.slice(10));
    else if (a.startsWith("--rules=")) opts.rules = a.slice(8);
    else if (!a.startsWith("--")) positional.push(a);
  }
  opts.target = positional[0];
  return opts;
}

function isSuppressed(lines, lineIdx, tellId) {
  const line = lines[lineIdx] || "";
  if (/deslop-ignore-file\b/.test(line)) return true;
  if (/deslop-ignore\b/.test(line)) return true;
  if (lineIdx > 0 && /deslop-ignore-next-line\b/.test(lines[lineIdx - 1])) return true;
  return false;
}

function walk(dir, exclude, out) {
  let entries;
  try {
    entries = readdirSync(dir);
  } catch {
    return;
  }
  for (const name of entries) {
    const full = join(dir, name);
    const rel = relative(process.cwd(), full).replace(/\\/g, "/");
    if (exclude.some((e) => rel.includes(e))) continue;
    let st;
    try {
      st = statSync(full);
    } catch {
      continue;
    }
    if (st.isDirectory()) {
      if (SKIP_DIRS.has(name)) continue;
      walk(full, exclude, out);
    } else if (st.isFile()) {
      const ext = extname(name).toLowerCase();
      if (!EXTENSIONS.has(ext)) continue;
      if (/\.min\./.test(name)) continue;
      if (/^(package-lock|yarn\.lock|pnpm-lock|.*\.lock)$/.test(name)) continue;
      out.push(full);
    }
  }
}

// ---------------------------------------------------------------------------
// 主流程
// ---------------------------------------------------------------------------

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (!opts.target) {
    console.error("用法: node scan.mjs <path/to/project> [--json] [--only=01,06] [--skip=19] [--exclude=legacy] [--rules=extra.mjs]");
    process.exit(2);
  }

  let tells = TELLS;
  if (opts.rules) {
    const extraPath = join(process.cwd(), opts.rules);
    if (existsSync(extraPath)) {
      try {
        const mod = await import(extraPath);
        const extra = mod.default || mod;
        if (Array.isArray(extra)) tells = tells.concat(extra);
      } catch (e) {
        console.error(`加载额外规则失败: ${e.message}`);
      }
    }
  }

  const files = [];
  walk(opts.target, opts.exclude, files);

  const results = []; // { tell, id, file, line, text }
  for (const file of files) {
    let content;
    try {
      content = readFileSync(file, "utf8");
    } catch {
      continue;
    }
    const lines = content.split("\n");
    const rel = relative(process.cwd(), file).replace(/\\/g, "/");
    for (const tell of tells) {
      if (opts.only && !opts.only.has(tell.id)) continue;
      if (opts.skip && opts.skip.has(tell.id)) continue;
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        if (!line) continue;
        if (isSuppressed(lines, i, tell.id)) continue;
        for (const re of tell.patterns) {
          if (re.test(line)) {
            results.push({ id: tell.id, name: tell.name, file: rel, line: i + 1, text: line.trim().slice(0, 120) });
            break;
          }
        }
      }
    }
  }

  if (opts.json) {
    console.log(JSON.stringify(results, null, 2));
    return;
  }

  if (results.length === 0) {
    console.log("未发现 AI 味信号。");
    return;
  }

  // 按 tell 分组输出
  const grouped = new Map();
  for (const r of results) {
    if (!grouped.has(r.id)) grouped.set(r.id, []);
    grouped.get(r.id).push(r);
  }
  let total = 0;
  for (const [id, hits] of grouped) {
    total += hits.length;
    console.log(`\n${id} · ${hits[0].name} (${hits.length})`);
    for (const h of hits) {
      console.log(`  ${h.file}:${h.line}  ${h.text}`);
    }
  }
  console.log(`\n共 ${grouped.size} 类，${total} 处命中。每条都是线索，请打开文件确认是 slop 还是刻意为之。`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
