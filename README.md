<div align="center">

<img src="./assets/brand/social-preview-1280x640.png" width="100%" alt="Photo Abstract Pixel — read the image, rebuild the relationships">

# Photo Abstract Pixel

**理解照片，再用像素重新组织它。**

[![Codex Skill](https://img.shields.io/badge/Codex-Skill-111827?style=for-the-badge&logo=openai&logoColor=white)](./SKILL.md)
[![License: MIT](https://img.shields.io/badge/License-MIT-E56B4E?style=for-the-badge)](./LICENSE)
[![中文](https://img.shields.io/badge/README-中文-F3D6C6?style=for-the-badge)](./README.md)
[![English](https://img.shields.io/badge/README-English-8AA1D4?style=for-the-badge)](./README.en.md)

**Skill 2.0** 指导图像工具将照片重绘成克制的抽象像素画，保留主体、留白和光色关系。**离线工作台**让你对照原图改色，按指定网格和颜色上限导出 PNG。

[离线工作台](#离线工作台) · [安装 Skill](#安装与更新) · [中文提示词](./references/photo-abstract-pixel-prompt.zh-CN.md) · [English prompt](./references/photo-abstract-pixel-prompt.en.md)

</div>

---

## 离线工作台

下载并解压完整仓库，双击 [`studio/index.html`](./studio/index.html)。中文界面自带灯塔示例，无需安装软件包、启动服务器或登录。工作台在浏览器里处理图片，不上传文件，也不调用模型。

![灯塔原图与像素画分屏对比，画面下方可逐色修改，右侧可调整网格和导出倍率](./assets/studio-preview.png)

**只做本地转换**时，拖入一张 PNG、JPEG 或 WebP，调整网格和色板，再点「导出 PNG」。

**需要 AI 重绘**时，先[安装 Skill](#安装与更新)，在支持参考图生成的 Codex 环境中完成重绘。

1. 点「导入原图」，设置网格长边、颜色上限和对比度。
2. 点「生成重绘提示词」，选择抽象度，写下希望保留的特征。复制提示词到 Codex 并**附上原图**。
3. 保存生成的图片，回到工作台点「导入重绘稿」。拖动对比线，左侧看原图，右侧看重绘稿转换出的像素画。直接拖入文件会替换原图。
4. 点击色块替换画面中对应的颜色。选好倍率后点「导出 PNG」。文件只含完整像素画，对比线和参考网格仅用于预览。

导入新图片会清除手动配色，刷新页面会回到示例。请在切换前导出作品。

### 网格、色板与导出

| 调整项 | 范围 | 默认 | 效果 |
| :--- | :--- | :--- | :--- |
| 网格长边 | 32–256 格 | 120 格 | 格数越少，像素块越大。短边按比例取整 |
| 颜色上限 | 2–24 色 | 14 色 | 色板显示实际可见色数，可能低于上限 |
| 对比度 | −50% 至 +50% | 0% | 在合并近似色前调整明暗差 |
| 清理零散像素 | 开 / 关 | 开 | 合并与周围颜色相近的孤立像素 |
| 导出倍率 | 1×、2×、4×、8× | 4× | 1× 保留原生网格，放大时每格变成同色方块 |

在灯塔示例中，把长边设为 **96 格**、颜色上限设为 **8 色**，得到 96 × 64 的网格。选 **4×** 可导出 384 × 256 的 PNG，每格对应 4 × 4 个像素。

[下载 8 色成品](./assets/examples/lighthouse-v2-8c.png) · 这张图用了同一张灯塔原图，经 Skill 2.0 高抽象度重绘后按上述参数导出。

透明图片按每格的平均不透明度处理。低于 50% 的格子完全透明，其余格子完全不透明。透明格不计入颜色上限。

## 安装与更新

只用工作台可以跳过安装。也可以直接复制[中文](./references/photo-abstract-pixel-prompt.zh-CN.md)或[英文](./references/photo-abstract-pixel-prompt.en.md)提示词，附上照片交给支持参考图的图像工具。

首次安装 Skill 时，按 [Codex 技能文档](https://developers.openai.com/codex/skills/) 使用个人技能目录。使用 ZIP 版时，把含有 `SKILL.md` 的文件夹复制为 `~/.agents/skills/photo-abstract-pixel`。要安装 GitHub 默认分支，可在 Bash、Zsh 或 PowerShell 里运行以下命令。

```sh
git clone https://github.com/modest021/photo-abstract-pixel.git "$HOME/.agents/skills/photo-abstract-pixel"
```

在 Codex 中附上[灯塔原图](./assets/examples/lighthouse-before.png)，试试下面两轮请求。若技能列表未刷新，重启 Codex。

> 使用 `$photo-abstract-pixel` 把这张照片重绘为抽象像素画。保留塔顶暖光和右侧留白。
>
> 只简化水面波纹，保持岸线、倒影位置和色板。

[Skill 2.0](./SKILL.md) 默认保留取景，采用中等抽象度，交付一张图。**6–14 个主色是视觉目标**，原图颜色更少时沿用原有配色。需要限制 PNG 的实际色数或尺寸时，在工作台导出。

若 `~/.codex/skills/photo-abstract-pixel` 中的旧版仍能正常使用，请保留原路径，无需重复安装。

- 手动复制或解压安装的版本，请先备份本地修改，再用新版文件更新。
- 用 Git 克隆安装的版本可执行以下命令。若克隆位置不同，请换成原克隆目录。

```sh
git -C "$HOME/.agents/skills/photo-abstract-pixel" pull --ff-only
```

## ✦ 效果预览

以下是原图与 AI 重绘稿的对照。工作台以重绘稿为输入时，还会按选定的网格和色板转换一次。

<table>
  <tr>
    <th width="50%">原始图像</th>
    <th width="50%">抽象像素重绘</th>
  </tr>
  <tr>
    <td><img src="./assets/examples/lighthouse-before.png" width="100%" alt="Lighthouse source image"></td>
    <td><img src="./assets/examples/lighthouse-after.png" width="100%" alt="Lighthouse abstract pixel redraw"></td>
  </tr>
  <tr>
    <td><img src="./assets/examples/desert-figures-before.png" width="100%" alt="Desert figures source image"></td>
    <td><img src="./assets/examples/desert-figures-after.png" width="100%" alt="Desert figures abstract pixel redraw"></td>
  </tr>
  <tr>
    <td><img src="./assets/examples/architecture-before.png" width="100%" alt="Architecture source image"></td>
    <td><img src="./assets/examples/architecture-after.png" width="100%" alt="Architecture abstract pixel redraw"></td>
  </tr>
  <tr>
    <td><img src="./assets/examples/sunset-rv-before.png" width="100%" alt="Sunset RV source image"></td>
    <td><img src="./assets/examples/sunset-rv-after.png" width="100%" alt="Sunset RV abstract pixel redraw"></td>
  </tr>
</table>

> 灯塔和建筑为本仓库原创演示。沙漠人物与房车两组使用了仓库作者提供的《绝命毒师》画面。详见[素材来源说明](./assets/examples/SOURCES.md)。

## 开发与维护

在仓库根目录用 Node.js 运行像素引擎测试和单文件打包命令，无需安装 npm 依赖。

```sh
node --test tests/pixels.test.js
node scripts/pack.js
```

打包后可直接双击仓库根目录的 `photo-abstract-pixel.html`，也可单独复制这个文件到其他设备使用工作台。

## ✦ 图片与隐私

- 主动将图片交给 Codex 或其他图像服务时，图片处理遵循对应服务的隐私政策。
- 请确保你有权处理输入图片，尤其是人物照片、商业摄影和受版权保护的画面。
- 本仓库许可证不授予用户输入图片或生成结果涉及的第三方权利。

## ✦ License

本项目的 Skill、工作台代码、文档及原创品牌素材采用 [MIT License](./LICENSE)。用户提供的第三方示例画面及其衍生重绘不包含在该许可中。

<div align="center">

如果它帮你把一张照片变成了更有意思的像素记忆，欢迎点一个 Star ✦

</div>
