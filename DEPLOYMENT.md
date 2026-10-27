# GitHub Pages 上线准备

## 已核对的现有配置

2026-10-27 通过 GitHub 只读接口确认：

- 仓库：`xirhxq/xirhxq.github.io`，公开仓库，默认分支 `main`。
- 网站地址：`https://xirhxq.github.io/`。
- Pages 发布来源：`main` 分支根目录，现有 branch-based / legacy 构建。
- HTTPS 强制开启。
- 当前线上主分支 `93851ef51cb2c75dfde4fdcc9e4c4e7a1943fce1`。本地起点 `39b1a1f` 落后一条提交，差异仅将旧 Notion 跳转更新到 `https://siyuanyang-xirhxq.notion.site/cv`。该记录应保留在发布提交的历史中，禁止强制覆盖远端。

不需要切换托管服务、购买域名或更改 Pages 发布设置。新静态主页将替换旧重定向。

## 本地验收与发布包

```sh
node scripts/build-site.cjs
node scripts/preview.cjs dist
```

构建过程更新完整静态内容，检查本地资源、锚点、图标、翻译和引用链接一致性，输出 `dist/`。该目录仅包含公开站点及字体/图标许可证，不包含过程文件、内容来源笔记和构建脚本。`work/release-manifest.json` 记录每个公开文件的字节数与 SHA-256。

也可在仓库根目录运行 `node scripts/preview.cjs` 预览源码版本。

## 发布门控

作者于 2026-10-27 明确要求“正式上线”，已批准本次发布提交与推送。后续新提交继续遵循作者的全局 Git 确认规则。

确认后，从最新远端 `main` 同步基线并保留本地已验收的网页内容；重新构建核验，创建不含 `Co-Authored-By` 的发布提交，再正常推送 `main`，不使用 force push。现有 Pages 会自动发布根目录中的静态文件，`.nojekyll` 保持直接静态发布。

发布后读取 Pages 构建结果，并核验线上首页、字体、图标、404、robots 与 sitemap。只有实际线上核验成功后，才将任务标记为已上线。
