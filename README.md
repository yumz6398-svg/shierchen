# 十二辰 · 十二生肖水墨图鉴

从子鼠到亥猪，循十二地支，读一则生肖故事，做一张水墨画笺。

![十二辰桌面首页](docs/home.webp)

## 体验

- 浏览十二幅水墨插画，查看地支、时辰、故事出处和民俗寓意。
- 按公历日期查询生肖。支持 1901 至 2100 年，以农历正月初一换年。十二时辰按设备本地时间显示。
- 每轮五道题，答完可查看解析与重练错题。
- 为生肖选择梅雪或青竹笺纸，填写题词与落款，导出 PNG 图片。
- 使用页脚的「使用与隐私」下载单文件离线版，或将整册图鉴打印为十二页 A4。

![移动端首页、生肖详情和切换面板](docs/mobile.webp)

## 本地运行

使用 Node.js 24 和 pnpm 11。依赖由 pnpm-lock.yaml 锁定。

```sh
pnpm install --frozen-lockfile
pnpm dev
```

执行以下命令生成静态站和离线文件，检查内部链接并预览。

```sh
pnpm run build
node scripts/verify-static.mjs
pnpm preview
```

静态站在 `dist/`，本地离线文件为 `预览.html`。构建后执行 `pnpm test` 可用本机 Edge 跑完整浏览器测试。仅装有 Chrome 时，运行测试前可在 PowerShell 中设置 `$env:BROWSER_CHANNEL = 'chrome'`。截图与全册 PDF 输出到 `预览图/`。

## 发布到 GitHub Pages

1. 将本目录的内容提交到 GitHub 仓库的默认分支，保留 `.github/workflows/`。建议默认分支名为 `main`。
2. 在 **Settings → Pages → Build and deployment → Source** 选择 **GitHub Actions**。
3. 在 **Actions → Publish Pages → Run workflow** 选择默认分支并运行。部署成功后，在任务摘要中打开页面地址。
4. 后续可重复手动发布。若需要每次推送到 main 自动发布，在 **Settings → Secrets and variables → Actions → Variables** 添加仓库变量 `AUTO_PUBLISH`，值设为 `true`。

推送到 main 或提交拉取请求会运行 Check site，检查项目子目录下的构建结果。发布流程从 GitHub Pages 读取实际地址，生成静态资源路径、规范链接、分享图片地址和站点地图，仅上传 dist。更改仓库名或自定义域名后应重新发布。

本机模拟项目页时，在 PowerShell 设置 `$env:SITE_URL = 'https://example.github.io/shierchen/'` 后执行构建、检查与预览，使用同一终端。需要恢复根目录时清除变量并重新构建。

[GitHub Pages 工作流说明](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages) · [Vite 部署说明](https://vite.dev/guide/static-deploy.html#github-pages)

## 项目结构

| 目录 | 用途 |
| --- | --- |
| src | Vue 3 组件、图鉴数据、生肖计算、小测、画笺与响应式排版 |
| public | 上线用的插画、字体、许可与站标 |
| scripts | 预渲染、站点元数据生成、静态检查与浏览器测试 |
| docs | 桌面与手机预览 |
| .github/workflows | 持续集成和 Pages 发布 |

## 内容、隐私与许可

图鉴文字为白话整理，故事类型和来源可在各详情页及关于页查阅。历法资料参考[香港天文台公历与农历对照表](https://www.hko.gov.hk/tc/gts/time/conversion.htm)。水墨插画及画笺底图由 OpenAI 图像工具生成。标题使用 Ma Shan Zheng 字体子集，遵循 [SIL Open Font License 1.1](public/fonts/OFL.txt)。外部资料的权利归相应权利人所有。

收藏、最近浏览、字号与最佳成绩存放在当前浏览器内。日期和自填题词在本地处理，无需登录。托管服务可能记录访问日志。

仓库未指定项目级开源许可证。第三方内容适用各自的条款。
