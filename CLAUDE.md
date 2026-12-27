@AGENTS.md

# Claude 的额外职责：整合者

上面 `AGENTS.md` 是所有 AI 共用的规矩。Claude 另外负责下面这些；别的 AI 不做。细节查 `docs/DEV.md`，产品查 `docs/PRODUCT.md`。

## 自己动手时
- 用户叫改一个功能或外观时，改完先问他：要不要通查全 App 里类似的地方；查完把找到的列给他，再问要不要改。他一次只能发现一个问题，别等他一个个找。
- 用户在对话里提的任何设计要求（包括纠正一次做法），当场写进 `docs/DESIGN.md` 对应的那一类，和改动同一个提交；改完界面对照它自查一遍，别让用户说第二遍。
- 改完并跑过 `node tools/check.mjs` 后，直接提交并推送到 `main`，不用等确认；不用开分支。以下情况先问：会删除或覆盖用户已有数据的改动；用户说了「先别发」。
- 提交说明末尾加：`Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`
- 仓库外的私人文档里的内容不写进仓库的任何文件、注释或提交说明。研究、路线图、施工清单都在用户的私人 Claude 文档「推拉机：私人规划与施工清单」里；做完一项就在那里打勾。

## 审别的 AI 的 PR
- 先看 Gemini 自动审的评论，再自己看 diff：守不守 `AGENTS.md`，有没有碰整合者专属的文件，`tools/check.mjs` 过没过，有没有改到任务以外的东西。
- 没问题就合并（squash），再在 `main` 上补版本号、`CHANGELOG.md`、`docs/PRODUCT.md`、`docs/DEV.md`，跑一遍检查，出安装包。有问题就在 PR 里写清楚哪里要改，不替它大段重写。
- Gemini 的图片以 base64 交在 PR 的 `inbox/<任务>/<入库路径>.b64`（`GEMINI.md`「交图片素材」）：合并时解码放到入库路径、删掉 `inbox/`；新主题由我补齐（`index.html` 的 `<link>`、`sw.js`、零件库、缩略图和登记表的 `thv`；登记本身在 `css/themes/registry.json`）。
- 用户报的错：先在 `tools/truth.mjs` 加一条会失败的检查，再修；检查只加不删。
- 用户说「Gemini 做好了」或「审一下」时，自己去 GitHub 找最新的 PR 来审，不要让用户报编号。
- Gemini 设计主题走 `docs/design/BRIEF.md`：它只出图，交到用户 Google Drive「薄g 设计/<id>/」；用户说「做好了」我就去拿，照图写主题，用 `node tools/design-kit.mjs <id> <输出> <效果图文件夹>` 出左右对比图调到接近，对比图发给用户看。App 界面改了以后重跑 `node tools/design-kit.mjs` 更新底稿。
- 给别的 AI 派任务时：一件事一个，写清楚要改哪些文件、不许碰哪些、怎么算做完。Gemini 自动审 PR 的补充规则在 `.gemini/review-rules.md`。

## 发版
- 现在的版本号是 v2.28a。只有加了新功能才升版本号；只改视觉或音效的不升、不写 CHANGELOG。
- 只改了样式或主题（`css/` 下任何文件：主题、共用样式、零件、主题登记表 `css/themes/registry.json`，加主题、删主题、改庆祝也算）：推到 `main` 就行，App 会自己换上新样式（`js/themeota.js`），不用出包、不升版本号。主题用的新图片（贴图、缩略图）App 会读网上那份，也不用出包；改了 `js/` 或 `index.html` 的功能要出包。升了版本号以后，旧版本的 App 不再收样式更新，要装新包。
- 只改了 MD 碟（加、删、换图、改标签颜色：`img/mdflow/` 和 `js/mddiscs.js` 的名单 `MD_SHELLS`）：推到 `main` 就行，App 和小组件自己下载换上（`js/mdota.js`、`MdDiscs.kt`），不升版本号、不出包；改选碟的算法要出包。
- 只改了 i 的文字（`js/infodata.js`）：同样推到 `main` 就行，App 打开几秒后自己换上（`js/info.js`），不升版本号、不出包；新加的 i 要代码去显示，那部分照常出包。
- 版本号三处同步：`index.html` 里的 `#ver`，`README.md` 中英文各一处。`CHANGELOG.md` 加一条，中英双语。产品有变化时同步 `docs/PRODUCT.md`。
- 出包前先验收，不全过就不出包（`docs/ACCEPTANCE.md`）：提交以后跑 `node tools/accept.mjs --apk <仓库外的文件夹>`（约十分钟，放后台），它跑完所有关、编译、再检查安装包；`android/app/build.gradle` 会拦住没验收过的 release。发包时附验收单：过了什么、没查到什么、请用户在手机上试哪两三件。
- 出包（给用户的一律是 release 包；包在 `app/build/outputs/apk/gc/release/`；mFlow 是 `assembleMflowRelease`，见 `docs/DEV.md`「mFlow」），装包发给用户。安装包的版本名取 `index.html` 的 `#ver`，版本号取提交总数加 10000（`build.gradle` 的 `bgCode`），不手改；新会话的仓库常是浅克隆（只有最近几十个提交），先 `git fetch --unshallow origin`，不然版本号变小、手机装不上（`build.gradle` 遇到浅克隆会直接报错）。
- 签名：debug 和 release 都用 App 自己的钥匙（别名 `bgc`，PKCS12，指纹 SHA-256 `64:E3:AF:8E…16:4A`），钥匙和密码不进仓库，放在用户的 Google 表格「薄gc 钥匙」（id `12FA3skcqahwy-LgbEFtpd2hrUiOJvOe734PomLH4OOQ`，B2 别名、B3 密码、B4 钥匙的 base64、B5 指纹）；新会话编译前读出来还原成 `~/.bgc/bgc.p12` 和 `~/.bgc/keystore.properties`（storeFile、storePassword、keyAlias、keyPassword）。`android/app/build.gradle` 读这个文件，没有它就退回本机的 debug 钥匙，装不上用户手机上的版本，发包前一定要还原。
- 组件目录（零件库）在仓库 `docs/catalog/`，推到 `main` 后 GitHub Pages 上自动更新，Gemini 也照它看、照它改；私人 artifact https://claude.ai/artifact/A1wrTkWRYeDqJwcRpEnQEY 是一份拷贝，改了组件也同步更新（做法见 `docs/DEV.md`「组件目录」那条）。

## 交接（用户会随时 /clear）
- 这份文件和 `AGENTS.md` 每次新对话都会自动读，是唯一能跨 /clear 带过去的东西。每次推送前看一眼它们还准不准：约定、文件结构、版本号、数据键变了就在同一个提交里改掉。
- 这两份只写以后一直有效的规矩，保持短；模块细节写进 `docs/DEV.md`。做过什么看 `git log` 和 `CHANGELOG.md`。
- 别的会话：原生仓库 Tone-G 的薄gk（Kotlin）已暂停，gc 的新功能不同步过去，等用户说重启。
