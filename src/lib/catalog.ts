import gradientCover from '#lib/images/gradient.webp';
import jsonCover from '#lib/images/json.webp';
import particlesCover from '#lib/images/particles.webp';
import terrainCover from '#lib/images/terrain.webp';
import trailsCover from '#lib/images/trails.webp';
import type { RouteId } from '$app/types';

export const categories = { tool: '实用工具', experiment: '交互实验' } as const;
export type Category = keyof typeof categories;

interface ProjectInfo {
  title: string;
  english: string;
  description: string;
  keywords: string[];
  guide: { tech: string; tryIt: string; method: string; tradeoff: string };
}

export type Project = ProjectInfo &
  (
    | {
        category: 'tool';
        route: Extract<RouteId, `/tools/${string}`>;
        icon: 'json' | 'regex' | 'time' | 'codec' | 'color';
        cover?: string;
      }
    | {
        category: 'experiment';
        route: Extract<RouteId, `/lab/${string}`>;
        cover: string;
        icon?: never;
      }
  );

export const projects = {
  json: {
    guide: {
      tech: 'Web Worker',
      tryIt: '在示例里试试尾逗号，再打开 JSON Schema 校验，改掉一个字段的类型。',
      method:
        '普通格式化走轻量路径。开启校验或输入超过阈值时，后台线程接手分析，主线程继续处理输入。',
      tradeoff: '连续编辑可能让旧结果晚到。每次分析都带请求编号，界面只采纳最近一次的结果。',
    },
    title: 'JSON 格式化',
    english: 'JSON Formatter',
    description: '格式化、压缩和校验 JSON，数据始终留在浏览器。',
    category: 'tool',
    route: '/tools/json',
    keywords: ['JSONC', 'Schema', '开发', '数据'],
    cover: jsonCover,
    icon: 'json',
  },
  gradient: {
    guide: {
      tech: 'CSS 渐变',
      tryIt: '拖动角度，换一组颜色，把生成的 CSS 复制进自己的页面。',
      method:
        '渐变的颜色和角度来自同一组参数。预览和导出的代码共用样式定义，光斑也随代码一起复制。',
      tradeoff:
        '选择 CSS 而非固定尺寸的图片，背景可以跟着容器变化。宽高比不同时，光斑的实际覆盖范围也会变化。',
    },
    title: '渐变实验室',
    english: 'CSS Gradient Lab',
    description: '调整颜色与角度，实时预览并复制 CSS 渐变。',
    category: 'experiment',
    route: '/lab/css',
    keywords: ['颜色', '设计', 'CSS', '配色'],
    cover: gradientCover,
  },
  terrain: {
    guide: {
      tech: '三维网格 · OBJ',
      tryIt: '选中涟漪，拖动山体换个角度，再调高网格密度看看细节。',
      method:
        '先在规则网格上计算高度，再把顶点连接成面。屏幕上的旋转只作用于投影，OBJ 导出使用原始顶点。',
      tradeoff:
        '密度翻倍时，网格面数会变成四倍。把视角和模型分开，转动预览就不会意外改变导出朝向。',
    },
    title: '线框地形',
    english: 'Wireframe Terrain',
    description: '拖动旋转地形，调节网格并导出 OBJ 模型。',
    category: 'experiment',
    route: '/lab/terrain',
    keywords: ['生成艺术', 'Canvas', '地形', '3D', '原型', '模型', 'OBJ', '火山口', '涟漪'],
    cover: terrainCover,
  },
  trails: {
    guide: {
      tech: 'Canvas 2D',
      tryIt: '选一组配色，播放光轨，在喜欢的瞬间暂停。试试把它做成手机壁纸。',
      method: '三组贝塞尔曲线叠加发光。预览和导出使用同一组绘制参数，导出时按目标分辨率重绘。',
      tradeoff:
        '预览用较小的画布，让拖动更轻快。分享链接只记录参数，打开后由浏览器重画，无需上传图片。',
    },
    title: '光轨壁纸',
    english: 'Light Trails',
    description: '调节光带的色彩和曲线，生成桌面、手机或方形壁纸。',
    category: 'experiment',
    route: '/lab/trails',
    keywords: ['壁纸', '光轨', '生成艺术', '高清', '4K', 'PNG', 'Canvas', 'wallpaper'],
    cover: trailsCover,
  },
  regex: {
    guide: {
      tech: 'Worker · 正则匹配',
      tryIt: '打开日期示例，点下一处匹配，看看命名分组怎样参与替换。',
      method:
        '匹配在独立线程中执行。上一次搜索还没完成就开始编辑时，页面会终止旧线程，避免过期结果覆盖新输入。',
      tradeoff:
        '复杂表达式可能长时间占用线程。设置执行时限并限制输出规模，超限时给出提示，保留输入供你继续修改。',
    },
    title: '正则调试',
    english: 'Regex Studio',
    description: '高亮匹配、查看捕获分组，预览替换结果。',
    category: 'tool',
    route: '/tools/regex',
    icon: 'regex',
    keywords: ['正则表达式', '匹配', '分组', '替换', 'RegExp', 'JavaScript'],
  },
  time: {
    guide: {
      tech: 'Intl · 时区',
      tryIt: '输入 0，观察同一个瞬间在上海和纽约的日期，再把时间往后推一小时。',
      method:
        '先把输入转换为统一的毫秒时间，再按各个时区分别格式化。日期中的时区偏移在解析时处理。',
      tradeoff: '纯数字可能代表秒或毫秒。自动判断方便粘贴，保留手动选项可以消除早期时间戳的歧义。',
    },
    title: '时间戳转换',
    english: 'Unix Time',
    description: '在秒、毫秒与 ISO 时间之间转换，对照不同时区的钟点。',
    category: 'tool',
    route: '/tools/time',
    icon: 'time',
    keywords: ['时区', '时间戳', '日期', 'UTC', 'timestamp', 'ISO 8601'],
  },
  codec: {
    guide: {
      tech: 'UTF-8 · 字节',
      tryIt: '输入一个表情，看看它占几个字节，再交换输入与输出做一次反向转换。',
      method:
        '先把文字编码成 UTF-8 字节，Base64 和十六进制处理的是这组字节。下方的字节预览可以验证转换过程。',
      tradeoff:
        '直接对字符做字节运算会丢失中文和表情。遇到无效输入时保留原文，先说明问题再让使用者决定如何修改。',
    },
    title: '文本编解码',
    english: 'Text Codec',
    description: '转换 Base64、URL、十六进制和 JSON 字符串，检查 UTF-8 字节。',
    category: 'tool',
    route: '/tools/codec',
    icon: 'codec',
    keywords: ['Base64URL', '编码', '解码', '转义', 'Hex', 'Unicode', 'encode', 'decode'],
  },
  color: {
    guide: {
      tech: 'sRGB · 对比度',
      tryIt: '把背景改成 #fff，前景输入 rgb(103 123 117)，观察它为什么没有通过正文 AA。',
      method:
        '先把输入统一到同一份 sRGB 颜色值，再计算相对亮度和对比度。预览、色阶和导出共用这一结果。',
      tradeoff:
        '阈值附近的四舍五入可能误导判断。通过与否按实际比值决定，显示值向下截取两位，避免把未通过的结果显示成达标。',
    },
    title: '配色工作室',
    english: 'Color Studio',
    description: '转换颜色格式，检查文字对比度，生成可复用的色阶。',
    category: 'tool',
    route: '/tools/color',
    icon: 'color',
    keywords: ['配色', '颜色', '调色板', 'HEX', 'RGB', 'HSL', '色阶', '对比度', 'CSS', 'WCAG'],
  },
  particles: {
    guide: {
      tech: 'Canvas · 粒子轨迹',
      tryIt: '切到极光，拖动涡心。停下来，用方向键慢慢调整构图。',
      method: '每个粒子有固定的初始参数。用时间和涡心位置计算轨迹，再分层绘制出远近不同的光点。',
      tradeoff:
        '固定初始参数让暂停后调整画面更可控。用有限的轨迹采样表现流动，平衡光尾细节和每帧的绘制成本。',
    },
    title: '粒子流场',
    english: 'Particle Field',
    description: '用指针牵引粒子，调节流动轨迹，导出喜欢的瞬间。',
    category: 'experiment',
    route: '/lab/particles',
    cover: particlesCover,
    keywords: ['粒子', '生成艺术', '星涡', '极光', 'Canvas', '动画', 'PNG', 'particle'],
  },
} satisfies Record<string, Project>;

export const projectList: Project[] = Object.values(projects);

export function filterProjects(query: string, category: Category | 'all') {
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const matches = projectList.filter((project) => {
    const searchable = [
      project.title,
      project.english,
      project.description,
      categories[project.category],
      ...project.keywords,
    ]
      .join(' ')
      .toLowerCase();
    return (
      (category === 'all' || project.category === category) &&
      words.every((word) => searchable.includes(word))
    );
  });
  // Keep catalog order within the same relevance tier.
  function titleMatch(p: Project) {
    const label = `${p.title} ${p.english}`.toLowerCase();
    return words.every((word) => label.includes(word));
  }
  return words.length
    ? matches.sort((a, b) => Number(titleMatch(b)) - Number(titleMatch(a)))
    : matches;
}
