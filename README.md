# 天际跃轨 · Skyline Shift

[在线开跑](https://youlinh.github.io/skyline-shift/) · [星光游戏屋](https://youlinh.github.io/)

在夕阳下的三列火车之间换道，跳过矮栏、滑过横杆，沿着金币跑得更远。磁铁能吸附金币 10 秒，护盾能抵挡一次碰撞。三颗心用完，本局结束。

| 动作 | 键盘 | 触屏 |
| --- | --- | --- |
| 向左、向右换道 | ← / → 或 A / D | 左滑、右滑 |
| 跳跃 | ↑、W 或空格 | 上滑或轻点 |
| 滑铲、快速落地 | ↓ 或 S | 下滑 |
| 暂停、继续 | P 或 Esc | 点暂停或继续按钮 |

请使用支持 WebGL 2 的浏览器。最佳距离和音效设置保存在当前浏览器中，不会从其他站点同步。

## 离线游玩和开发

下载 [单文件游戏](https://raw.githubusercontent.com/youlinh/skyline-shift/main/dist/index.html) 并使用浏览器打开。所有贴图、脚本和样式都已打包进 HTML。

使用 Node.js 和 npm 在仓库根目录构建并测试。

```sh
npm ci
npm run build
npm test
```

游戏逻辑和渲染代码位于 src，贴图位于 art。构建脚本使用 esbuild 打包 Three.js，生成的 HTML 包含 Three.js 许可证。测试覆盖换道、跳跃、滑铲、道具、碰撞、路线可通行性和单文件打包。

GitHub Pages 从 gh-pages 分支根目录发布。更新时先提交构建后的 dist 目录，再运行 `git subtree push --prefix=dist origin gh-pages`。
