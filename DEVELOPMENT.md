# HIOS Next 插件开发规范

## 插件增量更新清单

发布插件前，将该插件的新增、修改和删除文件全部暂存，然后运行 `node scripts/generate-plugin-update-manifest.mjs plugins/<plugin-id>`，并将生成的 `plugin-update.json` 与插件修改一同提交、推送及同步 Gitee。清单按 Git 暂存区中的发布字节计算 SHA-256，避免 Windows 换行转换影响校验；每次修改插件文件或版本都必须重新生成。清单不包含自身，暂不支持符号链接和 Git LFS。未提供清单的插件仍可通过完整安装方式更新。

## Skill + MCP 插件（schemaVersion 2）

插件可以独立贡献标准 `SKILL.md` 和 MCP Server，更新插件即可更新能力，不需要修改或重新打包 HIOS 主程序：

```json
{
  "schemaVersion": 2,
  "id": "my-agent-plugin",
  "name": "My Agent Plugin",
  "version": "0.1.0",
  "permissions": ["agent", "process"],
  "contributes": {
    "skills": [
      { "id": "my-skill", "path": "skills/my-skill/SKILL.md", "enabledByDefault": true }
    ],
    "mcpServers": [
      { "id": "server", "name": "My MCP", "transport": "stdio", "entry": "mcp/server.mjs", "runtime": "node", "enabledByDefault": true }
    ]
  }
}
```

- Skill 目录名必须与 `SKILL.md` frontmatter 的 `name` 一致。
- STDIO MCP 需要 `process` 权限；HTTP MCP 需要 `network` 权限。
- `entry` 只能指向插件目录内的 `.js`、`.mjs`、`.cjs` 或 `.py` 文件。
- Node MCP 可声明 `"install": { "npm": true }` 并提交 `package-lock.json`，不要提交 `node_modules`。
- API Key、Token、Cookie、Authorization 等 Secret 不得写入清单；由 HIOS MCP 设置写入系统安全存储。
- MCP Tool 在 Agent 中的唯一 ID 为 `mcp:{pluginId}.{serverId}:{toolName}`。

## 最小清单

每个插件必须包含 `plugin.json`：

```json
{
  "id": "my-plugin",
  "name": "我的插件",
  "version": "0.1.0",
  "description": "插件用途",
  "author": "作者",
  "homepage": "https://github.com/owner/repo/tree/main/plugins/my-plugin",
  "permissions": ["canvas"],
  "contributes": {
    "apps": [
      { "id": "my-app", "title": "我的插件应用", "entry": "app/index.html", "category": "design" }
    ]
  },
  "capabilities": [
    { "id": "my.capability", "title": "我的能力", "description": "能力说明", "settings": true }
  ],
  "nodes": [
    { "id": "my.node", "title": "我的画布节点", "description": "节点说明" }
  ]
}
```

## 字段和权限

- `id`：全仓库唯一，使用小写字母、数字、点、下划线或短横线。
- `version`：遵循 SemVer；发布更新必须递增。
- `capabilities`：安装后注册到能力中心，可声明 `settings: true`。
- `nodes`：安装后注册到无限画布节点菜单。
- `builtin`：仅供 HIOS 主程序内置能力使用，第三方插件不得声明，内置能力也不会出现在插件管理页。
- `rendererEntry`：第三方画布插件的正式入口。界面与业务逻辑应提交到插件目录，主程序只提供稳定协议。
- `contributes.apps[]`：在 HIOS 应用板块贡献完整插件应用。`entry` 必须是插件目录内的 HTML；页面运行在 sandboxed iframe 中，使用 `hios-plugin-app/v1` 的 `ready`、`init`、`state`、`output` 和 `close` 消息。
- 声明 `filesystem` 权限后，renderer 可发送 `request-directory`，用通用目录接口运行本地静态站点。
- 声明 `network` 权限后，renderer 可使用宿主的通用插件浏览器接口。sandbox iframe 内不要直接创建 Electron `<webview>`。

权限：

- `network`：访问网络服务。
- `filesystem`：读取或写入 HIOS 数据目录。
- `canvas`：注册画布能力与节点。
- `agent`：允许 Agent 调用能力。
- `process`：安装或启动插件自带运行时。

插件需要依赖时可声明：

```json
{
  "permissions": ["process"],
  "install": { "npm": true, "python": true }
}
```

仅当目录存在 `package.json` / `requirements.txt` 时才会安装对应依赖。

## 通用插件浏览器接口（Electron 兼容层）

> Tauri/WebView2 版本不提供 Electron `<webview>`。新插件不得把
> `browser-open` / `browser-command` 作为唯一运行路径；读取公开网页应优先使用下方
> `network-request` 协议，再在插件沙箱中生成阅读视图。旧接口仅供 Electron 兼容构建使用。

旧版网页素材类插件可通过 `hios-plugin-node/v1` 消息协议使用 Electron 宿主 WebView：

- `browser-open`：传入 `src`、可选 `userAgent` 和 `{ top, right, bottom, left }` 边距。
- `browser-close`：关闭宿主 WebView。
- `browser-command`：传入唯一 `requestId` 及命令 `load-url`、`back`、`forward`、`reload`、`set-zoom`、`execute-js`、`state`、`set-cookies` 或 `clear-cookies`。
- `browser-result`：宿主按 `requestId` 返回 `result` 或 `error`。
- `browser-event`：宿主推送 `dom-ready`、`did-stop-loading`、`did-fail-load`、`navigation`、`context-menu`。

示例：

```js
parent.postMessage({
  protocol: 'hios-plugin-node/v1', nodeId, pluginId,
  type: 'browser-open',
  payload: {
    src: 'https://example.com/',
    bounds: { top: 70, right: 0, bottom: 0, left: 0 }
  }
}, '*');

parent.postMessage({
  protocol: 'hios-plugin-node/v1', nodeId, pluginId,
  type: 'browser-command',
  payload: { requestId: crypto.randomUUID(), command: 'state' }
}, '*');
```

浏览器会话按 `pluginId` 隔离并持久保存。插件应在 `browser-result` 中匹配 `requestId`，用 `browser-event` 更新导航状态；需要采集网页元素时，可在 `context-menu` 后调用 `execute-js`。用户点击宿主右键菜单“保存原图到画布”时，插件会收到 `{ event: 'context-action', action: 'save-original', params }`。`set-cookies` 接受目标 `url` 与 `name=value; name2=value2` 文本，`clear-cookies` 清空当前插件会话。该协议不依赖具体插件 ID，插件可以独立更新 UI、解析与输出逻辑。

## 通用网络与画布直出

声明 `network` 权限的插件可发送 `network-request`，在 `payload` 中提供唯一 `requestId`、HTTP(S) `url`、可选 `method`、`headers`、`body` 与 `proxy`。宿主通过 `network-result` 返回 `status`、`ok`、`headers`、文本 `body` 或 `error`。请求运行在按插件隔离的 Electron Session 中，适合需要 API Key、代理或规避浏览器 CORS 的素材 API。

图片 `output` 项若带有 `metadata: { addToCanvas: true }`，宿主会保存原图、在插件节点右侧创建图片节点并自动连线。网页素材插件可把右下角批量输出按钮和 `context-action/save-original` 右键动作统一接到这套输出协议。

### 二进制文档保存

支持 `file-store` 协议的 HIOS Next 宿主允许声明 `filesystem` 权限的应用与节点发送 `file-store`：`payload` 为 `{ requestId, key, name, mime, bytes }`。`bytes` 为 `Uint8Array` 或 `ArrayBuffer`，大小为 1 byte–64 MiB；`key` 为 8–80 位字母、数字、`_` 或 `-`，不得提供本机磁盘路径。宿主通过 `file-store-result` 返回 `{ requestId, result: { url, name, size } }` 或 `{ requestId, error }`。

插件仅在成功回复后标记文档已保存。JSON `state` 保存返回的素材 URL，不内嵌文档二进制或大型 base64。快照和图片导出应使用不同的 `key`，避免覆盖快照素材条目。PhotoCraft 是可选的独立插件示例：编辑器、WASM 和字体不随 HIOS 主程序分发。

## 仓库工作流

1. 在 `plugins/<plugin-id>` 新建插件目录。
2. 校验 `plugin.json` 是合法 JSON 且版本已递增。
3. 不提交密钥、Cookie、账号和本机绝对路径。
4. 在本地 HIOS 中通过 GitHub 子目录 URL 安装验证。
5. 验证启用、停用、更新、卸载、深浅主题和重启后的状态。
6. 合并到 `main` 后，用户可通过插件管理的更新按钮获取新版。

提交前运行仓库校验器：

```powershell
node scripts/validate-plugins.mjs
```

校验器会检查清单 ID、SemVer、渲染入口、内联脚本语法，并阻止 Tauri 版网页类插件重新依赖 Electron `<webview>`。

## 兼容性

仓库中的第三方插件均自行携带 `runtime` 界面与业务逻辑，不依赖主程序内的插件 ID 专用适配器。主程序只提供版本化消息协议、画布端口、目录选择和通用浏览器等稳定接口。插件新增页面、解析规则或交互时只需发布新的插件版本；仅在需要一种尚未开放的宿主级能力时，才需要升级 HIOS Next。

## 通用 AI 长任务（应用与节点）

声明 `agent` 权限的已安装、已启用插件可发送 `ai-request`。宿主在 source/origin/pluginId 校验后再由主进程复核真实安装权限；模型凭据不会进入插件。

```js
parent.postMessage({protocol: 'hios-plugin-node/v1', pluginId, nodeId, type: 'ai-request', payload: {
  requestId: crypto.randomUUID(), action: 'catalog'
}}, hostOrigin);
```

应用使用 `hios-plugin-app/v1`。应答为 `ai-result`，payload 含 `requestId`、`result` 或 `error`。

- `catalog`：返回 `choices:[{routeId,routeName,model,modes:['generate','edit','psd']}]`，只列出 AI 路由已启用的能力绑定，不暴露密钥。
- `start`：`clientId` UUID（相同 ID 幂等）、`kind:'image'|'psd'`、`mode:'generate'|'edit'`、`routeId`、`model`、`prompt`、`image`（编辑/分层需要本地 hios-asset 图片 URL）、`layers`（PSD 默认3，2–30）、`size`。立即返回任务 ID 和状态，不等待生成完成。
- `status`：`jobId`，返回 `status:'running'|'success'|'error'|'cancelled'`、`stage`、`elapsedSeconds`、成功时 `output:{url,name}`。
- `cancel`：`jobId`。中止宿主 HTTP/轮询，禁止晚到结果成为可导入结果；PSD 上游没有取消端点时可能继续生成。

任务按账户/插件隔离，每插件同时最多2个，最长30分钟。状态仅存任务元数据和素材引用，不保存 API Key、参考图 base64 或提示词。应将任务 ID 和范围元数据保存在插件 state，再每4秒查询，重载时不重新 start。图片生成复用宿主完整协议中心路由；PSD 使用单独的可编辑文件服务 v2（详见 PhotoCraft 的 backend 文档），只下载同源 PSD，不跟随带凭据重定向。

PhotoCraft 0.4.0 分层使用 `pipeline:local-layers/v1`，由通用视觉和图片编辑模型生成素材清单，在插件本地组装 PSD；要求 HIOS Next 3.0.1+。详见 plugins/photocraft/README.md；不需要部署 PSD 专用后端。

## 节点视觉标准（UI v1）

新插件必须采用 `sdk/plugin-ui` 的共享套件与模板。表单圆角 12px、面板 20px、控件高度 36px、间距 14px；不要对图片/SVG/画布/定位手柄应用通用表单样式。宿主负责外壳，插件负责 iframe 内容。构建后执行 `node scripts/sync-plugin-ui.mjs`，不得只手工修改打包后的 HTML。详见 `sdk/plugin-ui/README.md`。


### 安装时下载素材（dataPacks）

插件可声明 `install: { "dataPacks": "data-packs.json" }`。此清单 schemaVersion=1，packs 为数组，每项包含唯一 id、GitHub repository（owner/repo）、固定 40 位 commit、files（path 相对上游 library/、size、Git blob sha1）。只接受 JSON/PNG/JPEG/WebP，单文件最多 64 MiB，总计最多 32 GiB。宿主在安装事务中下载校验，数据缓存不放入插件代码或主程序安装包；失败阻止激活，重试复用已验证文件。无需 process 权限，不执行上游脚本。

有 filesystem 权限的已启用插件可通过 resource-directory list/restore 使用 `managed:<pack id>`。这些目录由宿主管理，不能用 remove 删除授权。插件卸载不清理下载缓存，重装可复用。安装进度/取消属于宿主插件管理接口，不开放给 iframe。

可选 `packs[].mirrors` 支持最多三个无凭据和参数的 HTTPS 基址，路径为 `<base>/<owner>/<repo>/<commit>/library/<file>`。镜像和源站均必须通过大小与 Git blob 哈希验证；镜像地址不影响缓存标识。

## 液态玻璃材质发布

控件材质使用显式选择器接入。详见 `sdk/plugin-ui/GLASS.md`；同步后运行 `node scripts/check-plugin-ui.mjs` 与 `node --test tests/plugin-glass.test.mjs`。每插件递增版本并重建暂存字节增量清单。

## 通用宿主能力协议 v2（HIOS Next ≥ 5.5.2，App 与 Node 双端统一）

从 HIOS Next `5.5.2` 起，应用宿主（`hios-plugin-app/v1`）与节点宿主（`hios-plugin-node/v1`）共用同一套能力分发层与 `init.payload.features` 能力清单（`protocolVersion: 2`）。新插件优先检测 `features` 后直接调用以下标准消息，无需修改主程序或增加按插件 ID 特判的 IPC：

### 1. 文件存储、另存为、批量导出与目录扫描（`filesystem`）

- **`file-store`**：上限提升至 **256 MiB**，支持 `bytes` 或 UTF-8 `text`，支持常见图片 / 视频 / 音频 / PDF / ZIP / JSON / Markdown / CSV / 3D（GLB/STEP/3MF/STL/OBJ）/ 字体（WOFF2/TTF/OTF）及 `application/x-*` MIME。
- **`file-save`（`features.fileSave`）**：弹出系统原生「另存为」框（支持 `bytes` 或 `text`、最高 256 MiB、`filters`），不向 iframe 泄露磁盘绝对路径，返回 `{ saved, canceled, name, openToken }`；发送 `{ action: 'open', openToken }` 可在系统文件管理器中打开所在目录。
- **`file-save-batch`（`features.fileSaveBatch`）**：支持用户选择一次目录后批量落盘多文件：
  - `{ action: 'choose', title? }` → `{ canceled, token }`
  - `{ action: 'write', token, name, bytes | text, subpath?, overwrite? }` → `{ saved, name }`（`subpath` 仅允许安全相对子目录）
  - `{ action: 'open', token }` → 打开目标文件夹
  - 一次性快捷模式：`{ items: [{ name, bytes | text, subpath? }], title?, openAfter? }` → `{ canceled, savedCount, names, token }`
- **`file-open`（`features.fileOpen`）**：原生文件选择框（`title`、`multiple`、`filters`、`importAsAsset`），单文件上限 64 MiB、总计 256 MiB；`importAsAsset: true` 时直接导入为 `hios-asset://` 地址，否则返回二进制 `bytes`，不泄露本机路径。
- **`resource-directory` 目录扫描（`features.resourceDirectoryScan`）**：对已授权目录发送 `{ action: 'list-entries', id, prefix?, extensions?, maxDepth?, maxEntries?, includeDirectories? }`（别名 `scan`），直接返回相对路径清单 `entries: [{ path, name, size, modifiedAt, isDirectory }]`（自动跳过符号链接与点开头隐藏文件，无需用户二次选目录或手写 `index.json`）。

### 2. 全栈 AI 与泛化 DSH（`agent`）

- **`ai-request`**：
  - `catalog` 返回完整模型与 `modes`（`text`、`vision`、`tools`、`generate`、`edit`、`video`、`audio`、`psd`）及 `protocols` 开关。
  - **`text-complete` / `cancel-text`（`features.aiText`）**：纯文本与多模态看图对话（无需伪造 `tools`），支持 `systemPrompt`、`history`、`temperature` 与最多 8 张本地 `hios-asset://` 图片（单张 ≤ 16 MiB），并发上限 4。
  - **视频 / 音频异步长任务（`features.aiVideo` / `features.aiAudio`）**：`action: 'start'` 新增 `kind: 'video' | 'audio'`，复用 `status` / `cancel` 轮询协议，自动持久化生成结果并返回 `{ url, name, mime }`；每插件并发任务上限提升至 4。
  - **泛化 `dsh-*`（`features.aiDsh`）**：任意声明 `agent` 权限的插件均可使用 `dsh-catalog` / `dsh-start` / `dsh-poll` / `dsh-stop` / `dsh-complete` / `dsh-check`，自动按 `plugin:<pluginId>` 隔离会话。

### 3. 调用本插件自有 MCP 后端（`process` 或 `network`，`features.selfMcp`）

- 插件在 `plugin.json`（`schemaVersion: 2`）的 `contributes.mcpServers` 中声明 Node/Python STDIO（需 `process`）或 HTTP（需 `network`）MCP 服务后，前端 iframe 可直接发送 `mcp-request`（应答 `mcp-result`），宿主严格限定仅允许访问**本插件自己声明的 MCP 服务**，自动注入安全工作区 `_context: { root, baseUrl }`：
  - `{ requestId, action: 'list' }`
  - `{ requestId, action: 'connect' | 'disconnect', serverId }`
  - `{ requestId, action: 'call', serverId, toolName, args? }`（或 `toolId: "mcp:<pluginId>.<serverId>:<toolName>"`）
  - `{ requestId, action: 'read-resource', serverId, uri }` / `{ requestId, action: 'get-prompt', serverId, name, args? }`

### 4. 系统加密凭据存储与网络增强（`network`）

- **`secret-store`（`features.secretStore`，需 `network` 或 `filesystem`）**：按 `(账户, pluginId)` 隔离并使用系统安全存储加密（Windows DPAPI / macOS Keychain），卸载插件自动清理。支持 `set` / `has` / `list` / `delete`，**永不向 iframe 回传明文**。
- **`network-request`（`features.networkBinary`）**：
  - 在 `headers` 值、URL 查询参数（以及显式设 `injectSecrets: true` 时的 `body`）中使用 `{{secret:KEY}}` 占位符，由宿主在发起请求前自动解密注入。
  - 支持 `responseType: 'text' | 'base64' | 'binary'`（二进制响应上限 64 MiB）与 `timeoutMs`（1–180 秒）。
- **`open-external`（`features.openExternal`）**：发送 `{ requestId, url }`（仅限 `http(s)://`）用系统默认浏览器打开外部文档或网页。

### 5. 画布、素材库与系统剪贴板（`canvas`）

- **`asset-read`（`features.assetRead`）**：App 与 Node 双端统一支持，上限提升至 **64 MiB**，可读取节点连线素材、本插件 `file-store` 资产及（App 端）本地素材库资产。
- **`assets-list`（`features.assetsList`）**：列出当前账户素材库摘要（`id / name / kind / mime / url / width / height / createdAt`），支持 `kind` 与 `limit` 筛选，不暴露本机路径。
- **`send-to-canvas`（App 端 `features.sendToCanvas`）**：将图片/媒体/文本直接写入素材库并派发到画布工作区。
- **`clipboard-write`（`features.clipboard`，需 `canvas` 或 `filesystem`）**：宿主级写入系统剪贴板，支持 `{ text }`（≤ 2 MiB）或 `{ imageBytes | imageDataUrl }`（≤ 32 MiB PNG/JPEG/WebP），兼容 Windows 与 macOS 原生剪贴板。

### 6. 节点自定义超时与状态容量

- `plugin.json` 的 `nodes[]` 支持声明 `timeoutMs`（整数 `5000`–`3600000`，即 5 秒–60 分钟，`features.nodeTimeout`），取代按插件 ID 硬编码超时。
- 画布节点 JSON `state` 体积上限由 256 KB 提升至 **2 MiB**（大型二进制仍应使用 `file-store`）。

