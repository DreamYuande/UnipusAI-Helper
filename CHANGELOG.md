# 更新日志

本文件记录 UnipusAI-Helper 各版本的更新与修复内容及社区致谢。返回项目主页请查看 [README.md](README.md)。

---

## Userscript v1.0.3（2026-12-28）

修复图文拖拽配对题（如 4-9 Collocation）被模型按语义随意搭配、未选教材固定搭配而答错的问题，提升本题型正确率。

- `[fix]` 图文拖拽配对题不再只按“语义或常见表达”判断：提示词要求优先教材该单元课文中出现的固定搭配，其次英语中最常用、最地道的搭配，并先做全局匹配、再逐项自检；系统提示与核对要求同步补充该题型的作答原则
- `[feat]` 解析页头面包屑（教材名 / 单元 / Section / 题号标题）为 `sequence_context` 并注入提示词，帮助模型定位到具体教材单元和课文
- `[test]` 新增面包屑定位解析与六卡片多次 `moveCard` 交换回归测试（`ABCDEF → FECBAD`），并更新提示词断言

---

## Userscript v1.0.2（2026-12-28）

适配 U校园「图文拖拽配对题」（如 4-9 Collocation 行列表格），不再整题跳过。

- `[feat]` 识别 `sequence-pc--sequence-container` 行列表格：左侧固定词作为 `sequence_rows`，右侧可拖拽卡片作为选项，按 SORTING 题型送入 AI；提示词按固定搭配 / 语义逐行匹配，只返回按左侧行号的卡片字母
- `[feat]` 执行阶段定位页面 React 0.14 的 `SequencePc.moveCard(from, to)`，逐次交换并等待重渲染，核对最终 DOM 顺序；找不到实例或顺序未变化时保持未完成，不伪造 DOM 顺序。兼容初始 `state.cards` 为类数组对象的情况
- `[fix]` 图文拖拽配对的答案解析保留完整字母序列，避免被按题号截断；删除两处对该题型的「不支持自动作答」提前跳过

---

## Userscript v1.0.1（2026-12-28）

修复 v1.0.0 标题栏新增「检查更新」胶囊后，在默认宽度下把折叠 / 隐藏按钮挤到第二行的问题。

- `[fix]` 展开态标题栏品牌区改为可收缩的弹性布局，折叠 / 隐藏按钮始终固定在标题右侧，不再被版本徽章、GitHub 仓库与更新检查胶囊挤到下一行；窄屏下隐藏胶囊文字，仅保留图标

---

## Userscript v1.0.0（2026-12-28）

首个正式版（继 `v1.0.0-rc.6` 之后）。本版本新增脚本内更新检查，并汇总 1.0 系列正式版能力。

- `[feat]` **脚本内检查更新**：工作台标题栏与「设置 → 版本与更新」新增「检查更新」入口；查询 GitHub 最新 Release，发现新版可一键打开 `.user.js` 下载；脚本启动后自动静默检查（每 24 小时最多一次，结果本地缓存），失败不影响正常使用；扩展菜单新增「检查更新」命令。脚本管理器原生自动更新（`@updateURL` / `@downloadURL`）保持不变
- `[feat]` 学习时长模式新增「挂满后提交」选项：每段停留时长挂满后在当前页面自动作答并提交，提交完成后再推进到下一题（边刷时长边提交）；支持目录批量与「仅挂当前页」，刷新 / 断点续挂可原地续提交且不重复计时或重复提交，默认关闭不影响原有行为
- `[feat]` 1.0 系列正式版能力：Cloudflare Workers AI ASR（整段上传 + 每日额度显示）、DeepSeek ASR（110 秒分片上传）、DeepSeek 官方 AI 与官方 ASR 复用同一个 API Key、按模型能力选择思考强度与思考 token 预算、正确率优先提示词、已完成任务重做不再误跳过、听力题 Portal 音频正常转写
- `[change]` 仅保留油猴 / 脚本猫版，移除 Python 桌面版代码、测试、CI、旧截图与安装说明；项目网站移除桌面版对比页
- `[docs]` 统一「U校园」说明，补齐上游原作者 YSJohnson 与上游贡献者致谢

---

## Userscript v1.0.0-rc.6（2026-12-28）

本版本集中整理仓库并改进 DeepSeek 官方接口体验：仓库仅保留油猴脚本版，DeepSeek 官方 AI 与官方 ASR 可复用同一 Key。

- `[feat]` DeepSeek 官方 AI 接口与 DeepSeek ASR 均为官方域名（`https://api.deepseek.com`）时，STT Key 留空会自动复用上方大模型 API Key，无需重复填写；填写独立 STT Key 时仍优先使用独立 Key，第三方代理接口不复用官方 Key
- `[change]` 仅维护油猴脚本版：移除 Python 桌面版源码、测试、依赖清单、旧截图、桌面版 CI 任务与安装说明；项目网站移除桌面版对比页
- `[docs]` 仓库 About、README 与网站统一使用「U校园」；致谢补充上游原作者 YSJohnson 与上游贡献者
- `[fix]` 修复 README 与网站中版本徽章仍显示 `rc.4` 的问题

---

## Userscript v1.0.0-rc.5（2026-12-28）

本版本调整语音转写策略并更新 STT 预设中的推荐项。

- `[change]` Cloudflare Workers AI ASR 不再分片：整段音频解码为单个 16kHz 单声道 WAV 后一次请求上传，避免长音频在分片边界截断单词；DeepSeek ASR 继续按 110 秒分片上传
- `[change]` 设置页 STT 预设中「推荐」标记从腾讯云 ASR 改为 DeepSeek ASR（腾讯云预设仍保留「支持防盗链音频」说明）

---

## Userscript v1.0.0-rc.4（2026-12-27）

本版本修复 DashScope（阿里云百炼）上 DeepSeek V4 系列思考强度不生效，以及新版布局听力题音频被跳过转写的问题。

- `[fix]` DashScope 的 `deepseek-v4.1-flash` 等 DeepSeek V4 模型会忽略 `thinking_budget`；现改为发送 `enable_thinking` + `reasoning_effort`，所选思考强度在阿里云百炼上真正生效，`max_tokens` 仍按答案预算 + 思考预留计算总上限
- `[fix]` 修复新版 CSS Modules 听力题把 `<audio>` 通过 React Portal 挂载到题目容器之外、导致误判「该页不需要作答」并跳过音频转写的问题：听力题在题目容器内找不到音频时会从整页收集音频 URL 并显式转写，转写结果照常注入 AI 上下文

---

## Userscript v1.0.0-rc.3（2026-12-27）

本版本新增按模型能力选择的思考强度与思考 token 预算，并把发给模型的提示词改为正确率优先。

- `[feat]` 设置页新增 **「思考强度」**：随所选模型动态启用或禁用；支持思考的模型可按档位发送对应厂商参数（DeepSeek `thinking` + `reasoning_effort`、OpenAI `reasoning_effort`、OpenRouter `reasoning.effort`、DashScope / SiliconFlow / 通用网关 `enable_thinking` + `thinking_budget`），不支持思考的模型不发送任何思考参数
- `[feat]` token 预算拆分「最大答案 Token」（最低按 32768）与「思考预留」：按模型是否把思考计入 `max_tokens` 自动计算总上限；接口拒绝上限时自动减半并同步收缩思考预算，拒绝思考参数时自动降级为非思考模式重试
- `[fix]` 思考耗尽 token（`finish_reason=length`）时重试上限提升到 131072 并按需加倍，不再受旧的 32768 上限限制
- `[feat]` 系统提示词与题目提示改为 **正确率优先**：先审题、回原文定位、逐项排除与代回验证、自检后再按题型格式输出答案

---

## Userscript v1.0.0-rc.2（2026-12-27）

本版本在 v1.0.0-rc.1 基础上新增 Cloudflare Workers AI 语音转写，并修复重做已完成任务时被自动跳过的问题。

- `[feat]` 新增 **Cloudflare Workers AI ASR** 引擎（默认 `@cf/openai/whisper-large-v3-turbo`），支持 WAV 分片转写、失败重试与额度耗尽识别；API Token 填在 STT Key，需 Workers AI 权限，查询额度还需 Account Analytics: Read
- `[feat]` 设置页新增 Cloudflare 每日免费额度面板：显示已用 / 剩余 Neurons、下次重置时间（UTC 00:00），额度耗尽时高亮提示「当日额度已耗尽」，查询失败不影响语音识别
- `[fix]` 修复 U 校园 `course-v2` 重做已完成任务时，页面仍有可编辑选项却被 `.compelet` 圆点与「最高成绩提交时间」判为已提交并自动跳过的问题
- `[chore]` 仓库自引用与安装 / 更新地址统一到 `DreamYuande/UnipusAI-Helper`，安装地址改为 GitHub Release 最新附件

---

## Userscript v1.0.0-rc.1（2026-12-15）

很高兴向大家宣布，**UnipusAI-Helper userscript版今天正式发布 `v1.0.0-rc.1`**！经过十余个早期版本的持续迭代与社区反馈，userscript版已正式成为项目唯一主线。欢迎升级体验并反馈细节问题，一起把 `v1.0.0` 正式版打磨完善。

本版本补齐 `course-v2` 限时自主口语题适配，并修复开放口语复读、角色扮演提交及提交限流处理问题：

- `[feat]` 适配 `course-v2` 限时自主口语题（`.p-oral-personal-state`），支持识别录音时限、自动启动与等待开始录音及停录收尾
- `[fix]` 修复开放口语题复读题干并反复重录的问题：按题目指令区分跟读与自主回答、在意图不明时由 AI 判定并按时限生成回答稿，同时在 `course-v2` 按新评分复核低分录音并区分内容重写与时序重试（[#180](https://github.com/YSJohnson/UnipusAI-Helper/issues/180)）
- `[fix]` 适配角色扮演题的录音图标点击触发，并在页面存在可用提交按钮时执行整页自动提交
- `[fix]` 识别 `course-v2` 与 `course-v3` 提交限流回执（`600001` / `600002`），触发限流时立即停止批量任务、保留剩余勾选并提示稍后手动续跑（[#181](https://github.com/YSJohnson/UnipusAI-Helper/issues/181)）

---

## Userscript v0.2.0（2026-12-12）

在 500 项任务、500 条日志的工作台渲染基准中，勾选和分数刷新耗时的中位数均降低约 90%，日志面板打开时的追加耗时降低约 82%；脚本安装包由 1.21 MiB 缩至 639 KiB（约小 48%），并新增标签切换和勾选反馈动效。

- `[feat]` 更新工作台顶栏、任务分组和交互动效，默认使用浅色，可在设置中切换深色；滚动区域保留滚动操作，适配窄屏
- `[feat]` 日志默认跟随最新消息，向上滚动时暂停跟随，滚回底部或点击「回到最新」即可恢复
- `[perf]` 按变化增量更新任务状态、选中项、分数和日志，按需渲染隐藏面板，并让拖动与浏览器绘制帧同步
- `[perf]` 构建时压缩脚本正文，保留油猴安装元数据
- `[fix]` 服务商、语音预设和模型变更先保留为草稿，「放弃修改」恢复上次保存的配置
- `[fix]` 切换教材时清空旧教材的扫描结果、选择与进度；新扫描从空选择开始，保留必修任务快捷选择
- `[fix]` 保留的日志中，同一版本的「工作台已就绪」提示只显示一次
- `[fix]` 完善页面结构快照、日志和官方答案诊断信息的密钥脱敏（[PR #168](https://github.com/YSJohnson/UnipusAI-Helper/pull/168)，提交 `2627592`）

---

## Userscript v0.1.9（2026-12-10）

新增学习时长模式并整理悬浮工作台界面，同步修复目录跳转中断误报、指定弹窗自动关闭及登录跳转识别问题。

- `[feat]` 新增学习时长模式，支持英雄卡「自动作答 / 学习时长」双模式切换、目标时长预设与自定义输入、自然波动分段与护栏抽样/多轮轮播、仅挂当前页、暂停/继续、跳过本题动态重分摊、断点续挂、静音媒体自动播放及温和保活
- `[fix]` 新增长时间未操作继续使用提示与学习截止期非计分提示的安全自动关闭，同时保留提交、交卷、重做等危险确认弹窗的严格拦截
- `[fix]` 修复 `*.unipus.cn` 下显式 SSO/登录路径识别及登录页维持「等待登录」与进度保留，避免目录页隐藏登录表单造成误判
- `[fix]` 修复目录跳转过程中因页面卸载中断触发的任务打开误报（[#177](https://github.com/YSJohnson/UnipusAI-Helper/issues/177)）
- `[refactor]` 整理悬浮工作台界面，移除顶栏被挤压的页面类型胶囊并统一活动横幅与顶栏进度的时间制展示

---

## Userscript v0.1.8（2026-12-09）

修复 v3 任务得分与答案解析串读、自评量表作答、题组状态识别及长画布连线问题。

- `[fix]` 按当前任务范围内的题组汇总得分并读取答案解析，避免混入同章其他任务的结果（[#175](https://github.com/YSJohnson/UnipusAI-Helper/issues/175)）
- `[fix]` 修复 `evaluation_group` 自评量表的重复星级文本、多小题数字答案切分与选中状态确认（[#175](https://github.com/YSJohnson/UnipusAI-Helper/issues/175)）
- `[fix]` 正确识别已提交的题组，并在滚回任务锚点后按当前任务范围重扫，识别 `Critical thinking` 等小节内延迟挂载的题组（[#175](https://github.com/YSJohnson/UnipusAI-Helper/issues/175)）
- `[fix]` 长画布连线时分别滚动定位源端点与目标端点，并按实际配对确认新连线、等量换线和已有连线（[#175](https://github.com/YSJohnson/UnipusAI-Helper/issues/175)）

---

## Userscript v0.1.7（2026-12-08）

修复 v3 选词填空词库芯片导致的小题数不符拦截、v2 `dialog-follow` 对话挖空口语题解析与录音停录误判，以及目录加载与切单元稳态问题。

- `[fix]` `TaskOrchestrator.solveV3InDocument` 的小题数校验与单元测试预扫描、`PublishQuestionParser.groupKey` 及 `domSnapshot.captureV3` 统一改用 `topLevelQuestionNodes`，避免选词填空词库芯片（`[data-option-value]`）及嵌套 `[data-question-id]` 被误计为小题触发「小题数不符」（[#162](https://github.com/YSJohnson/UnipusAI-Helper/issues/162)）
- `[fix]` `blankSpeaking` 新增 `extractFiberRecordAudioUrl` 提取 `contents[].relevance[].path` 中的待录角色原声并扩展 `extractFiberReferenceText` 支持 `recordConfig` 与 `rule` 参考句；`v2Parser` 将 `.dialog-follow-question-wrapper` 纳入录音题容器与单按钮对话上下文，在已有原声 URL 时不再误标 `needs_speech_script`（[#161](https://github.com/YSJohnson/UnipusAI-Helper/issues/161)）
- `[fix]` `speakingSolvers` 新增 `recordActiveState`，优先读取 React Fiber `isRecording` 并排除空闲态 0 进度环（`stroke-dashoffset="0"`），修复录音结束时误触发二次点击的问题（[#161](https://github.com/YSJohnson/UnipusAI-Helper/issues/161)）
- `[fix]` `courseCatalog.selectCourseUnit` 仅统计当前可见旧任务节点；`navigator.openCatalogTask` 将单元列表等待上限提高至 20s 并在切单元后为延迟渲染任务补充短轮询窗口，提升批量处理稳态（[#161](https://github.com/YSJohnson/UnipusAI-Helper/issues/161)）
- **致谢**：感谢 [@canye1949](https://github.com/canye1949)（[#162](https://github.com/YSJohnson/UnipusAI-Helper/issues/162)）与 [@qqwe99176-art](https://github.com/qqwe99176-art)（[#161](https://github.com/YSJohnson/UnipusAI-Helper/issues/161)）。

---

## Userscript v0.1.6（2026-12-08）

修复近期合并后出现的 v3 任务作用域越界、提交回执与单元测试答题卡过严校验、目录占位锁定误判及 v2 纯视频边界干扰问题。

- `[fix]` 为 v3 `PublishTaskScope.select()` 补齐懒加载同级/上级标题上界动态重算，防止后续未勾选小节题组与音视频被越界处理
- `[fix]` `inspectSubmitResponse` 兼容 `{ code: 200 }` / `{ success: true }` 响应，且 `waitForSubmitComplete` 在无错误且非评测状态时识别页面明确「提交成功」提示，避免已提交任务误判失败
- `[fix]` 修复 v3 单元测试页面缺少「答题卡共计」文案时拒绝提交的问题（回退核对 `executedQuestions >= totalQuestions`）、修复 `rich_text_read_group` / `discussion_group` 内嵌媒体被任务级跳过的问题，补齐提交按钮 DOM 节点兜底与 `idleReveals` 守卫递增
- `[fix]` `openCatalogTask` 恢复 `settleTimeoutMs: 3000` 并对扫描非锁定任务的瞬间占位「已锁定」等待刷新，删除 `generateQuestionsSignature` 中重复的 `VIDEO/AUDIO` 签名代码，排除 `<input type="range">`、`.vjs-control-bar` 与页眉控件对纯视频页识别的干扰，并支持单元测试重做同分时按「最近提交时间/提交次数」确认回执

---

## Userscript v0.1.5（2026-12-07）

优化新版模型与服务商配置、日志作用域管理，并集中修复 v2 多选与 v3 口语录音、题组媒体及连线题作答问题。

- `[feat]` 设置页将「选择提供商」调整至大模型 API 首位（首项为「自定义 OpenAI 兼容接口」，内置 DeepSeek / OpenAI / OpenRouter / 阿里云百炼 / 硅基流动 5 家预设），新增「拉取模型清单」（`GET /models`）与可选模型下拉框，并在 `@connect` 补充 `openrouter.ai`（issue #152）
- `[fix]` 兼容新版 OpenAI 模型参数，在接口拒绝 `max_tokens` 或自定义 `temperature` 时自动降级为 `max_completion_tokens` / 省略温度并记住当前会话策略；补充 HTTP 403 地区受限识别与错误摘要展示（issue #152）
- `[refactor]` 精简 STT / TTS 预设并补齐关闭 STT 选项，跨域名切换服务商时自动清空旧密钥与旧模型 ID
- `[fix]` 持久化日志改为按标签页作用域隔离并加入过期淘汰机制，修复关闭标签页重开后残留历史日志的问题
- `[fix]` 泛化旧版播放器多选题 CSS Modules 选择器，补全内层复选框点击、选中态校验与 `.ant-checkbox-wrapper` 题干剥离，阻止纯视频容器吞并混合页多选题（PR #154）
- `[fix]` 剥离 `<audio>` / `<video>` 回退提示文案，避免朗读与语音合成误读浏览器提示文本，并补充 `debug_mode` 下的语音合成失败诊断信息（issue #123）
- `[feat]` 课程扫描补充学习记录差集检测，对网页目录无入口的未完成必修/计分任务给出告警提示（issue #87）
- `[fix]` 修复 v3 多录音小题中途 DOM 重渲染后沿用脱离文档旧引用导致仅完成第一题或停止录音失败的问题（issue #141）
- `[fix]` 修复 v3 题组内长音频在查答案前静默播完导致的长时间阻塞，改为仅对题组外任务级媒体播完并补充播放日志、题组内媒体短预播 3 秒
- `[fix]` 修复 v3 React Flow 连线题在沙箱环境下构造鼠标/指针事件 `view` 参数报错导致连线无响应的问题，补充全 realm PointerCapture 打桩、滚动定位与双轮拖拽重试，并优先取题组说明避免无障碍提示混入题干
- **致谢**：感谢 [@JieZhiF](https://github.com/JieZhiF)（PR #154）、[@Site02](https://github.com/Site02)（issue #152）、[@t2x-f5i](https://github.com/t2x-f5i)（issue #141）、[@dotfrankruan](https://github.com/dotfrankruan)（issue #123）与 [@Kaiserunix](https://github.com/Kaiserunix)（issue #87）。

---

## Userscript v0.1.4（2026-12-07）

- `[fix]` 修复《新视野大学英语（第四版）视听说教程2》前置配音任务无法完成的问题，按每句台词的时间段截取教材原声，并识别开放口语题干和录音倒计时（issue #93）
- `[feat]` 支持按词库补全挖空口语题和合并朗读多行对话，跳过录音时同时跳过口语材料准备（PR #146）
- `[fix]` 修复角色扮演未选角时漏识别题目及角色名相近时混入其他角色台词的问题（PR #147）
- `[fix]` 适配 Firefox 的虚拟麦克风和音频解码（PR #118）
- `[feat]` 支持旧版 U 校园目录，按单元和章节定位任务，批量打开前检查实时锁定状态（issue #93、PR #128）
- `[fix]` 修复相邻页题干相似时翻页误判、顶部页签漏做及单选题干富文本丢失的问题（PR #120、#131）
- `[fix]` 修复图片下拉选错仍判成功、空位填写顺序错误及隐藏提交标记导致跳题的问题（PR #119、#121）
- `[fix]` 适配新版样式的填空、单选和富文本简答框，并支持隐藏音频转写（PR #129）
- `[feat]` 支持旧版单元测试跨域试卷中的听力与听写，关闭弹窗后核对本轮提交结果（PR #142）
- `[fix]` 修复新版单元测试复用其他任务的试卷及试卷内容替换后仍读取旧页面的问题（PR #122）
- `[fix]` 按当前小节播放懒加载媒体并读取 VTT/SRT 字幕，修复相邻小节材料混入题目上下文的问题（PR #143）
- `[fix]` 支持富文本官方答案和判断改错双空，按当前题组定位课程树中的答案（PR #144）
- `[feat]` 新增模型、语音识别和语音合成服务预设，切换服务时清空旧服务密钥（PR #127）
- `[fix]` 统一编号答案的输出格式（PR #89）
- **致谢**：感谢 [@Map1e-Suk1](https://github.com/Map1e-Suk1)（PR #118–#122、#143、#144、#146、#147）、[@JieZhiF](https://github.com/JieZhiF)（PR #127–#129、#131、#142）、[@wocwang](https://github.com/wocwang)（PR #89）与 [@Zzy-114514](https://github.com/Zzy-114514)（issue #93）。

---

## Userscript v0.1.3（2026-12-05）

- `[fix]` 修复《新视野大学英语（第四版）读写教程1》下拉填空重复计数、菜单定位及选项映射异常的问题，填写后确认实际选中状态
- `[fix]` 修复音频播放器覆盖静音与倍速设置的问题，保持配置速率播放至自然结束
- `[fix]` 修复《新视野大学英语（第四版）读写教程3》含中文注释的词库填空被误识别为词汇单选题的问题
- `[fix]` 修复多页词库填空提前消费后续答案的问题，按实际题组切换对齐官方答案
- `[fix]` 修复平台限频等业务失败被误报提交成功的问题，并等待本次答题小结刷新后读取成绩
- `[fix]` 修复视频弹题读取分数与提交平均分不一致的问题，完善媒体任务完成日志
- `[fix]` 修复《新视野大学英语（第四版）视听说教程2》词汇跟读重录时漏读外层评分、反复录制第一条的问题，并补齐录音页自动提交（issue #95）
- **致谢**：感谢 [@radiohead436](https://github.com/radiohead436)（issue #95）的反馈与协助。

---

## Userscript v0.1.2（2026-12-05）

- `[fix]` 修复视频播放完成后后续翻页题目被跳过的问题（issue #82）
- `[fix]` 修复选择式选词填空（Banked cloze）卡死或无法作答的问题（issue #82）
- `[fix]` 修复含小数、数字或时间的填空答案被误删前缀及官方答案拆分异常的问题（issue #92）
- **致谢**：感谢 [@Rin10X](https://github.com/Rin10X)（issue #82）与 [@xhtx123138](https://github.com/xhtx123138)（issue #92）的反馈与协助。

---

## Userscript v0.1.1（2026-12-04）

- `[feat]` 新增量表评分 / 滑块自我评估题型自动作答与提交
- `[feat]` 新增多文件 / 附件上传题与已提交解析视图自动识别并跳过
- `[fix]` 修复拖拽排序题误判顺序导致 0 分交卷的问题
- `[fix]` 修复弹窗答题视频播完后漏点提交的问题，并支持官方答案与 AI 优先作答
- `[fix]` 修复新版 UAI BBS 讨论区发帖失败的问题
- `[fix]` 修复目录页批量点击任务误报无反应及播放器重复初始化的问题
- `[fix]` 修复音频精读页缺少日志、进度归零及切页报错的问题
- `[fix]` 修复跨页材料上下文残留、过期单元误判重做及词汇跟读手动停止状态误报的问题

---

## Userscript v0.1（2026-12-01 · 早期测试）

- `[feat]` 推出浏览器油猴 / 脚本猫版，无需安装本地运行时与浏览器驱动，单文件即装即用
- `[feat]` 内置可拖动、折叠与隐藏的悬浮工作台，支持按单元分组扫描、任务筛选、批量处理与跨页断点续跑
- `[feat]` 适配新旧双代播放器及主流题型（选择、判断、各类填空、匹配、排序、连线、阅读问答、翻译、写作、讨论区、自评/闪卡、音视频与口语录音）
- `[feat]` 支持官方答案接口优先、AI 大模型兜底、目标正确率控制、录音跳过策略与词汇跟读开关
- `[feat]` 支持纯浏览器虚拟麦克风录音注入、在线音频转写与一键导出脱敏日志/页面结构
