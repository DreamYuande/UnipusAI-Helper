/**
 * 全站唯一真实数据源。所有版本、链接与内容均来自仓库 README 与
 * userscript/README.md，不包含虚构下载量或 Star 数。
 */

export const site = {
  name: 'UnipusAI-Helper',
  version: 'v1.0.0-rc.6',
  versionLabel: 'v1.0.0-rc.6',
  license: 'AGPLv3',
  repoUrl: 'https://github.com/DreamYuande/UnipusAI-Helper',
  installUrl:
    'https://github.com/DreamYuande/UnipusAI-Helper/releases/latest/download/unipus-ai-helper.user.js',
  releasesUrl: 'https://github.com/DreamYuande/UnipusAI-Helper/releases',
  issuesUrl: 'https://github.com/DreamYuande/UnipusAI-Helper/issues',
  changelogUrl:
    'https://github.com/DreamYuande/UnipusAI-Helper/blob/main/CHANGELOG.md',
  licenseUrl:
    'https://github.com/DreamYuande/UnipusAI-Helper/blob/main/LICENSE',
  tampermonkeyUrl: 'https://www.tampermonkey.net/',
  scriptcatUrl: 'https://docs.scriptcat.org/',
  ucloudUrl: 'https://ucloud.unipus.cn/home',
  demoCourseUrl:
    'https://ucloud.unipus.cn/app/cmgt/resource-detail/nhce_v4_rw_3',
  starUrl: 'https://github.com/DreamYuande/UnipusAI-Helper',
} as const;

export const navItems = [
  { label: '特性', href: '#architecture' },
  { label: '控分', href: '#labs' },
  { label: '题型', href: '#questions' },
  { label: '安装', href: '#install' },
  { label: '问答', href: '#faq' },
] as const;

export const heroCopy = {
  status: 'Userscript v1.0.0-rc.6',
  titleLineOne: 'UnipusAI-Helper',
  titleLineTwoBefore: 'U校园全自动',
  titleGradient: '学习助手',
  titleLineTwoAfter: '',
  subtitle: '把繁琐的题目交给它，把时间还给自己。',
  primaryCta: '一键安装 (.user.js)',
  secondaryCta: '安装指南',
} as const;

export interface ReadmeBadge {
  alt: string;
  src: string;
  href?: string;
}

export const readmeBadges: readonly ReadmeBadge[] = [
  {
    alt: 'Userscript v1.0.0-rc.6',
    src: 'https://img.shields.io/badge/userscript-v1.0.0--rc.6-007AFF',
    href: site.releasesUrl,
  },
  {
    alt: 'License AGPLv3',
    src: 'https://img.shields.io/badge/license-AGPLv3-blue.svg',
    href: site.licenseUrl,
  },
  {
    alt: 'Release 下载量',
    src: 'https://img.shields.io/github/downloads/DreamYuande/UnipusAI-Helper/total?label=Release%20%E4%B8%8B%E8%BD%BD%E9%87%8F&color=brightgreen',
  },
  {
    alt: 'jsDelivr 加载量',
    src: 'https://img.shields.io/jsdelivr/gh/hy/DreamYuande/UnipusAI-Helper?label=jsDelivr%20%E5%8A%A0%E8%BD%BD%E9%87%8F&color=blue',
  },
];

export const heroSpecs = [
  '零依赖',
  'v2 / v3 双代引擎',
  'Shadow DOM',
  'AGPLv3 开源',
] as const;

/* ------------------------------------------------------------ install guide */

export interface ScriptManager {
  id: string;
  name: string;
  cn: string;
  recommended: boolean;
  browsers: string[];
  href: string;
}

export const scriptManagers: ScriptManager[] = [
  {
    id: 'tampermonkey',
    name: 'Tampermonkey',
    cn: '油猴 / 篡改猴',
    recommended: true,
    browsers: ['Edge', 'Chrome', 'Firefox', 'Safari'],
    href: site.tampermonkeyUrl,
  },
  {
    id: 'scriptcat',
    name: 'ScriptCat',
    cn: '脚本猫',
    recommended: false,
    browsers: ['Edge', 'Chrome'],
    href: site.scriptcatUrl,
  },
];

export interface InstallScreenshot {
  id: string;
  src: string;
  width: number;
  height: number;
  alt: string;
  caption: string;
}

export const installScreenshots: InstallScreenshot[] = [
  {
    id: 'tampermonkey1',
    src: './images/tampermonkey1.png',
    width: 1045,
    height: 238,
    alt: '在浏览器扩展管理页点击篡改猴「详细信息」',
    caption: '① 点击篡改猴「详细信息」',
  },
  {
    id: 'tampermonkey2',
    src: './images/tampermonkey2.png',
    width: 1054,
    height: 556,
    alt: '在篡改猴扩展详情页开启「允许用户脚本」开关',
    caption: '② 开启「允许用户脚本」开关',
  },
  {
    id: 'tampermonkey3',
    src: './images/tampermonkey3.png',
    width: 929,
    height: 570,
    alt: '油猴跨源资源访问提示：选择总是允许全部域名',
    caption: '跨源资源访问：选择「总是允许全部域名」（推荐）',
  },
];

export const sourceBuildCommands = [
  'cd userscript',
  'npm install',
  'npm run build',
] as const;

/* ----------------------------------------------------------------- coverage */

export interface QuestionCategory {
  id: string;
  label: string;
  strategy: string;
  items: string[];
}

export const questionCategories: QuestionCategory[] = [
  {
    id: 'objective',
    label: '客观选择与判断',
    strategy: '自动解析并点击作答',
    items: [
      '单选',
      '多选',
      '判断 / 判断改错',
      '听力 / 视频选择',
      '词汇测试',
      '独立单元测试 / iTest',
    ],
  },
  {
    id: 'fill',
    label: '填空与词汇',
    strategy: '结合上下文分批作答',
    items: [
      '普通填空',
      '听力填空 / 听写',
      '选词填空',
      '下拉 / 图片下拉',
      '首字母填空',
      '中文括注填空',
      '词汇闪卡',
    ],
  },
  {
    id: 'match',
    label: '匹配与排序',
    strategy: '识别关系并拖拽排序',
    items: [
      '人物 / 信息匹配',
      '段落信息匹配',
      '拖拽排序',
      'React Flow 连线匹配',
    ],
  },
  {
    id: 'reading',
    label: '阅读与主观写作',
    strategy: '生成答案并写入页面',
    items: [
      '阅读问答',
      'My Voice 文本回答',
      '翻译',
      '写作',
      '看视频写 Summary',
      '讨论区发帖',
      '量表 / 滑块 / 星级自评',
      '自评清单',
    ],
  },
  {
    id: 'media',
    label: '音视频与口语录音',
    strategy: '原声直注与多模态',
    items: [
      '音视频学习与弹窗题',
      '词汇 / 句子 / 段落跟读',
      '视频逐句配音',
      '对话挖空口语',
      '角色扮演',
      '开放 / 限时自主口语',
      '带图口语',
    ],
  },
];

/* ---------------------------------------------------------------------- faq */

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const faqItems: FaqItem[] = [
  {
    id: 'cross-origin',
    question: '请求 AI 或官方答案时弹出「跨源资源」怎么办？',
    answer:
      '点击「总是允许全部域名」即可；若误点拒绝，可在油猴脚本设置的用户域名白名单中重新允许。',
  },
  {
    id: 'not-visible',
    question: '装了脚本但页面没有出现悬浮工作台？',
    answer:
      '先在扩展详情页开启「允许用户脚本」，再刷新 U校园；也可以从脚本菜单重新显示工作台。',
  },
  {
    id: 'v3-no-response',
    question: '新版 course-v3 答题无反应？',
    answer:
      '不要给脚本添加 @noframes，它需要同时注入 ipub.unipus.cn；确认跨源授权后刷新页面。',
  },
  {
    id: 'no-api',
    question: '不配置大模型 API 也能用吗？',
    answer:
      '可以，官方答案覆盖客观题。主观题或未命中题需配置 OpenAI 兼容接口；关闭官方答案接口即可纯 AI 作答。',
  },
  {
    id: 'speech',
    question: '听力转写与无样音口语怎么处理？',
    answer:
      '自带样音的跟读会直接注入原声；听力转写与自由口语需在进阶设置配置 STT / TTS，未配置会安全跳过。AI 与 STT 均为 DeepSeek 官方接口时，STT Key 留空即可复用上方 API Key。',
  },
  {
    id: 'privacy',
    question: '我的 API Key 和 Token 会被上传吗？',
    answer:
      '不会，所有配置只保存在脚本管理器本地；导出 JSON 分享前请清空密钥。',
  },
];

/* ------------------------------------------------------------------ footer */

export interface Acknowledgement {
  name: string;
  href: string;
}

export const acknowledgements: Acknowledgement[] = [
  {
    name: 'YSJohnson（上游原作者）',
    href: 'https://github.com/YSJohnson/UnipusAI-Helper',
  },
  {
    name: 'UnipusAI',
    href: 'https://github.com/Zzj-klwgxdz/UnipusAI',
  },
  {
    name: 'MyUserScripts',
    href: 'https://github.com/SSmJaE/MyUserScripts',
  },
  {
    name: 'UnipusHelperPro',
    href: 'https://github.com/Duster-Cule/UnipusHelperPro',
  },
  {
    name: 'TG 小树屋',
    href: 'https://t.me/xiaoshuwu/9057',
  },
];
