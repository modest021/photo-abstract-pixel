<div align="center">

<img src="./assets/brand/social-preview-1280x640.png" width="100%" alt="Photo Abstract Pixel — read the image, rebuild the relationships">

# Photo Abstract Pixel

**Understand the photograph. Rebuild it in pixels.**

[![Codex Skill](https://img.shields.io/badge/Codex-Skill-111827?style=for-the-badge&logo=openai&logoColor=white)](./SKILL.md)
[![License: MIT](https://img.shields.io/badge/License-MIT-E56B4E?style=for-the-badge)](./LICENSE)
[![中文](https://img.shields.io/badge/README-中文-F3D6C6?style=for-the-badge)](./README.md)
[![English](https://img.shields.io/badge/README-English-8AA1D4?style=for-the-badge)](./README.en.md)

**Skill 2.0** guides an image model to redraw a photograph as restrained abstract pixel art, preserving its subjects, negative space and lighting. The **offline studio** lets you compare the result with the original, edit colors and export a PNG with a precise grid and palette limit.

[Offline studio](#offline-studio) · [Install the Skill](#installation-and-updates) · [English prompt](./references/photo-abstract-pixel-prompt.en.md) · [中文提示词](./references/photo-abstract-pixel-prompt.zh-CN.md)

</div>

---

## Offline studio

Download and extract the full repository, then double-click [`studio/index.html`](./studio/index.html). The studio opens in Chinese with a built-in lighthouse example. It runs in your browser without a server, extra packages or an account. It does not upload your images or call a model.

![Lighthouse comparison with editable colors below the canvas and grid and export settings on the right](./assets/studio-preview.png)

**For local conversion**, drop a PNG, JPEG or WebP onto the page, adjust the grid and palette, then click **导出 PNG** (Export PNG).

**For an AI redraw**, [install the Skill](#installation-and-updates) and use a Codex environment that supports image generation from a reference.

1. Click **导入原图** (Import original). Set the grid size, color limit and contrast.
2. Click **生成重绘提示词** (Generate prompt). Choose the abstraction level and describe details to keep. Copy the prompt into Codex and **attach the original image**.
3. Save the generated image and select **导入重绘稿** (Import redraw). Drag the divider to compare the original on the left with the pixel version of the redraw on the right. Dropping a file on the page replaces the original.
4. Click a swatch to replace its color throughout the picture. Choose a scale and click **导出 PNG**. The export includes the full pixel artwork. The divider and grid overlay appear only in the preview.

Importing a new image clears manual color edits. Refreshing the page restores the demo. Export your work before switching images or refreshing.

### Grid, palette and export

| Control | Range | Default | Effect |
| :--- | :--- | :--- | :--- |
| 网格长边 · Long edge | 32–256 cells | 120 | Fewer cells give larger pixels. The short side rounds to the nearest cell |
| 颜色上限 · Color limit | 2–24 | 14 | The palette shows the actual number of visible colors, which can be lower |
| 对比度 · Contrast | −50% to +50% | 0% | Adjusts tonal separation before similar colors are merged |
| 清理零散像素 · Cleanup | On / off | On | Merges isolated pixels with neighbors of similar color |
| 导出倍率 · Export scale | 1×, 2×, 4×, 8× | 4× | 1× preserves the native grid. Higher scales repeat each cell as a solid square |

Try **96 cells** on the long edge and a limit of **8 colors** on the lighthouse demo. The native grid is 96 × 64. At **4×**, each cell becomes a 4 × 4 block in a 384 × 256 PNG.

[Download the 8-color PNG](./assets/examples/lighthouse-v2-8c.png) made from a fresh, highly abstract Skill 2.0 redraw of the same source with these export settings.

Cells below 50% average opacity become fully transparent. All other cells become opaque. Transparent cells do not count toward the color limit.

## Installation and updates

Skip installation for studio-only use. You can also copy the [English](./references/photo-abstract-pixel-prompt.en.md) or [Chinese](./references/photo-abstract-pixel-prompt.zh-CN.md) prompt into an image tool that accepts reference images and attach your photo.

For a first installation, use the personal skills directory in the [Codex skills guide](https://developers.openai.com/codex/skills/). With a ZIP, copy the folder containing `SKILL.md` to `~/.agents/skills/photo-abstract-pixel`. To install the default branch from GitHub, run this command in Bash, Zsh or PowerShell.

```sh
git clone https://github.com/modest021/photo-abstract-pixel.git "$HOME/.agents/skills/photo-abstract-pixel"
```

Attach the [lighthouse source](./assets/examples/lighthouse-before.png) in Codex and try these two requests in sequence. Restart Codex if the Skill does not appear.

> Use `$photo-abstract-pixel` to redraw this photo as abstract pixel art. Keep the warm light at the top of the lighthouse and the open space on the right.
>
> Simplify only the ripples. Keep the shoreline, reflection placement and palette.

[Skill 2.0](./SKILL.md) defaults to the original framing, medium abstraction and a single finished image. The Skill **aims for 6–14 dominant colors**. A source with fewer colors can keep its smaller palette. Use the studio to enforce a color limit or pixel dimensions in the exported PNG.

If you already have a working installation under `~/.codex/skills/photo-abstract-pixel`, keep it and avoid installing a second copy.

- For a manual copy or ZIP installation, back up local changes before replacing the files.
- For a Git clone, use the following command and substitute your original clone path if it differs.

```sh
git -C "$HOME/.agents/skills/photo-abstract-pixel" pull --ff-only
```

## ✦ Gallery

Each pair shows the source and the AI redraw. When you import a redraw, the studio applies your selected grid and palette to it.

<table>
  <tr><th width="50%">Source</th><th width="50%">Abstract pixel redraw</th></tr>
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

> The lighthouse and architecture pairs are original repository demonstrations. The desert figures and RV pairs use frames from *Breaking Bad* supplied by the repository owner. See [asset provenance](./assets/examples/SOURCES.md).

## Development and maintenance

Run the pixel engine tests and build a standalone studio from the repository root with Node.js. Both commands use only built-in modules.

```sh
node --test tests/pixels.test.js
node scripts/pack.js
```

Double-click the resulting `photo-abstract-pixel.html` in the repository root, or copy that single file to another device.

## ✦ Privacy and image rights

- When you send an image to Codex or another image service, that service’s privacy policy applies.
- Make sure you have the right to process your inputs, especially portraits, commercial photography and copyrighted frames.
- This repository's license does not grant rights to user inputs or third-party content in generated outputs.

## ✦ License

The Skill, studio code, documentation and original brand assets are released under the [MIT License](./LICENSE). User-supplied third-party examples and their derivative redraws are excluded.

<div align="center">

If this skill turns a photograph into a memorable pixel abstraction, consider leaving a Star ✦

</div>
