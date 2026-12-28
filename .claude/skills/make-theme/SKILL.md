---
name: make-theme
description: 照 Gemini 出的设计图做一套新主题，或改、删一套主题。用户说主题的设计图「做好了」，或要加、改、删主题时用。
---

# 做主题

- Gemini 设计主题走 `docs/design/BRIEF.md`：它只出图，交到用户 Google Drive「薄g 设计/<id>/」；用户说「做好了」我就去拿，照图写主题，用 `node tools/design-kit.mjs <id> <输出> <效果图文件夹>` 出左右对比图调到接近，对比图发给用户看。App 界面改了以后重跑 `node tools/design-kit.mjs` 更新底稿。
- 要做全的清单在 `GEMINI.md`「做一套新主题要做全」，样式的规矩在 `css/AGENTS.md`，做法在 `docs/modules/themes.md`。
- 改一套主题，别的主题不许变：改之前、之后各跑一次 `node tools/shots.mjs <仓库外的文件夹>`，用 `python3 tools/shotdiff.py <之前> <之后>` 比。
- 主题只推 `main` 就到手机上，不用出包（见 release 那份）。
