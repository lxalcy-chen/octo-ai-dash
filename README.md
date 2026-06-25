# 八爪鱼 AI 主项目

这是八爪鱼 AI 后台 + 视频生产统一项目。当前项目是主项目，后续网页后台迭代、后台演示素材、Remotion 视频生成、Lottie 素材调用、SRT/segments 时间轴管理、Codex 提示词和工作流文档都在这里维护。

## 常用目录

- `src/components`：后台网页和 Remotion 可复用组件。
- `src/pages`：后台页面入口。
- `src/remotion`：当前主项目的 Remotion composition 和视频组件。
- `public/logo.png`：八爪鱼主 Logo 固定路径，不移动、不重绘。
- `public/lottie`：统一存放 Lottie JSON。
- `public/pingtai`：平台 Logo 和平台品牌素材。
- `public/audio`：Remotion 可通过 `staticFile('audio/文件名')` 调用的音频素材。
- `scripts/lottie-preview`：Lottie 索引和预览工具。
- `scripts/video-tools`：视频生产辅助脚本，例如 Lottie 转 mov。
- `scripts/subtitle-tools`：音频转 SRT / segments / transcript 工具。
- `workflow/srt`：SRT 字幕文件。
- `workflow/segments`：`*.segments.json` 时间轴文件。
- `workflow/prompts`：历史提示词、转写文本和工作流记录。
- `mov`：Lottie 转 mov 的默认输出目录，放在根目录方便快速打开。
- `workflow/outputs`：脚本生成的历史视频或中间产物归档。
- `workflow/references`：视频和视觉制作参考素材。
- `workflow/legacy`：迁入项目历史源码、旧配置和同名冲突文件归档。
- `docs/project-rules`、`docs/visual-rules`、`docs/video-workflow`：项目规范、视觉规范和视频流程文档。

## Lottie 规则

所有 Lottie JSON 放在 `public/lottie`。网页运行时使用 `/lottie/文件名.json`，Remotion 中优先使用 `staticFile('lottie/文件名.json')`。新增或删除 Lottie 后运行：

```bash
npm run lottie:index
```

需要浏览素材时运行：

```bash
npm run lottie:preview
```

## Remotion 规则

当前主项目 Remotion 入口保留为 `src/remotion/index.tsx`。新增视频优先放在 `src/remotion`，并在 `src/remotion/Root.tsx` 注册 composition。公共静态素材通过 `staticFile()` 读取：

- Logo：`staticFile('logo.png')`
- Lottie：`staticFile('lottie/文件名.json')`
- 平台 Logo：`staticFile('pingtai/文件名.png')`
- 音频：`staticFile('audio/文件名.wav')`

历史迁入 Remotion 项目已归档到 `workflow/legacy/incoming-workflow-project`，不要直接覆盖主项目 `src` 或 Remotion 配置。

## SRT / Segments 规则

- SRT 放在 `workflow/srt`。
- `*.segments.json` 放在 `workflow/segments`。
- 转写文本和提示词放在 `workflow/prompts`。

音频转字幕工具默认会分别写入这些目录：

```bash
npm run transcribe -- public/audio/example.wav
```

## Lottie 转 Mov 输出

`output` 是迁入工作流中用于执行 Lottie 转 mov 后的输出目录。当前默认输出放在根目录：

```text
mov
```

新转换默认读取 `public/lottie`，输出到 `mov`：

```bash
npm run lottie:mov
```

## 常用命令

固定端口：

- 网页后台：`http://localhost:8080`
- Lottie 预览后台：`http://localhost:3000`

```bash
npm install
npm run dev
npm run services:start
npm run build
npm run lint
npm run preview
npm run remotion:studio
npm run remotion:still
npm run lottie:index
npm run lottie:preview
npm run lottie:mov
npm run transcribe -- public/audio/example.wav
```
