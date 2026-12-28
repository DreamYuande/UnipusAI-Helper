<p align="center">
  <img src="website/public/favicon.svg" alt="UnipusAI-Helper" width="88" height="88" />
</p>

<h1 align="center">UnipusAI-Helper</h1>

<p align="center">
  U校园 AI 版自动化学习助手。把繁琐的题目交给它，把时间还给自己。
</p>

> [!NOTE]
> 本仓库 [DreamYuande/UnipusAI-Helper](https://github.com/DreamYuande/UnipusAI-Helper) 是 [YSJohnson/UnipusAI-Helper](https://github.com/YSJohnson/UnipusAI-Helper) 的修改版，目前仅维护 **油猴 / 脚本猫版（Userscript）**，已移除 Python 桌面版代码与文档。在原版基础上新增了 **DeepSeek ASR** 在线语音转写兼容（修改日期：2026-12-24）、**Cloudflare Workers AI** 整段语音转写与每日免费额度显示、已完成任务重做时被误跳过的修复、按模型能力选择的**思考强度**与思考 token 预算、正确率优先的提示词、**DeepSeek 官方 AI 与官方 ASR 复用同一个 API Key**，以及**脚本内检查更新**（标题栏/设置页按钮、扩展菜单命令与每日静默检查，修改日期：2026-12-28）。依原项目许可证，本修改版继续以 [AGPLv3](LICENSE) 开源，并感谢上游原作者 YSJohnson 与上游贡献者。

<p align="center">
  <a href="https://github.com/DreamYuande/UnipusAI-Helper/releases/latest/download/unipus-ai-helper.user.js"><img alt="Userscript" src="https://img.shields.io/badge/userscript-v1.0.0-007AFF"></a>
  <a href="LICENSE"><img alt="License" src="https://img.shields.io/badge/license-AGPLv3-blue.svg"></a>
  <a href="https://github.com/DreamYuande/UnipusAI-Helper/stargazers"><img alt="GitHub Stars" src="https://img.shields.io/github/stars/DreamYuande/UnipusAI-Helper?label=Stars&color=yellow"></a>
  <img alt="Release 下载量" src="https://img.shields.io/github/downloads/DreamYuande/UnipusAI-Helper/total?label=Release%20%E4%B8%8B%E8%BD%BD%E9%87%8F&color=brightgreen">
  <img alt="jsDelivr 加载量" src="https://img.shields.io/jsdelivr/gh/hy/DreamYuande/UnipusAI-Helper?label=jsDelivr%20%E5%8A%A0%E8%BD%BD%E9%87%8F&color=blue">
</p>

<p align="center">
  <a href="https://github.com/DreamYuande/UnipusAI-Helper/releases/latest/download/unipus-ai-helper.user.js"><b>一键安装脚本</b></a> ·
  <a href="#快速开始">快速开始</a> ·
  <a href="#使用指南">使用指南</a> ·
  <a href="#支持题型">支持题型</a> ·
  <a href="#常见问题">常见问题</a> ·
  <a href="CHANGELOG.md">更新日志</a>
</p>

<br />

| 任务页 | 日志页 | 设置页 | 学习时长 |
| :---: | :---: | :---: | :---: |
| <img src="docs/images/js1.png" alt="任务页" width="210" /> | <img src="docs/images/js2.png" alt="日志页" width="210" /> | <img src="docs/images/js3.png" alt="设置页" width="210" /> | <img src="docs/images/js4.png" alt="学习时长" width="210" /> |

---

## 核心能力

- **双代播放器适配**：覆盖旧版 `course-v2` 与新版 `course-v3`（跨域 iframe），自动感知 SPA 路由切换。
- **官方答案优先 + AI 兜底**：客观题直取官方答案并按天缓存；主观题与未命中题交由 OpenAI 兼容模型作答，内置多家服务商预设与模型拉取。
- **纯浏览器虚拟麦克风**：跟读、配音与角色扮演直接注入教材原声；配合在线 STT / TTS 处理听力转写与开放口语，无需虚拟声卡。
- **自动作答与学习时长**：支持目录扫描、批量断点续跑、目标正确率控分、限流自动停跑，以及独立的学习时长挂机模式。
- **原生悬浮工作台**：Shadow DOM 样式隔离，支持浅 / 深色主题、位置记忆，以及一键导出脱敏日志与页面结构快照。

---

## 快速开始

### 1. 安装脚本管理器并开启权限

安装 [Tampermonkey（篡改猴）](https://www.tampermonkey.net/)或 [ScriptCat（脚本猫）](https://docs.scriptcat.org/)。

Edge / Chrome 首次使用需打开 `edge://extensions/`（或 `chrome://extensions/`）→ 篡改猴 **「详细信息」** → 开启 **「允许用户脚本」**（旧版浏览器开启右上角「开发人员模式」）：

| ① 打开篡改猴「详细信息」 | ② 开启「允许用户脚本」 |
| :---: | :---: |
| ![点击篡改猴详细信息](docs/images/tampermonkey1.png) | ![勾选允许用户脚本](docs/images/tampermonkey2.png) |

### 2. 安装脚本

点击下方链接，在弹出的脚本管理器页面确认安装（脚本管理器会按 `@updateURL` 自动拉取新版；工作台标题栏也有「检查更新」按钮，每天会静默检查一次，也可随时点击覆盖升级）：

- **[安装 `unipus-ai-helper.user.js`（Release 最新版）](https://github.com/DreamYuande/UnipusAI-Helper/releases/latest/download/unipus-ai-helper.user.js)**

<details>
<summary>手动安装或从源码构建</summary>

- **手动拖入**：打开 [Release 安装地址](https://github.com/DreamYuande/UnipusAI-Helper/releases/latest/download/unipus-ai-helper.user.js) 按脚本管理器提示确认安装；也可右键另存 `unipus-ai-helper.user.js` 后拖进浏览器。
- **源码构建（Node.js 18+）**：
  ```bash
  cd userscript && npm install && npm run build
  # 产物输出至 dist/unipus-ai-helper.user.js
  ```
  开发架构、配置项与调试说明见 [userscript/README.md](userscript/README.md)。

</details>

### 3. 首次授权并唤出工作台

1. 登录 [U校园](https://ucloud.unipus.cn/home) 或进入任意课程目录页，页面右下角出现悬浮工作台即安装生效。
2. 首次请求官方答案或大模型接口时，篡改猴会弹出跨源资源访问提示，请点击 **「总是允许全部域名」**（请勿点拒绝或放任超时）。

<p align="center">
  <img src="docs/images/tampermonkey3.png" alt="油猴跨源资源访问提示：点击总是允许全部域名" width="660" />
</p>

> [!NOTE]
> 请勿手动开启 `@noframes`，否则新版 `course-v3`（`ipub.unipus.cn`）跨域答题页面无法注入。

---

## 使用指南

### 1. 配置大模型接口（可选）

大模型用于做主观题/开启了AI兜底的选项 建议填写

- **主观题 / AI 兜底**：切到工作台 **「设置」** 页 → 在 **「选择提供商」** 中选用预设（或保持自定义 OpenAI 兼容接口）→ 填写 **接口地址**、**API Key** 与 **模型名称**（也可点击 **「拉取模型清单」** 直接选择）→ 点击 **「测试接口」** 确认连通 → 点击 **「保存配置」**。
- **按需扩展**：带图题可在「更多模型参数」中开启 **「题目截图答题」** 并搭配多模态模型；AI 接口会按所选模型自动判断是否支持思考——支持时可在「思考强度」选择档位并自动预留思考 token，不支持的模型不发送任何思考参数；听力转写与无样音自由口语可在 **「语音识别与合成 (STT / TTS)」** 中配置在线接口（支持腾讯云 ASR、DeepSeek ASR、Cloudflare Workers AI 与 OpenAI 兼容 Whisper 等；Cloudflare 引擎会在设置页显示每日免费额度及重置时间）。大模型与语音转写都使用 DeepSeek 时：AI 接口选 DeepSeek 官方地址、STT 选 DeepSeek ASR 且 STT Key 留空，会自动复用上方 API Key；若填写了独立 STT Key，则以独立 Key 为准（第三方代理不会复用官方 Key）。

### 2. 进入课程目录页并扫描任务

1. 在浏览器中进入 **「我的课程」** → 选择目标课程，打开展示单元列表的 **「教程目录」** 页面：

2. 在工作台 **「任务」** 页点击 **「扫描全部」** 读取整本教材任务；若只需处理当前所在单元，点击 **「扫描本单元」**。
3. 扫描完成后可逐项勾选，或使用快捷按钮（如 **「未完成必修」**）、状态筛选、关键词搜索与 **「排除不计分」** 快速选定目标任务。

### 3. 批量处理

1. 选好任务后点击 **「批量处理勾选」**，工作台会自动切换到 **「日志」** 页，依次打开任务页、作答、提交并返回目录继续下一项。
2. 每完成一项会自动取消勾选并更新状态与得分；过程中可随时点击 **「停止处理」**，剩余勾选会自动保留，再次点击 **「批量处理勾选」** 即可**断点续跑**。
3. 若提交过快触发平台提交限流，脚本会自动停止批量任务并保留未完成勾选，稍等片刻重新点击即可继续。

### 4. 单页快捷处理与自动提交

1. 如只需处理某一个页面，手动在浏览器中打开目标题目，点击工作台 **「处理当前页」**：

2. 默认开启 **「自动提交」**，作答完成后会在短暂延迟后自动交卷并进入答题小结；若页面按钮结构特殊未命中，日志会提示手动提交：

### 5. 学习时长模式

1. 在工作台 **「任务」** 页顶部将工作模式从 **「自动作答」** 切换为 **「学习时长」**。
2. 选择预设时长或输入自定义分钟数：在目录页扫描勾选题目后点击 **「开始学习时长」** 可自动分段轮播挂机；已打开具体题目页时也可直接点击 **「仅挂当前页」**。
3. 运行中支持自动静音播放、**「跳过本题」** 动态重分摊剩余时长、随时停止与断点续挂。

<details>
<summary>展开查看常用设置项与扩展菜单说明</summary>

#### 常用设置项（工作台「设置」页）

| 设置项 | 默认值 | 说明 |
| --- | --- | --- |
| **官方答案接口** | 开启 | 客观题优先直取官方答案并按天缓存；关闭后切换为纯 AI 作答 |
| **自动提交** | 开启 | 作答完成后自动点击提交；关闭后仅填写不交卷，方便人工核对 |
| **排除不计分** | 关闭 | 扫描与批量勾选时自动跳过不计分任务 |
| **词汇题录音** | 开启 | 开启时逐词跟读录音；关闭时直接翻页不录音 |
| **跳过录音模式** | 关闭 | 可选 `仅跟读`（跳过跟读/配音/角色扮演，保留自由口语）或 `全部录音` |
| **目标正确率** | `100` | 可填单值（如 `85`）或区间（如 `80-90`），按题组配额控分并自动联动放宽重做阈值 |
| **重做阈值与视频倍速** | `80` / `70` / `2` | 折叠项：普通题与录音题低于达标分自动重做，视频播放倍速支持 `0.25–4` |
| **语音识别与合成 (STT / TTS)** | 关闭 | 折叠项：内置 DeepSeek ASR（推荐）、腾讯云 ASR、Cloudflare Workers AI、硅基流动、OpenAI、Groq 等预设；AI 与 STT 均为 DeepSeek 官方接口时，STT Key 留空可复用上方 API Key |
| **调试与配置导入导出** | — | 折叠项：支持调试日志、JSON 配置导入/导出、恢复默认；「设置」页顶部支持切换深色模式 |

#### 脚本管理器扩展菜单

点击浏览器工具栏中的篡改猴 / 脚本猫图标，可直接使用 7 条快捷命令：**显示 / 隐藏工作台**、**折叠 / 展开工作台**、**重置工作台位置**、**快速处理当前页**、**清除官方答案缓存**、**导出当前页面结构快照**、**检查更新**。

</details>

---

## 支持题型

项目已基本完成对 U校园所有主流教材的适配，覆盖新旧双代播放器中的绝大多数题型：

| 类别 | 已适配题型 |
| --- | --- |
| 选择与判断 | 单选、多选、判断、判断改错、听力选择、视频选择、词汇测试、单元测试（含跨域 iTest 试卷） |
| 填空与词汇 | 普通填空、听力填空 / 听写、选词填空、下拉填空（含图片 / 图文下拉）、首字母填空、中文括注填空、词汇闪卡 |
| 匹配与排序 | 人物 / 信息匹配、段落匹配、拖拽排序、React Flow 连线匹配 |
| 阅读与主观题 | 阅读问答、My Voice 文本回答、翻译、写作、视频 Summary、讨论区发帖、量表 / 滑块 / 星级自评、自评清单 |
| 音视频与口语 | 音视频播放、视频弹窗题、词汇 / 句子 / 段落跟读、视频配音、对话挖空口语、角色扮演、开放 / 限时自主口语、带图口语 |

> **不适配范围**：AI 实时口语对话、多文件 / 附件上传类任务会自动识别并跳过。

---

## 常见问题

- **没有出现工作台，或误点了跨源「拒绝」？**
  确认已开启「允许用户脚本」并刷新页面；隐藏后可从扩展菜单点击「显示 / 隐藏工作台」恢复。误点跨源拒绝可在篡改猴管理面板 → 本脚本 →「设置」的域名白名单中重新允许。
- **不想配大模型 API，或想纯 AI 作答？**
  官方答案接口默认开启并覆盖多数客观题，留空 API 即可使用（遇到主观题自动跳过）；想纯 AI 作答在设置中关闭「官方答案接口」即可。
- **听力转写与无样音口语怎么处理？**
  自带原声的跟读、配音与角色扮演无需配置；听力转写与自由 / 限时口语需在「设置 → 进阶选项」配置在线 STT / TTS 接口，未配置时自动跳过。
- **如何控分、跳过录音，以及遇到提交限流怎么办？**
  在设置中调整 `target_accuracy`（如 `85` 或 `80-90`）与 `skip_record_mode`（`follow_aloud` / `all`）。触发平台限流（`600001` / `600002`）时脚本会自动停跑并保留勾选，稍后重新点击继续即可。
- **遇到未适配题型或作答异常如何反馈？**
  带图题请先确认开启 `screenshot` 并使用多模态模型。反馈时请在题目页打开工作台「日志」→ 点击 **「导出结构」** 与 **「导出」**（已自动脱敏），附在 [Issue](https://github.com/DreamYuande/UnipusAI-Helper/issues) 中。

---

## 最新更新 · v1.0.0

首个正式版（继 v1.0.0-rc.6 之后）。本版新增脚本内检查更新，并汇总 1.0 系列正式版能力。

- `[feat]` **脚本内检查更新**：工作台标题栏与「设置 → 版本与更新」新增「检查更新」入口；查询 GitHub 最新 Release，发现新版可一键打开 `.user.js` 下载；启动后自动静默检查（每 24 小时最多一次，结果本地缓存），失败不影响正常使用；扩展菜单新增「检查更新」命令。脚本管理器原生自动更新保持不变
- `[feat]` **学习时长模式「挂满后提交」**：每段停留时长挂满后自动作答并提交，再推进到下一题
- `[feat]` **1.0 系列能力汇总**：Cloudflare Workers AI ASR（整段上传 + 每日额度）、DeepSeek ASR（110 秒分片）、DeepSeek 官方 AI 与官方 ASR 复用同一个 API Key、按模型能力选择思考强度与思考 token 预算、正确率优先提示词、已完成任务重做不再误跳过、听力题 Portal 音频正常转写
- `[change]` **仅维护油猴脚本版**：移除 Python 桌面版代码、测试、CI、旧截图与安装说明，项目网站同步去掉桌面版对比页
- `[docs]` 仓库说明与文档统一使用「U校园」，补齐上游原作者 YSJohnson 与上游贡献者的致谢

完整历史见 [CHANGELOG.md](CHANGELOG.md)

---

## 致谢

- 感谢上游原作者 [YSJohnson](https://github.com/YSJohnson) 创建 [YSJohnson/UnipusAI-Helper](https://github.com/YSJohnson/UnipusAI-Helper)，以及[上游仓库的其他贡献者](https://github.com/YSJohnson/UnipusAI-Helper/graphs/contributors)付出的时间与代码；本仓库的修改版在此基础上继续维护。
- 感谢 [UnipusAI](https://github.com/Zzj-klwgxdz/UnipusAI)，桌面版早期借鉴了其解析框架思路与登录状态处理机制。
- 感谢 [MyUserScripts](https://github.com/SSmJaE/MyUserScripts) 与 [UnipusHelperPro](https://github.com/Duster-Cule/UnipusHelperPro)，官方答案接口的解密与认证方案参考了其公开思路。
- 感谢 [TG 小树屋](https://t.me/xiaoshuwu/9057) 的推荐，以及所有提交 PR、反馈问题与参与测试的社区贡献者。

<a href="https://github.com/DreamYuande/UnipusAI-Helper/graphs/contributors">
  <img src="https://contrib.rocks/image?repo=DreamYuande/UnipusAI-Helper" alt="Contributors" />
</a>

---

## 🌟 Star History

如果这个项目对你有帮助，欢迎点个 Star 支持一下！这对我非常重要！

[![Star History Chart](https://api.star-history.com/svg?repos=DreamYuande/UnipusAI-Helper&type=Date)](https://www.star-history.com/#DreamYuande/UnipusAI-Helper&Date)

![访问量](https://api.visitorbadge.io/api/visitors?path=DreamYuande%2FUnipusAI-Helper&label=%E8%AE%BF%E9%97%AE%E9%87%8F&countColor=%23007AFF&style=flat)

---

## License

本项目采用 [AGPLv3](LICENSE) 协议开源；修改版、衍生作品及作为网络服务（SaaS）运行时均须以相同协议开源完整源码。

> [!WARNING]
> 本项目仅用于自动化、Web 交互、语音识别与大模型接口接入的学习研究，请遵守学校、平台规则与相关法律法规。
