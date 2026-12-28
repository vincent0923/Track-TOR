---
name: review-pr
description: 审别的 AI（Gemini 等）的 PR，合并进 main。用户说「Gemini 做好了」「审一下」「合并」时用；也包括给别的 AI 派任务。
---

# 审 PR、派任务

- 用户说「Gemini 做好了」或「审一下」时，自己去 GitHub 找最新的 PR 来审，不要让用户报编号。
- 先看 Gemini 自动审的评论，再自己看 diff：守不守 `AGENTS.md`，有没有碰整合者专属的文件，`tools/check.mjs` 过没过，有没有改到任务以外的东西。
- 没问题就合并（squash），再在 `main` 上补版本号、`CHANGELOG.md`、`docs/PRODUCT.md`、`docs/modules/` 里对应的那份，跑一遍检查，出安装包。有问题就在 PR 里写清楚哪里要改，不替它大段重写。
- Gemini 的图片以 base64 交在 PR 的 `inbox/<任务>/<入库路径>.b64`（`GEMINI.md`「交图片素材」）：合并时解码放到入库路径、删掉 `inbox/`；新主题由我补齐（`index.html` 的 `<link>`、`sw.js`、零件库、缩略图和登记表的 `thv`；登记本身在 `css/themes/registry.json`）。
- 给别的 AI 派任务时：一件事一个，写清楚要改哪些文件、不许碰哪些、怎么算做完。Gemini 自动审 PR 的补充规则在 `.gemini/review-rules.md`。
