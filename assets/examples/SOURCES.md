# Example asset provenance

## Original repository demonstrations

These fictional, person-free pairs were generated specifically for this repository on 2026-09-14 using OpenAI image generation. Their `after` images were produced from the matching synthetic inputs using the rules in `SKILL.md`.

| Pair | Source description | People | Third-party source image |
| :--- | :--- | :---: | :---: |
| `lighthouse-before.png` / `lighthouse-after.png` | Fictional lighthouse and rocky coast at blue hour | No | No |
| `architecture-before.png` / `architecture-after.png` | Fictional modern concrete building and reflecting pool | No | No |

The offline studio embeds WebP previews of `lighthouse-before.png` and `lighthouse-after.png` in [studio/demo.js](../../studio/demo.js). The [studio screenshot](../studio-preview.png) shows this demonstration. The Skill uses only the user's chosen source for image content.

[lighthouse-v2-8c.png](./lighthouse-v2-8c.png) uses a separate OpenAI image redraw of `lighthouse-before.png` made with Skill 2.0 at high abstraction. The studio reduced the redraw to a 96 × 64 grid and eight visible colors, then exported it at 4×.

## User-supplied third-party examples

| Pair | Source description | Identifiable people | Third-party source image |
| :--- | :--- | :---: | :---: |
| `desert-figures-before.png` / `desert-figures-after.png` | *Breaking Bad* — figures in the desert | Yes | Yes |
| `sunset-rv-before.png` / `sunset-rv-after.png` | *Breaking Bad* — RV at sunset | Yes | Yes |

The repository owner supplied these frames for the gallery. The original frames, character likenesses, trademarks and their derivative redraws are excluded from the repository's MIT License. Their inclusion does not claim ownership, endorsement or additional reuse rights. Anyone reusing them must independently ensure that they have the necessary rights.
