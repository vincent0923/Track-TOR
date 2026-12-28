# 博G · bG：所有 AI 助手共用的规矩

Claude、Gemini、Codex 等所有在这个仓库写代码的 AI 都照这份做。这里只放每次都用得上的；其余的按下面「动手前读哪里」去查。

## 这是什么
- 产品是安卓 App **薄gc**：静态网页（无构建、无框架）装进 Capacitor 壳。界面一律改网页（`index.html`、`css/`、`js/`），网页做不到的写原生插件（`android/app/src/main/java/app/bg/g/`）。同一份网页代码有两个出口：装进壳的薄gc，和 `main` 自动发布到 GitHub Pages 的 PWA。PWA 是看板：新功能、特别是视觉，先在 PWA 上快速迭代，用户用手机打开看效果，再随下一次出包进 gc。
- 数据全在手机的 `localStorage`（`tracktor-data` 和 `tracktor-` 开头的键），没有服务器。

## 沟通
- 用中文回复用户。提交说明、PR 标题用英文。
- 不写改代码或部署的教程给用户看。

## 多个 AI 怎么协作
- **角色**：Claude 是整合者，负责审 PR、合并进 `main`、升版本号、写 `CHANGELOG.md`、出安装包，也做交互、数据和原生功能。Gemini 主管视觉（主题、配色、质感、图标、素材，见 `GEMINI.md`），只改网页部分（`index.html`、`css/`、`js/`、`img/`，在 PWA 上看效果），不碰 `android/` 和出包；原生插件、gc 出包归 Claude。原生仓库 Tone-G 的薄gk 已暂停。其他 AI 只做分给自己的那一件事。
- **用户不懂技术、不记流程**：他只说想要什么、给参考图。怎么拆、怎么做、怎么测、怎么交接，都由 AI 自己照这份规矩办，不要反过来让用户决定技术细节，也不要教他操作。
- **一件事一个分支**：从最新的 `main` 开分支，名字 `<你的名字>/<简短任务名>`（例：`gemini/theme-forest-tweak`）。不直接推 `main`，不改别人的分支。
- **只碰任务需要的文件**：大文件（`js/p1.js`、`css/p1.css`）改动尽量小而集中，不顺手重排、重命名、格式化无关的代码，免得和别人的分支冲突。
- **整合者专属的文件，其他 AI 不改**：`index.html` 里的 `#ver`、`README.md` 的版本号、`CHANGELOG.md`、`CLAUDE.md`、`android/app/build.gradle` 的签名部分、`.github/`。要改的话在 PR 里说明，由整合者来做。
- **开 PR**：照 `.github/pull_request_template.md` 填，用中英双语写清楚改了什么、为什么、怎么测的。合并前会有 Gemini 自动审一遍，再由 Claude 审。
- **交接**：做完就停，不要接着做没分给你的事。发现别的问题写在 PR 里，不要顺手改。

## 动手前读哪里
| 要做什么 | 先读 |
|---|---|
| 找东西在哪个文件、哪份手册 | `docs/architecture.md` |
| 改产品、加功能 | `docs/PRODUCT.md`「设计取向」 |
| 改任何看得见的东西 | `docs/DESIGN.md`（用户定下的全部设计要求，冲突时以它为准） |
| 改 `css/`、主题、零件 | `css/AGENTS.md` |
| 改 `js/`、`index.html` | `js/AGENTS.md` |
| 改 `android/` | `android/AGENTS.md` |
| 修用户报的错、验收 | `docs/runbooks/acceptance.md` |
| 看零件在所有主题上的样子 | 零件库 `docs/catalog/`（在线版 https://vincent0923.github.io/Track-TOR/docs/catalog/ ，规矩见 `GEMINI.md`「零件库」） |
| 想知道为什么这么定 | `docs/decisions/` |

## 到哪都算数的硬规矩（违反了 PR 会被打回）
- **提交前跑 `node tools/check.mjs`**，要全部通过（它查什么见 `docs/modules/testing.md`）。跑过一次以后，没查过的 `css/`、`js/`、`index.html` 会被 git 拦住、提交不了。
- **修错先写检查**：修用户报的错，先在 `tools/truth.mjs` 加一条在旧代码上会失败的检查；改到算数、记录、专注页、备份的，提交前也跑 `node tools/truth.mjs`（半分钟）。不许为了通过去改答案。流程见 `docs/runbooks/acceptance.md`。
- **中英双语**：界面文字一律 `T(中文, English)`，繁体不用另写（`js/hant.js` 自动转）。
- **数据安全**：备份格式见 `js/backupcore.js`，新字段只能追加在末尾，旧版进度文件必须仍能导入。会删除或覆盖用户已有数据的改动，先停下来问用户。
- **不提交**：密钥、令牌、进度文件、截图、`www/`、`android/` 下的编译产物。测试截图存到仓库外。仓库里不留没用的文件。
- **GitHub 只记录做完的事**：提交说明、PR、代码注释里不写打算做什么、路线图。
