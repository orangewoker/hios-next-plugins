# HIOS Next Plugins

HIOS Next 官方与社区插件统一仓库。每个插件独立放在 `plugins/<plugin-id>`，无需为新插件重复创建仓库。

## 当前插件

| 插件 | 版本 | 安装 URL |
| --- | --- | --- |
| 全景查看器（画布 WebGL 全景节点） | 0.1.0 | `https://github.com/orangewoker/hios-next-plugins/tree/main/plugins/panorama-viewer`（离线实时 WebGL 全景图查看节点，自动识别 360° 球面（2:1）渲染图与手机柱面全景，支持节点内沉浸环视、全屏展开、180° 接缝检查、水平参考线、小星球/平面展开切换与截取高分辨率透视视角输出到画布） |
| 刀模工坊（应用 + 画布节点） | 0.6.8 | `https://github.com/orangewoker/hios-next-plugins/tree/main/plugins/dieline-studio`（面向平面与包装设计的参数化刀模排版、内置 46 款常用盒型/盆栽花艺提篮/圆纸筒/花盆腰封/冷热咖啡杯/玻璃与易拉罐生态瓶/翻盖亚克力微景观盒/软袋/PP 编织袋/帆布袋与服饰刀模、支持直印与独立纸质腰封自由切换、耳标与粘扣透明随形异形模切与 3D 实时立体挤出切边、模板库默认 3D 预览与全品类一键动画播放、商拍级菲涅尔玻璃与冰饮微景观 3D 渲染/透明窗膜/圆台扇形腰封/极坐标纯矢量弯弧匹配/编织袋与帆布垂坠褶皱演示、2D 视口无限清晰纯矢量 SVG 渲染、全材质与容器主体自定义颜色、HIOS AI 生图/画布联动、Adobe PS 分层 PSD 与 AI 1:1 纯矢量 SVG 双向回传、智能本地烫金/UV/击凸工艺、6 套摄影棚 HDR 布光预设与开放 AI 造模工作台） |
| 重打光（画布 3D 物理布光节点） | 0.1.0 | `https://github.com/orangewoker/hios-next-plugins/tree/main/plugins/relight-studio`（离线 3D 实时物理布光编辑器，支持人像/产品/室内三类白模与最多 3 盏独立灯光，编译去假全局光的物理重打光英文/中文提示词，并一键输出 3D 白模布光参考图到画布） |
| Codex CLI（应用 + AI 路由 + DSH 联动） | 0.1.1 | `https://github.com/orangewoker/hios-next-plugins/tree/main/plugins/codex-cli`（需 HIOS Next ≥ 5.3.1；复用本机 Codex CLI 登录态将对话与看图模型接入 AI 路由与 DSH，支持按需开启 Fast 加速，无需填写 API Key） |
| Google 页面（应用 + Chrome 扩展多站调度） | 0.2.4 | `https://github.com/orangewoker/hios-next-plugins/tree/main/plugins/flow-page`（需 HIOS Next ≥ 5.3.2 与 Chrome 116+；通过配套 Chrome MV3 扩展 1.1.11 将 Gemini、AI Studio 与 Flow 接入 HIOS，按网站独立调度对话、生图和视频任务，保留旧版 Flow 配对记录与画布路由） |
| Sculta 3D（应用 + 画布节点 + DSH 技能） | 0.2.2 | `https://github.com/orangewoker/hios-next-plugins/tree/main/plugins/sculta-3d`（【开源免费 · GPL-3.0-or-later】基于 `wrong-nebula/sculta` 与 `bbylw/sculta-cn` 构建，由用户按需自行选择安装，严禁用于商业售卖获利；离线参数化 CAD / 机械零件建模与工程蓝图，接入 DSH 原生模型与实时思考过程展示，写实/奇幻概念图转高模建议使用混元 3D） |
| SketchUp 建模（画布节点） | 0.1.5 | `https://github.com/orangewoker/hios-next-plugins/tree/main/plugins/sketchup-studio`（DSH 驱动本机多版本 SketchUp 建模与修改，支持材质/纯白模/线框+阴影底图与 3D 模型文件节点输出） |
| 网页账号代理 | 0.8.1 | `https://github.com/orangewoker/hios-next-plugins/tree/main/plugins/doubao-account`（需 HIOS Next ≥ 4.8.6；支持 Muse、Gemini 与 Google Flow 网页账号接入 AI 路由） |
| 随机组合提示词 | 0.1.3 | `https://github.com/orangewoker/hios-next-plugins/tree/main/plugins/random-prompt-composer`（七类共2100条标签；默认折叠、主题下拉菜单、锁定、种子复现、LLM深化系统提示词） |
| 3D 建模 | 0.3.9 | `https://github.com/orangewoker/hios-next-plugins/tree/main/plugins/modeling-3d`（需 HIOS Next ≥ 4.2.8；DSH + 本机 Blender，参考图建模与主题工作台，无 AI 权重下载） |
| 调色（应用 + 画布节点） | 0.3.4 | `https://github.com/orangewoker/hios-next-plugins/tree/main/plugins/color-grade`（本地 AI 多人五官、磨皮、液化、参考图追色与景深；内置离线模型） |
| Breeze TTS 语音工坊（应用 + 画布节点） | 0.2.7 | `https://github.com/orangewoker/hios-next-plugins/tree/main/plugins/breeze-tts`（需 HIOS Next ≥ 3.8.8；本机 Q8_0 或局域网远程连接，模型另行下载） |
| 模特（人物 / 服装 / 姿势参考图库） | 0.3.7 | `https://github.com/orangewoker/hios-next-plugins/tree/main/plugins/model-gallery`（需 HIOS ≥ 3.8.1；插件与素材独立下载，已有图库直接复用） |
| 效果控制器（画布提示词节点） | 1.1.1 | `https://github.com/orangewoker/hios-next-plugins/tree/main/plugins/effect-controller`（图生图本地提示词编排：默认通用按原图适配，模型出图 / 改氛围 / 改风格 / 质感精修四大模式、简易一键预设墙与高级场景/参数双模式，无需网络或额外模型） |
| 条形码工作室（应用 + 画布节点） | 0.1.7 | `https://github.com/orangewoker/hios-next-plugins/tree/main/plugins/barcode-studio` |
| 3D 导演台 | 0.1.17 | `https://github.com/orangewoker/hios-next-plugins/tree/main/plugins/director3d`（DSH 与完整功能需要包含导演台 DSH 桥接的新版 HIOS） |
| PhotoCraft 图像编辑器 | 0.6.0 | `https://github.com/orangewoker/hios-next-plugins/tree/main/plugins/photocraft`（基于上游 PhotoCraft v0.24.6 与完整简体中文汉化，采用流式 gzip 压缩分发 WASM；需支持 `file-store` 和 `ai-request` 协议的 HIOS Next 主程序更新） |
| DLSS 5 图片增强 | 0.1.10 | `https://github.com/orangewoker/hios-next-plugins/tree/main/plugins/dlss5-image`（需 HIOS Next 桌面版 ≥ 2.6.3） |
| 图片对比 | 0.3.14 | `https://github.com/orangewoker/hios-next-plugins/tree/main/plugins/image-compare` |
| 拼图 | 0.2.12 | `https://github.com/orangewoker/hios-next-plugins/tree/main/plugins/puzzle-grid` |
| AI 提示词库 | 0.3.5 | `https://github.com/orangewoker/hios-next-plugins/tree/main/plugins/ai-prompt-library` |
| K2 人像提示词生成器 | 0.2.18 | `https://github.com/orangewoker/hios-next-plugins/tree/main/plugins/k2-prompt-generator` |
| 算力云 | 0.2.9 | `https://github.com/orangewoker/hios-next-plugins/tree/main/plugins/compute-cloud` |
| 晨羽智云 | 0.1.3 | `https://github.com/orangewoker/hios-next-plugins/tree/main/plugins/chenyu-cloud`（复用应用工作流通道；含 SeedVR2 放大、Qwen 图像编辑及版本列表，无需升级当前 4.6.5 本体） |
| 混元3D | 0.3.3 | `https://github.com/orangewoker/hios-next-plugins/tree/main/plugins/hunyuan-3d` |
| 水印大师 | 0.1.16 | `https://github.com/orangewoker/hios-next-plugins/tree/main/plugins/watermark-master` |
| 浏览器 | 0.3.5 | `https://github.com/orangewoker/hios-next-plugins/tree/main/plugins/web-browser`（图片解析修复需配合包含该修复的 Tauri 开发版） |

在 HIOS Next 的“插件管理 → 安装插件”中粘贴对应 URL。安装后插件默认激活；插件管理保留仓库来源，可从同一地址检查更新。

## 目录规则

```text
plugins/
  my-plugin/
    plugin.json       # 必需
    README.md         # 推荐
    package.json      # 可选，Node 运行时
    requirements.txt  # 可选，Python 运行时
```

开发新插件、清单字段、权限和版本规则见 [DEVELOPMENT.md](./DEVELOPMENT.md)。

## 安全约定

- API Key、Cookie、登录态和代理凭据不得提交到仓库。
- 凭据由 HIOS 设置界面写入本机加密存储。
- 插件只声明实际需要的权限。

## 许可证

仓库中的清单与示例文档使用 MIT License。第三方站点内容及服务遵循各自条款。

## 主题

| 主题 | 版本 | 安装 URL |
| --- | --- | --- |
| 条形码工作室（应用 + 画布节点） | 0.1.7 | `https://github.com/orangewoker/hios-next-plugins/tree/main/plugins/barcode-studio` |
| 夏日晴空 | 1.0.1 | `https://github.com/orangewoker/hios-next-plugins/tree/main/themes/summer-breeze` |
| iOS 26 Liquid Glass | 1.0.1 | `https://github.com/orangewoker/hios-next-plugins/tree/main/themes/ios26-liquid-glass` |

## 第三方来源许可

- `plugins/barcode-studio` 含由 DXOS barcode 发布代码重构的部分，适用其目录内 `LICENSE` 和 `THIRD_PARTY_NOTICES.md`；不将仓库根 MIT 许可自动扩展至该第三方来源代码。
- `plugins/sculta-3d` 基于开源项目 `wrong-nebula/sculta` 与 `bbylw/sculta-cn`（`GPL-3.0-or-later`）适配构建，适用其目录内 `LICENSE` 和 `THIRD_PARTY_NOTICES.txt`；作为独立可选的免费开源插件由用户自行选择安装，公开完整对应源码，严禁用于商业售卖或打包获利，不将仓库根 MIT 许可自动扩展至该目录。
- `plugins/relight-studio` 内置离线打包的 Three.js（`MIT License`）渲染子集，人像中性白模几何衍生自 MakeHuman `base.obj`（`CC0 1.0 Public Domain`）。
- `plugins/dieline-studio` 内置离线打包的 Three.js（`MIT`）、React（`MIT`）、ag-psd（`MIT`）、Zod（`MIT`）、Zustand（`MIT`）、lucide-react（`ISC`）、saxes / xmlchars（`ISC`）与 clipper2-ts（`BSL-1.0`），许可正文见其目录内 `assets/*-LICENSE.txt`。


## 提示词

[进入提示词板块](./prompts/README.md)：发布和订阅系统提示词、正向提示词等。支持 GitHub 网页编辑，自动生成客户端订阅索引；无需重新发布插件安装包。首条示例为“视觉创意导演 · 文生图提示词优化”。
