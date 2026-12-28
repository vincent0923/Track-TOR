# 改安卓壳和原生插件的规矩

- 只有 Claude 改这里；别的 AI 需要原生功能就写在 PR 里。
- 界面一律改网页，网页做不到的才写原生插件（`android/app/src/main/java/app/bg/g/`）。
- 先读 `docs/modules/app.md`；挂件、通知、悬浮歌词、手机播放器在 `docs/modules/music.md`。
- `app/src/main/assets/public/` 是网页的拷贝，由 `npm run sync` 生成，不手改、不提交。
- 签名的钥匙和密码不进仓库；出包只走 `.claude/skills/release/SKILL.md`。
