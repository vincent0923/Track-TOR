# 不全过就不出包

**决定**：没验收，或验收后又改过，安装包做不出来（`android/app/build.gradle` 拦着）。

**原因**：改动很多，靠人记得去测不可靠。

**所以**：流程在 `docs/runbooks/acceptance.md`；没跑过 `tools/check.mjs` 的网页改动也提交不了（`.claude/hooks/pre-commit`）。
