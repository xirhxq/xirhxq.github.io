# Siyuan Yang — 个人网站

独立静态网站，通过 GitHub Pages 发布。包含个人简介、教育经历、研究方向、公开论文、项目经历、奖励和工作能力。

网站地址：https://xirhxq.github.io/

## 本地浏览

在本目录启动静态服务器，然后打开其地址。例如已有 Node.js 环境可运行：

```sh
node scripts/preview.cjs
```

默认预览地址为 http://127.0.0.1:4173 。也可使用任意静态服务器托管仓库根目录。`work/` 仅保存本地过程文件，不进入 Git。

## 更新内容

- `index.html`：英文正文、页面结构、联系方式。
- `content.js`：双语教育、项目、奖励和能力条目，论文清单与 BibTeX，以及中文正文。
- `style.css`：颜色、字体、版式、响应式布局。
- `app.js`：中英文切换、引用弹窗、滚动入场、编队概念动画和动效开关。
- `CONTENT_SOURCES.md`：资料与图片来源。
- `THIRD_PARTY.md`：字体与 Amicro 来源及许可证。
- `DEPLOYMENT.md`：已核实的 Pages 配置、发布包与提交确认步骤。

修改 `content.js` 后运行 `node scripts/update-content.cjs`，更新默认英文页面中的静态条目。页面关闭 JavaScript 时仍可阅读完整教育、论文和经历；开启 JavaScript 后可切换语言和复制引用。英文介绍文字位于 `index.html`，中文对应文字位于 `content.js`。

使用 Inter 可变字体，标题加粗、正文保持常规字重。个人介绍采用纯文字，不放真人头像。研究卡片只写概述与动机，具体技术内容链接到论文。未发表工作按公开 arXiv 版本呈现，不显示内部投稿状态或未公开稿件。

章节和操作使用统一的单色 Lucide SVG 图标。Amicro 的滚动入场、轻量交错和悬停背景已适配为原生 CSS/JavaScript；引用复制成功时显示勾选反馈，所有效果遵循减少动态效果设置和暂停开关。

运行 `node scripts/build-site.cjs` 生成干净的 `dist/` 发布包并核验资源、锚点、图标、翻译和 DOI/arXiv 引用一致性。站点还包含 `404.html`、`robots.txt` 和 `sitemap.xml`。

本地托管字体，默认无外部脚本、跟踪器或 API 请求；访问论文、视频和邮箱需点击链接。动画适配系统减少动态效果设置，支持手动暂停；离开窗口或动画离屏时停止绘制 Canvas。

## 上线

作者确认设计及内容并明确批准 Git 提交后，再提交并推送到实际 Pages 发布分支。此仓库的发布配置尚未变更。`.nojekyll` 让静态文件直接发布。
