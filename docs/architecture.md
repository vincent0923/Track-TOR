# 项目结构

这里是地图：每样东西在哪、细节去哪份手册查。动到哪一块就读哪一份，不用全读。

```
CLAUDE.md  AGENTS.md  GEMINI.md   给 AI 的规矩（Claude 的职责 / 所有 AI 共用 / Gemini 的职责）
index.html  css/  js/             网页，也就是 App 本身；css/、js/、android/ 里各有自己的 AGENTS.md
img/  icons/  fonts/  snd/        素材
sw.js  manifest.json              网页版（PWA）
android/                          安卓壳和原生插件
tools/                            检查、验收、出图、盖指纹的脚本
docs/architecture.md              这份
docs/DESIGN.md                    设计规范（用户定下的设计要求）
docs/PRODUCT.md                   产品说明
docs/modules/                     每个模块的细节手册
docs/decisions/                   为什么这么定
docs/runbooks/                    照着做的流程（验收）
docs/INFO.md                      所有 i 的登记表（工具自动写）
docs/catalog/  docs/design/       零件库；给设计师的底稿和说明
.claude/skills/                   Claude 做某件事的步骤（发版、审 PR、做主题、修错）
.claude/hooks/                    提交前的关卡（git 自动跑）
```

网页没有放进 `src/`，原因见 [decisions/001](decisions/001-web-files-stay-at-root.md)。

## 模块手册

| 手册 | 里面有什么 |
|---|---|
| [界面和零件](modules/ui.md) | 版面、面板、设定、分享图、图表、i 的文字 |
| [动效、手势、声音](modules/motion.md) | 翻卡、卡堆、整理、换页、回弹、长按、庆祝、音效和震动 |
| [流畅和省电](modules/performance.md) | 掉帧、耗电、帧率 |
| [专注页](modules/focus.md) | 共用核心、Cover Flow、iPod、MD 碟 |
| [主题和零件库](modules/themes.md) | 主题登记和空中更新、家族文件、旋钮变量、液态玻璃、组件目录、缩略图 |
| [音乐](modules/music.md) | 迷你播放器、歌词、手机播放器、桌面挂件、通知、mFlow、Spotify |
| [安卓壳、网页版和天气](modules/app.md) | Capacitor、原生插件、PWA、图标、安全策略、天气 |
| [饮食和同步](modules/diet-sync.md) | AI 记账、饮食表格、高驰、Strava、一键同步 |
| [数据、G 和备份](modules/data.md) | localStorage 的键、目标、主项、G、备份、隐私备份、信箱 |
| [训练引擎和训练日](modules/training.md) | 引擎、碗、模板、合并动作、经期、HRV 减量 |
| [测试工具](modules/testing.md) | tools/ 里每个检查查什么、怎么跑 |

## 每个 js 管什么

- 静态网页，无构建，只有一个界面 `index.html`（经典界面和 29 套主题 v1.43a 删了，代码在分支 `backup-classic-v1.42a`）。样式 `css/p1.css`（专注页大类的样式在各自的 `css/focus-*.css`，排在它后面）。脚本都带 `defer`、按 `index.html` 里的顺序执行、共享全局作用域（`<head>` 里只有一个同步的 `js/early.js`：在一切之前把网页图标和 manifest 指到用户选的那套）。

- `js/hant.js`（繁体：把页面上的简体逐字换成台湾用字，`tracktor-lang` 是 `zht`）
- `js/core.js`（计划、存储、`T`；`setsTxt` 把一个动作做完的组写成一行，太多时写成「n 组 共 x」）
- `js/diet.js`（热量算法、饮食面板）
- `js/confetti.js`
- `js/sheetcore.js`（饮食表格的解析和拉取）
- `js/backupcore.js`（进度文件）
- `js/p1data.js`（图表数据、下一次训练、记录面板、G、音效）
- `js/p1fx.js`（烟花、彩带、目标 2% 庆祝）
- `js/p1stack.js`（毛玻璃 swipe stack：`fsWrap`/`fsBind`/`fsGo`）
- `js/coros.js`（高驰）；问什么、怎么读在 `js/corosmap.js`（数据，空中更新），由 `js/corosask.js` 执行：见 `docs/modules/diet-sync.md`
- `js/strava.js`：见 `docs/modules/diet-sync.md`
- `js/engine.js`（训练引擎和计划预设；`engEnOf(id)` 给只存了中文的动作找英文名，加练的两种名字用 `p1XZh`/`p1XEn`）
- `js/p1.js`（界面；页面左右划换 tab 的手势在 `show` 后面，排除会自己横划的元素，卡堆顶卡上下 24px 算页面（`fsEdge`，`js/p1stack.js`），`main`/`.wrap`/`body` 的空白也算（`bare`）；横着划起来以后才查是不是横向滚动区（`scroller`）；`viewsAhead` 在空闲时一次画好一个旁边的 tab（手指按着或松开 0.9 秒内不画，`VTOUCH`）（`VPRE`/`VDV`，`lsSave`/`renderAll` 让它们过期），`show` 遇到画好的就不再画；没显示的 `.view` 是 `content-visibility:hidden`）
- `js/p1focus.js`/`js/p1cflow.js`/`js/p1ipod.js`（专注页的核心和两个大类，见 `docs/modules/focus.md`）
- `js/p1settings.js`（设定面板、备份恢复、欢迎页、备份提醒；`planMergeCheck` 在计划的几天动作一样时写一封 `merge` 信，信里的 `data-pmerge` 合成一天）
- `js/cycle.js`：见 `docs/modules/training.md`
- `js/ready.js`：见 `docs/modules/training.md`
- `js/weekly.js`（每周小结的信，信的种类登记在 `window.INBOX_KINDS`）
- `js/tpl.js`：见 `docs/modules/training.md`
- `js/inbox.js`：见 `docs/modules/data.md`
- `js/p1day.js`（日历点某天）
- `js/p1weather.js`：见 `docs/modules/app.md`
- `js/scratch.js`（刮刮卡，照搬 Ovio 的 ScratchToReveal，MIT，许可在 `docs/OVIO-LICENSE.txt`；四个世界 minimal / retro / toy / craft，主题盲盒按主题选世界）
- `js/sysmusic.js`：见 `docs/modules/music.md`
- `js/p1music.js`：见 `docs/modules/music.md`
- `js/aicam.js`（拍照记账，问用户自己的 AI；见 `docs/modules/diet-sync.md`）
- `js/app.js`（App 里才有的：原生插件、Health Connect；见 `docs/modules/app.md`）
- `js/archive.js`（存档 CSV；见 `docs/modules/data.md`）
- `js/board.js`（看板：一段时间的成绩画成一张图）
- `js/bowls.js`（训练日页：左边动作、右边五个碗；见 `docs/modules/training.md`）
- `js/cfart.js`、`js/cfart-worker.js`（专注页画出来的唱片封面，在后台线程画；见 `docs/modules/performance.md`）
- `js/cloudbk.js`（云备份：用户自己的 Google Drive 或 Firebase；见 `docs/modules/data.md`）
- `js/discflow.js`（黑胶和 CD 封面；见 `docs/modules/focus.md`）
- `js/early.js`（最早跑的一小段：图标、manifest、mFlow 标记）
- `js/engflow.js`（引擎旁边那个 i 打开的图解）
- `js/fpsmeter.js`（帧率小胶囊；见 `docs/modules/performance.md`）
- `js/appupdate.js`（App 内升级：查新版、写信、版本号旁的「可更新」、下载安装；见 `docs/modules/app.md`）
- `js/goalnext.js`（目标做到了，请用户换新目标）
- `js/info.js`、`js/infodata.js`（所有 i 的显示和文字；见 `docs/modules/ui.md`）
- `js/ipod-art.js`（iPod 机身照片；见 `docs/modules/focus.md`）
- `js/liquid.js`（液态玻璃，只给底栏；见 `docs/modules/themes.md`）
- `js/mddiscs.js`、`js/mdflow.js`、`js/mdota.js`（MD 碟的名单和选碟、画法、空中更新；见 `docs/modules/focus.md`）
- `js/mflow.js`（mFlow 的首页；见 `docs/modules/music.md`）
- `js/motion.js`（面板、页面、卡片怎么动；见 `docs/modules/motion.md`）
- `js/moves.js`（动作库，按部位分）
- `js/mvmerge.js`（合并同一个动作；见 `docs/modules/training.md`）
- `js/pages.js`（设定的整页和返回）
- `js/plart.js`（播放器封面怎么换歌；见 `docs/modules/music.md`）
- `js/pwa-update.js`（网页版自己更新；见 `docs/modules/app.md`）
- `js/themeota.js`、`js/themereg.js`（样式空中更新；主题登记（themereg 由工具生成，不手改）；见 `docs/modules/themes.md`）
- `js/widget.js`（桌面挂件和悬浮歌词的网页这一侧；见 `docs/modules/music.md`）
