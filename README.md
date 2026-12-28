# 推理光轨 · dsh-reasoning-glow

[![npm version](https://img.shields.io/npm/v/dsh-reasoning-glow.svg)](https://www.npmjs.com/package/dsh-reasoning-glow)
[![license](https://img.shields.io/npm/l/dsh-reasoning-glow.svg)](LICENSE)

在 DeepSeek Harness（DSH）的输入框里，用一条滑轨调整推理强度。拖动时预览，松手后提交。点档位下方的模型名，可以切换模型。

A compact, Codex-style reasoning slider for the DeepSeek Harness composer. Drag to preview a level, release to apply it, or select the model name to switch models.

<img src="docs/screenshot.webp" width="604" alt="深色主题的 Max 档与浅色主题的 High 档">

[查看拖动和回弹动图](docs/motion.webp)

## 操作 / Controls

- 拖动白色滑块，标题随档位变化。松手后滑块吸附到最近的档位，取消拖动或窗口失焦时保留原档位。
- 轻点轨道或用方向键逐档切换。用 `Home` 和 `End` 跳到两端。
- 当前档位与服务商默认值不同时，点右上角的复位按钮即可恢复默认。
- 点模型名打开分组列表。可用上下键浏览、回车选择、`Esc` 返回。换模型时优先保留新模型支持的当前档位。
- 只有滑到最高档时，固定刻度才会隐藏。两股细小光点交错流动，鼠标划过时会向指针轻轻聚拢，停下后自然散开。启用系统的“减少动态效果”后，滑块直接定位，光点静止。

## 安装 / Install

**GitHub v0.1.4** · [下载源码 ZIP](https://github.com/WH-kt/dsh-codexstyle-slide/archive/refs/tags/v0.1.4.zip)，解压后在 DSH 桌面端插件管理器中选择包含 `package.json` 的目录。无需构建或安装开发依赖。

也可以在解压目录的上一级执行以下命令。

```sh
dsh plugin --profile desktop add ./dsh-codexstyle-slide-0.1.4
```

**npm** · 以下命令安装 npm 上已发布的版本，可能与 GitHub 版本不同。

```sh
dsh plugin add dsh-reasoning-glow
# 指定桌面端配置
dsh plugin --profile desktop add dsh-reasoning-glow
```

安装或更新后保存草稿并刷新 DSH 窗口。

## 实现 / Implementation

- 浏览器端位于 `client.js`，由 DSH 提供 React。无需构建，无第三方运行时依赖。
- 通过 `conversation.input.model` 槽位（`priority: -1`）接管模型选择器。依赖 `slots`、`modelDirectories`、`sessions`、`locale`、`remote` 和 `remote.session`。
- 档位和名称来自当前会话的模型目录，界面支持中文和英文。
- 常规面板为 244 × 96 CSS 像素，窄窗口下会收缩。轨道高 24 像素，滑块高 20 像素，静止时内缩 2 像素。两端弧线参考 [Apple 的同心圆角设计](https://developer.apple.com/documentation/swiftui/edge/corner/style/concentric)。
- 跨过档位才更新 React 预览。模型按钮按最宽的档位文字预留空间，切换时弹窗保持原位。
- 最高档用一张小画布绘制粒子。窗口隐藏时暂停绘制，离开最高档或关闭面板时释放画布和动画。

## 开发 / Development

使用 Node.js 22 或更新版本。基础测试无需安装依赖。

```sh
npm test
```

浏览器测试需要本机已安装 Chrome，也可将环境变量 `BROWSER_CHANNEL` 设置为 `msedge`。以下命令会安装仅供开发使用的 React、React DOM 和 Playwright Core。

```sh
npm install --no-package-lock
npm run test:browser
```

打开 [test/preview.html](test/preview.html) 可在本地试用真实的插件组件。预览页使用模拟模型目录，切换档位不会写入 DSH。

- `test/smoke.mjs` 检查加载、槽位注册、模型选择和渲染。
- `test/browser.mjs` 模拟 DSH 的全局圆角和靠右布局，检查轨道边距、弹窗位置、拖动与取消、弹性吸附、触控、键盘、模型切换、长名称和窄窗口。它也会读取画布像素，验证动画播放、停止和减少动态效果。

## License

[MIT](LICENSE)
