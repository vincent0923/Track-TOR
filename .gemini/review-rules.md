审查时以仓库根目录的 `AGENTS.md` 为准（所有 AI 共用的规矩），另外重点看：

- 有没有改到整合者专属的文件：`index.html` 的 `#ver`、`README.md` 的版本号、`CHANGELOG.md`、`CLAUDE.md`、`.github/`、`android/app/build.gradle` 的签名部分。PR 不是 Claude 开的却改了这些，列为 P1。
- 备份格式（`js/backupcore.js`）：新字段只能追加在末尾，旧进度文件必须仍能导入。破坏这条列为 P0。
- 改了 `css/` 或 `js/` 却没更新 `index.html` 里的 `?v=` 指纹（没跑 `tools/stamp.py`），列为 P0：手机上会新网页配旧脚本。
- 界面文字没用 `T(中文, English)`；在默认就生效的界面里用了 `backdrop-filter`（只写在 `html.glass` 这类特效开关下面的不算）；动画里用了 `var()` 或 `filter`；内联脚本或 `onclick=`；写死颜色而不用主题变量；用 `opacity` 调淡文字。
- 按键：会丢数据、花 G、换计划的键没加 `data-hold`；用了 `confirm()` 或「点两下确认」。
- 有没有顺手改了任务以外的代码、重排或格式化了无关的大段代码（会和别的分支冲突）。
- 提交里不该有的东西：密钥、令牌、进度文件、截图、`www/`、编译产物。
