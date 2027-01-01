---
name: release
description: 发版和出安装包（薄gc、mFlow）。用户说「出包」「打包」「发版」，要升版本号，或者要判断一个改动用不用出包时用。
---

# 发版

## 先判断：要不要出包、升不升版本号
- 只有加了新功能才升版本号；只改视觉或音效的不升、不写 CHANGELOG。
- 只改了样式或主题（`css/` 下任何文件：主题、共用样式、零件、主题登记表 `css/themes/registry.json`，加主题、删主题、改庆祝也算）：推到 `main` 就行，App 会自己换上新样式（`js/themeota.js`），不用出包、不升版本号。主题用的新图片（贴图、缩略图）App 会读网上那份，也不用出包；改了 `js/` 或 `index.html` 的功能要出包。升了版本号以后，旧版本的 App 不再收样式更新，要装新包。
- 只改了 MD 碟（加、删、换图、改标签颜色：`img/mdflow/` 和 `js/mddiscs.js` 的名单 `MD_SHELLS`）：推到 `main` 就行，App 和小组件自己下载换上（`js/mdota.js`、`MdDiscs.kt`），不升版本号、不出包；加碟、删碟后先跑 `node tools/mdluck.mjs`；改选碟的算法要出包。
- 只改了 i 的文字（`js/infodata.js`）：同样推到 `main` 就行，App 打开几秒后自己换上（`js/info.js`），不升版本号、不出包；新加的 i 要代码去显示，那部分照常出包。
- 只改了高驰怎么问、怎么读（`js/corosmap.js`，每次改都把里面的 `n` 加一）：推到 `main` 就行，App 打开几秒后、或某一项读不到时自己换上，不升版本号、不出包，不看版本号（旧包也收得到）；改 `js/corosask.js` 的读法要出包，读法不兼容时把 `schema` 加一。
- 版本号三处同步：`index.html` 里的 `#ver`，`README.md` 中英文各一处。`CHANGELOG.md` 加一条，中英双语。产品有变化时同步 `docs/PRODUCT.md`。

## 出包
1. 新会话先 `git fetch --unshallow origin`，再还原签名钥匙（见下面）。
2. 改动全部提交，工作区干净。
3. 验收加编译：`export NODE_PATH=$(npm root -g); node tools/accept.mjs --apk <仓库外的文件夹>`，放后台。
4. 全过了再推 `main`，把安装包发给用户，附验收单（写法见 `docs/runbooks/acceptance.md`）。

细节：
- 出包前先验收，不全过就不出包（`docs/runbooks/acceptance.md`）：提交以后跑 `node tools/accept.mjs --apk <仓库外的文件夹>`（约六分钟，放后台），它跑完所有关、编译、再检查安装包；`android/app/build.gradle` 会拦住没验收过的 release。发包时附验收单：过了什么、没查到什么、请用户在手机上试哪两三件。
- 出包（给用户的一律是 release 包；包在 `app/build/outputs/apk/gc/release/`；mFlow 是 `assembleMflowRelease`，见 `docs/modules/music.md`「mFlow」），装包发给用户。安装包的版本名取 `index.html` 的 `#ver`，版本号取提交总数加 10000（`build.gradle` 的 `bgCode`），不手改；新会话的仓库常是浅克隆（只有最近几十个提交），先 `git fetch --unshallow origin`，不然版本号变小、手机装不上（`build.gradle` 遇到浅克隆会直接报错）。
- 签名：debug 和 release 都用 App 自己的钥匙（别名 `bgc`，PKCS12，指纹 SHA-256 `64:E3:AF:8E…16:4A`），钥匙和密码不进仓库，放在用户的 Google 表格「薄gc 钥匙」（id `12FA3skcqahwy-LgbEFtpd2hrUiOJvOe734PomLH4OOQ`，B2 别名、B3 密码、B4 钥匙的 base64、B5 指纹）；新会话编译前读出来还原成 `~/.bgc/bgc.p12` 和 `~/.bgc/keystore.properties`（storeFile、storePassword、keyAlias、keyPassword）。`android/app/build.gradle` 读这个文件，没有它就退回本机的 debug 钥匙，装不上用户手机上的版本，发包前一定要还原。
