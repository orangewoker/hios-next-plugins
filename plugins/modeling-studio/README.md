# 3D 建模（Modeling Studio）

> **开源与许可声明**：本插件按 **GNU General Public License v3.0 or later（`GPL-3.0-or-later`）** 免费开源发布，包含完整对应源码（见 `engine/`、`bridge/`、`src/sculta/` 与 `LICENSE`），由用户按需自行选择安装，严禁用于商业售卖或打包获利。详见 [THIRD_PARTY_NOTICES.txt](./THIRD_PARTY_NOTICES.txt)。

将原本独立的 **Blender（`modeling-3d`）**、**SketchUp（`sketchup-studio`）** 与 **Sculta CAD（`sculta-3d`）** 三款建模插件整合为一个统一插件：

- **Blender**：后台驱动本机 Blender（Python `bpy`），适合产品、家具与材质表现，支持版本历史、GLB/FBX/USDZ/BLEND 导出及在 Blender 中直接打开继续编辑。
- **SketchUp**：多版本本机 SketchUp（2021–2027）Ruby 桥接实时建模，支持材质 / 纯白模 / 线框、阴影与透明底图抓取，直接输出给画布下游图生图节点。
- **Sculta CAD**：内置纯 Rust WASM 离线参数化 CAD 引擎，擅长精密尺寸机械零件、外壳、齿轮、支架与工程蓝图 SVG，支持 GLB / STEP / 3MF / STL / OBJ 导出，并附带独立的「Sculta 3D 工作台」应用。

## 使用说明

1. 在 HIOS Next（需 ≥ `5.6.3`）的「插件管理」安装并启用 **3D 建模**。
2. 在画布右键菜单选择 **3D 建模**，卡片内手动选择目标引擎（Blender / SketchUp / Sculta CAD），即可通过画布右侧 DSH 助手交互式建模与多轮修改。
3. 旧画布中已有的 `modeling-3d` / `sketchup-studio` / `sculta-3d` 节点会自动无缝映射到本插件的对应引擎，保留历史数据。
