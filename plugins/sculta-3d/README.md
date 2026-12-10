# Sculta 3D Plugin for HIOS Next

> **【开源协议与免费非营利声明】**
> - **开源协议**：本插件遵循 **GNU General Public License v3.0 or later（`GPL-3.0-or-later`）** 开源协议发布，完整协议文本见同目录 [`LICENSE`](./LICENSE)，上游归属见 [`THIRD_PARTY_NOTICES.txt`](./THIRD_PARTY_NOTICES.txt)。
> - **免费自选与禁止商业售卖获利**：本插件作为独立可选组件托管于公开插件库，由用户自行选择是否安装，**完全免费提供、公开完整源码，严禁用于商业售卖、付费打包或直接商业获利**。任何基于本插件的修改、打包或再分发均须严格遵守 GPL-3.0-or-later 协议，保持同等开源并公开对应源码与上游版权声明。
> - **上游开源致谢**：基于 [wrong-nebula/sculta](https://github.com/wrong-nebula/sculta)（`sculta-3d` Rust/WASM 引擎，GPL-3.0-or-later）、[bbylw/sculta-cn](https://github.com/bbylw/sculta-cn)（中文文档与示例，GPL-3.0-or-later）与 [three.js](https://threejs.org)（MIT）适配构建。
> - **独立隔离边界**：本插件不内置在 HIOS Next 主程序安装包中；DSH 后台调用通过独立子进程 JSON stdin/stdout 隔离运行。

## 包含能力

1. **画布节点（`sculta-3d.model`）**：AI 自然语言与参考图对话建模，离线运行 `sculta.wasm` 实时展示 3D 交互预览 / 四视图棚拍 / 工程图纸 SVG，支持持久化选择导出格式（`GLB / STEP / 3MF / STL / OBJ / 四视图 PNG / 工程图纸 SVG`），点击「运行」「发到画布」或「下载」均按所选格式输出。
2. **全屏应用工作台（`sculta-3d`）**：在「应用」页提供左侧 AI 对话建模 + 右侧纯模型与工程图纸展示的双窗工作台，支持多版本回溯、工艺检查与可选高级脚本抽屉，并可从任意画布节点一键打开续编。
3. **双端 DSH 技能（`skills/sculta-3d/SKILL.md`）**：
   - 在 **画布 DSH 助手** 中通过 `canvas_create_sculta_model` 直接在当前画布生成「可编辑 Sculta 插件节点 + 已连线的 3D 模型（GLB）卡片」，并返回 4 视图渲染图供多模态自检。
   - 在 **智能体页面 DSH** 中通过 `sculta_build` 离线求值、视觉自检、保存产物，并支持 `send_to_canvas` 发送到任意画布。

> 提示：完整 DSH 技能桥接、STL 3D 预览卡片与 SVG 工程图画布卡片需配合支持 Sculta 桥接的新版 HIOS Next 桌面端使用。

## 构建与测试

```bash
cd plugins/sculta-3d
npm install
npm run build
npm test
```
