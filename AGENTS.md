# 博G · bG：所有 AI 助手共用的规矩

Claude、Gemini、Codex 等所有在这个仓库写代码的 AI 都照这份做。细节在 `docs/DEV.md`（按标题搜，用到哪段读哪段）；产品现在什么样、设计取向在 `docs/PRODUCT.md`（改产品前先读）。

## 这是什么
- 产品是安卓 App **薄gc**：静态网页（无构建、无框架）装进 Capacitor 壳。界面一律改网页（`index.html`、`css/`、`js/`），网页做不到的写原生插件（`android/app/src/main/java/app/bg/g/`）。网页版已归档，不再单独发布。
- 脚本都带 `defer`、按 `index.html` 里的顺序执行、共享全局作用域；没有模块、没有打包。
- 数据全在手机的 `localStorage`（`tracktor-data` 和 `tracktor-` 开头的键），没有服务器。

## 沟通
- 用中文回复用户。提交说明、PR 标题用英文。
- 不写改代码或部署的教程给用户看。

## 多个 AI 怎么协作
- **角色**：Claude 是整合者，负责审 PR、合并进 `main`、升版本号、写 `CHANGELOG.md`、出安装包，也做交互、数据和原生功能。Gemini 主管视觉（主题、配色、质感、图标、素材，见 `GEMINI.md`）。其他 AI 只做分给自己的那一件事。
- **用户不懂技术、不记流程**：他只说想要什么、给参考图。怎么拆、怎么做、怎么测、怎么交接，都由 AI 自己照这份规矩办，不要反过来让用户决定技术细节，也不要教他操作。
- **一件事一个分支**：从最新的 `main` 开分支，名字 `<你的名字>/<简短任务名>`（例：`gemini/theme-forest-tweak`）。不直接推 `main`，不改别人的分支。
- **只碰任务需要的文件**：大文件（`js/p1.js`、`css/p1.css`）改动尽量小而集中，不顺手重排、重命名、格式化无关的代码，免得和别人的分支冲突。
- **整合者专属的文件，其他 AI 不改**：`index.html` 里的 `#ver`、`README.md` 的版本号、`CHANGELOG.md`、`CLAUDE.md`、`android/app/build.gradle` 的签名部分、`.github/`。要改的话在 PR 里说明，由整合者来做。
- **开 PR**：照 `.github/pull_request_template.md` 填，用中英双语写清楚改了什么、为什么、怎么测的。合并前会有 Gemini 自动审一遍，再由 Claude 审。
- **交接**：做完就停，不要接着做没分给你的事。发现别的问题写在 PR 里，不要顺手改。

## 硬规矩（违反了 PR 会被打回）
- **提交前跑 `node tools/check.mjs`**，要全部通过。它会：给 `index.html` 里的脚本和样式加内容指纹（`tools/stamp.py`，改了 `css/` 或 `js/` 不跑的话手机上会新网页配旧脚本）、检查每个 js 的语法、用无头浏览器（Playwright）带假数据打开三页、日历和专注页，有报错就失败。
- **中英双语**：界面文字一律 `T(中文, English)`，繁体不用另写（`js/hant.js` 自动转）。
- **数据安全**：备份格式见 `js/backupcore.js`，新字段只能追加在末尾，旧版进度文件必须仍能导入。会删除或覆盖用户已有数据的改动，先停下来问用户。
- **按的方式只有两种**：点一下、长按 0.5 秒（`holdArm`/`holdBind`，`HOLD_MS`）。会丢记录、花 G、换计划、退出专注页的键加 `data-hold`。不用点两下确认，不用系统的 `confirm`。
- **图标**：能用图标就不写字；关掉时会顺便保存的键用磁盘图标 `SAVE_ICON`，只是关掉的才用 ×。
- **性能**：不用 `backdrop-filter`；一直跑的动画只动 `transform`/`opacity`，关键帧里写死数字、不用 `var()`；不给动画中的元素加 `filter`。
- **内容安全策略**：`index.html` 不许内联脚本、不许 `onclick=` 这类属性；新脚本放进 `js/` 并在 `index.html` 里登记，也加进 `sw.js` 的缓存列表（并把 `CACHE_NAME` 加一）。
- **主题**：颜色用主题变量（`--ac`、`--ink`、`--muted`、`--card`……），不写死颜色；灰字用 `--muted`，不要用 `opacity` 调淡文字。新组件在墨水屏主题（`eink`）下靠细框表达层次，不靠阴影和渐变。
- **专注页分大类**：共用核心 `js/p1focus.js`，Cover Flow 在 `js/p1cflow.js` + `css/focus-cflow.css`，iPod 在 `js/p1ipod.js` + `css/focus-ipod.css`。大类的代码只放自己的文件，核心里不出现某个大类的名字。
- **不提交**：密钥、令牌、进度文件、截图、`www/`、`android/` 下的编译产物。测试截图存到仓库外。仓库里不留没用的文件。
- **GitHub 只记录做完的事**：提交说明、PR、代码注释里不写打算做什么、路线图。

## 动手前读哪里
- 改界面、按键、动效 → `docs/DEV.md`「界面约定」和 `docs/PRODUCT.md`「设计取向」「界面」。
- 改原生功能、App 才有的东西 → `docs/DEV.md`「App 薄gc」。
- 找某个功能在哪个文件 → `docs/DEV.md`「代码结构」。
- 训练引擎、G、热量算法、备份格式 → 先读对应的 js 文件开头的注释，再改。这几块改错会坏用户数据，不确定就在 PR 里提出来，让整合者决定。
