---
name: sculta-3d
description: 使用离线纯 Rust WASM 引擎 Sculta（Sculta-Pipe 声明式管道语言）毫秒级生成、修改、水密校验、渲染并导出 3D / CAD 模型（机械零件、外壳、齿轮、支架、螺纹、管道、装配体、参数化家具/展台），支持 GLB / STEP / 3MF / STL / OBJ、4 视图棚拍 PNG 与工程蓝图 SVG。在画布 DSH 助手与智能体页面 DSH 中均可直接使用。
---

# Sculta 3D — 离线参数化 3D / CAD 建模技能

Sculta 是运行在 HIOS Next 内的离线纯 Rust WASM 参数化 CAD / 多面体建模引擎（无需 Blender / Python / GPU）。最擅长**精密尺寸（mm 级）的机械零件、外壳、法兰、齿轮、支架、螺纹、管道、参数化家具/展台**与工程蓝图 SVG，导出严格水密流形的 GLB / STEP / 3MF / STL / OBJ（注：不支持高模雕塑与法线/纹理贴图；写实或奇幻概念图转高模建议提示用户改用「混元 3D」）。

---

## 1. 按当前入口选择工具（重要）

### 场景 0：当前在「Sculta 3D 画布节点 / 全屏工作台」（存在 `sculta_eval` 与 `sculta_spec` 工具）
1. **DSH `run_code` 沙箱调用名**：在 `run_code` 内务必调用 `tools.mcp__hios_canvas__sculta_spec({})` 与 `tools.mcp__hios_canvas__sculta_eval({ title, code, explanation })`（不要写 `tools.sculta_spec`）。
2. 不确定语法细节时先调用 `sculta_spec` 核对规则；若附带参考图，先拆解整体几何比例与分件结构，再编写完整 `Sculta-Pipe` 脚本提交 `sculta_eval`。
3. **`sculta_eval` 会返回严格水密报告、内联 4 视图 PNG 及可直接读取的 `previewFilePath`**：若在 `run_code` 内需要目视检查渲染图，直接调用 `tools.read_image({ file_path: parsed.previewFilePath })`（无需复制文件）。迭代完善后用简短清晰的中文汇报（不要把整段代码或宽 Markdown 表格贴在最终回复中）。

### 场景 A：当前在「画布 DSH 助手」（存在 `canvas_create_sculta_model` 工具）
1. 编写完整的 `Sculta-Pipe` 脚本，直接调用当前会话 `hios_canvas` 的 **`canvas_create_sculta_model`**：
   - 必填参数：`title`（中文或英文模型名）、`code`（完整 `Sculta-Pipe` 脚本）。
   - 可选参数：
     - `view`：棚拍视角，默认 `"quad"`（4 视图），可选 `"iso"|"front"|"back"|"right"|"left"|"top"`。
     - `mode`：Sculta 节点默认展示模式，默认 `"png"`，可选 `"3d"|"svg"`。
     - `extraFormats`：如用户要求 CAD/打印/蓝图格式，传 `["step"]` / `["stl"]` / `["3mf"]` / `["obj"]` / `["svg"]`，会自动在画布旁附带对应文件节点。
     - `includePreviewImage`：若用户明确还要单独放一张棚拍图片节点到画布上，传 `true`。
     - `sourceNodeId`：**局部修改画布上已有 Sculta 节点时必填**，会在原节点上直接更新脚本并同步刷新连接的 3D 模型卡片，不重复创建节点。
2. 该工具会自动执行求值、水密与 `lint` 检查，在画布上生成「**可编辑 Sculta 3D 插件节点 + 已连线的 3D 模型（GLB）预览卡片**」，并把 4 视图棚拍 PNG 直接返回给你进行视觉核验。
3. **不要调用 `run_code`/`bash`/`pwsh` 跑外部命令**；若工具返回语法错误、非流形错误、穿模（`Intersecting`）或视觉形态与需求不符，请结合报错/画面修正脚本并传入刚才返回的 `pluginNodeId` 作为 `sourceNodeId` 原地修正（最多修正 2 次）。

### 场景 B：当前在「智能体页面 DSH」（无 `canvas_create_sculta_model`，使用全局 `hios-capabilities`）
1. 编写完整 `Sculta-Pipe` 脚本，调用 **`sculta_build`**：
   - 参数：`title`、`code`、`requestId`（稳定幂等键，修改脚本后换新 `requestId`）、可选 `view`（默认 `"quad"`）、`formats`（默认 `["glb"]`，可加 `"step"|"3mf"|"stl"|"obj"|"svg"`）、`strict`（默认 `true`）。
2. `sculta_build` 会立即返回：
   - 零件不变量（顶点数、面数、`watertight`、包围盒尺寸、体积）与确定性 `lint` + 装配接触图；
   - **内联 4 视图棚拍渲染 PNG**（你可以直接看图核验几何外形、比例与穿模）；
   - 已保存到 HIOS 产物库的 `modelArtifact`（`.glb`）、`previewArtifact`（`.png`）及 `extraArtifacts`。
3. 核验无误后向用户汇报尺寸、零件数、水密/工艺检查结果与已保存产物。
4. 若用户要求「发送到画布 / 展示到画布上」：先 `list_canvases` 查目标画布（或按要求 `create_canvas`），再对 `modelArtifact.artifactId` 调用 **`send_to_canvas`**（HIOS 会自动在目标画布同时放入可编辑的 Sculta 3D 插件节点与已连线的 3D GLB 模型预览卡片；如需单独把 4 视图 PNG 或 STEP/SVG 也放到画布，可再对相应 `artifactId` 调用 `send_to_canvas`）。

---

## 2. Sculta-Pipe 精简语法规范（Z 轴向上，严格水密）

- **结构**：`name = expr | op | op`（支持多行 `|` 管道；以 `_` 开头的变量如 `_cut = ...` 仅作局部辅助体，**不会导出到最终场景**；`del("name")` 删除零件）。
- **语法红线（严禁触犯）**：
  - 管道符必须用单竖线 `|`，**绝对禁止**使用 `|>`、`->`、`=>`（会报 `unexpected character '>'`）。
  - 注释**仅支持 `#` 单行注释**，**严禁**使用 `//` 或 `/* */`（会报 `unexpected character ':'` 或语法错误）。
  - **不支持** `>`、`<`、`==`、`!=`、`if / else`、三元表达式、多行 `def` 或 `return`。
  - 所有尺寸和变化用纯数学公式与列表推导 `[expr for i in range(n)]` 表达；复杂渐变外形优先用 `loft([[z, [(x,y), ...]], ...])` 做多截面放样。
- **单位与参数**：默认单位为米；机械零件/3D 打印/家具尺寸请首行声明 `units("mm")` 或 `units("cm")`。支持标量参数、宏 `def f(a, b=1) = expr`、列表推导 `[expr for i in range(n)]`、数学函数 `+-*/ sqrt sin cos tan asin acos atan atan2 abs pi`。
- **通用关键字参数**：`at=(x,y,z)` 或批量 `at=[(x,y,z), ...]`、`z0=Z`（贴地高度，优先于 `at` 的 Z）、`rot=(rx,ry,rz)`（角度）。

### 基本体（Primitives）
- `box(sx, sy, sz, at=, z0=)`：长方体
- `cyl(r, h, segs=32, axis=x|y|z, at=, z0=)`：圆柱（`segs=6` 为六角柱；`axis` 不加引号）
- `cone(r0, r1, h)`：圆台 / 圆锥
- `sphere(r)`：球体
- `torus(R, r)`：圆环
- `pipe(ro, ri, h)`：空心管
- `gear(teeth, module=1.0, h=1.0, pressure_angle=20, bore=0)`：渐开线直齿轮（两齿轮啮合中心距 `m*(z1+z2)/2`，偶数齿副轮绕 Z 转 `180/z2` 度）
- `extrude2d([(x,y), ...], z0, z1, holes=)`：二维多边形拉伸（支持内孔）
- `revolve([(r,z), ...], segs=32)`：绕 Z 轴旋转成型
- `loft([(z, [(x,y), ...]), ...], segs=24)`：多截面放样
- `thread(r0, r1, pitch, turns)`：水密螺旋螺纹
- `arc_tube(center=(x,y,z), rx=, rz=, start=-90, end=90, r=0.08)`：弧形管（把手/支架）
- `tube([(x,y,z), ...], r=0.08)`：三维折线扫掠管
- `text3d("TEXT", height=0.3, depth=0.08)`：3D 立体文字

### 运算、选择器、摆放与材质（Operations）
- **布尔**：`add(b, at=)`、`cut(b, at=)`、`intersect(b)`（多孔务必用 `at=[...]` 一次性批处理，快且拓扑干净）
- **特征**：
  - `bevel(edges, w, segs=1)` — 语义边选择器：`vertical`、`top_rim`、`bottom_rim`、`outer_rim`、`sharp`、`all`（切勿猜整数索引）
  - `shell(t, open_top=true)` — 抽壳（先 `bevel(vertical, w)` 再 `shell(t)`！）
  - `subsurf(levels=1, crease=false)` — 细分
  - `extrude(faces, d)`、`inset(faces, amt, depth=0)` — 面选择器：`top`、`bottom`、`sides`、`all`
  - `mirror(x|y|z)`、`array(n, step=(dx,dy,dz))` / `pattern_linear(...)`、`radial(n, r=, axis=z)` / `pattern_radial(...)`
- **变换与空间约束**：
  - `move(x, y, z)`、`rot(rx, ry, rz)`、`scale(sx, sy, sz)`
  - `on(base)`（精确落于 `base` 顶面）、`align(x|y|z, min|center|max, val)`、`align_z0(z)`
- **PBR 材质与查询**：
  - `mat("name", color=(r,g,b[,a]), metallic=0.0, roughness=0.5, alpha=1.0, emissive=(r,g,b), emissive_strength=1.0, transmission=0.0, ior=1.5)`（`color` 为 `0..1` sRGB）
  - `smooth(angle=35)`、`flat()`、`clearance(a, b)`、`section(part, z)`、`features(part)`

---

## 3. 工程最佳实践（一次成型高通过率）

1. **通孔必须穿透**：用于 `cut()` 的圆柱/长方体高度应明显大于被切实体厚度，避免共面擦边导致布尔退化。
2. **并集必须微重叠**：用 `add()` 拼接两个部件（如螺栓头+螺纹、杯身+把手、底板+鳍片）时，保持 `0.1–0.5 mm`（或 `0.02` 单位）重叠，不要零厚度相切。
3. **多零件装配不要强行 `add` 合并**：不同材质或可拆分的部件分别命名（如 `base = ...`、`cover = ...`），引擎默认按整个场景导出所有命名零件并保留各自材质，还能自动生成装配接触图检查是否穿模（`Intersecting`）。
4. **倒角与抽壳顺序**：做带圆角的壳体时先 `bevel(vertical, r, segs=3)` 再 `shell(t)`。
5. **命名必须清晰**：不要只写 `_tmp = ...`；至少保留一个不以下划线开头的命名零件作为最终导出实体。
6. **必须满足严格水密**：交付前确认 `watertight: true`、`nonManifoldEdges: 0`，且多零件装配无意外 `Intersecting` 穿模。
