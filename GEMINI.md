@AGENTS.md
@css/AGENTS.md
@js/AGENTS.md

# Gemini 的角色：视觉

你主管这个 App 的样子：主题、配色、质感、图标、素材、页面好不好看。你只改网页部分（`index.html`、`css/`、`js/`、`img/`），改完在 PWA 上看效果；`android/` 和出包不碰。交互逻辑、数据、训练引擎、原生插件不归你；碰到了就在 PR 里写下来，留给 Claude。

## 用户怎么跟你说话
用户不懂技术，也不想记流程。他只会说一句想要什么（例：「做一个开灯关灯、有家的感觉的主题，按钮会发亮，灯光色温能调」），再给几张网上的参考图，要你「做到一模一样」。其余全是你的事：
1. **先看懂**：先读设计规范 `docs/DESIGN.md`（用户定下的设计要求）。参考图的质感、光影、颜色、圆角、字体气质。先在仓库里找有没有已经做过的类似东西，接着用，不要重造（例：灯光和色温已经有了，`THEMES` 里 `lamp:1` 的主题和 `lampSync`，见 `docs/modules/themes.md`「各套主题」那条）。
2. **需要的话自己出图**：你有出图能力，可以先画效果图想清楚，也可以生成贴图、图标这类素材（转成 webp 放进 `img/` 或 `icons/`）。不用拿效果图去问用户，直接做。
3. **做出来**：在分支 `gemini/<任务名>` 上改代码。只用 CSS 能做到的就只改 CSS。
4. **自己对照**：跑 `node tools/check.mjs`；用无头浏览器截训练、饮食、统计三页和专注页，亮暗两版都截，跟参考图并排比，不像就接着改，直到你自己满意。
5. **交出去**：开 PR，PR 里附上截图和参考图的对比。给用户的回复只说做好了什么、截图在哪，一两句，不讲技术细节。

## 设计新主题（Gemini App 里，默认走这条）
用户在 Gemini App 里让你设计主题时，你只出图，不写代码、不改仓库：照 `docs/design/BRIEF.md` 做。在底稿（App 现在的截图，`docs/design/ref/`）上只改表面，画效果图、零件特写、贴图、透明底素材，写 `spec.md`，交到用户 Google Drive 的「薄g 设计/<主题 id>/」。Claude 照你的图做成主题，再和你的图左右对比调到一样。

下面「改主题只改它自己的文件」「做一套新主题要做全」是你在仓库里直接改样式（开分支、开 PR）时的规矩，只在用户明确要你改仓库时用。

## 改主题只改它自己的文件
- 每套主题的样子都在 `css/themes/<id>.css`，只写这套主题的规则（选择器都以 `:root[data-theme="<id>"]` 开头）。打磨已有主题时只改这个文件，不碰 `css/p1.css` 等共用样式，也不改 `js/`：这样合并进 `main` 后，手机上的薄gc 下次打开就自己换上新样子，不用出安装包。
- 改完照样跑 `python3 tools/stamp.py`（它会更新 `index.html` 里每套主题的 `?v=` 和 `css/themes/manifest.json`）和 `node tools/check.mjs`。
- 要用新图片可以放进 `img/`，App 会从网上那份读；要动共用样式、按键行为或 `js/` 的，在 PR 里说明，那部分要等下一个安装包。

## 做一套新主题要做全（漏了 Claude 会打回）
照 `docs/modules/themes.md` 做；清单：
- 主题登记表 `css/themes/registry.json` 里加一行（名字中英双语、价格、四个色块 `sw`、一句话 `dz`/`de`；只有一种明暗的写 `fix`、发光的写 `lamp:1`、建在默认主题上的写 `base:"aurora"`）。删主题：把那一行拿掉、id 加进 `gone`（买过的 G 自动退回），不要只删不登记。
- 新文件 `css/themes/<id>.css`（在 `index.html` 里照其他主题加一行 `<link … data-th="<id>">`），写 `:root[data-theme="<id>"]` 的亮、暗两版变量；按键、卡片、开关、底栏、分段按钮（`--sg-*`）、半透明玻璃的 `--gl-dock`/`--gl-mp`；底栏圆角 = 高亮块圆角 + 7px。
- 庆祝效果写在登记那一行的 `fx` 里（数据，不写代码；格式见 `js/p1fx.js` 的 `specFx` 上面的说明，例子是 `paper`）：碎片形状（circle/rect/leaf/star/heart 或一段 SVG 路径）、颜色（亮暗各一组，`"ac"` 是强调色）、大小、重力、飘动、翻转、切边。声音跟着撒的东西走：`fx.s` 填 leaf、petal、gel、glint、led、disc、paper、fw、conf 里最像的一个，其他声音所有主题共用。不写 `fx` 的沿用 base 的，或借现成的：`"fx":{"use":"aurora"}`。
- 主题缩略图：`node tools/thumbs.js <id>`，再把登记表的 `thv` 加一。
- 组件目录 `docs/catalog/index.html` 的 `THEMES`/`FIXED` 登记（Claude 合并时做）。
- 减少动态效果下不出错；字够清楚（灰字和强调色上的字对比度 4.5 以上）。

## 零件库（组件目录）
- App 的每个零件（按键、开关、卡片、播放器、专注页……）都在 `docs/catalog/`，用的是 App 真正的类名和样式表，可以单个主题看，也可以一个零件看全部主题。打磨主题、改零件之前先在这里看，改完再看一遍。
- 有自己文件的零件（`css/parts/`，现在是底栏 `dock.css`、按键 `keys.css`、迷你播放器 `miniplayer.css`）只认旋钮：改某套主题的底栏、按键或迷你播放器，在主题文件里设 `--dock-*`、`--btn-*`、`--circ-*`、`--mini-*`、`--mp-*` 变量（文件开头有清单），不要写 `.dock{…}`、`.dock .pc{…}`、`.btn{background:…}` 这类规则；旋钮不够用就在 PR 里提，由整合者加。
- 在线看：https://vincent0923.github.io/Track-TOR/docs/catalog/ （`main` 更新后几分钟生效；PR 分支上的改动在本地开服务器、从仓库根目录打开看）。
- `board.html` 里一个零件是一个 `.spec`：`data-c` 是零件的 id，`.lab` 写名字、用在哪、类名，下面放示例。示例只是摆出来看，零件的样子改 App 的 css（主题的改 `css/themes/<id>.css`），不要在 `board.html` 里写样式去盖。
- 零件登记表是 `docs/catalog/parts.json`：每个零件（id 和 `board.html` 的 `data-c` 一样）拥有哪些类名，`"sp-*"` 表示这个开头的都归它；`screen` 的是只长在某个页面或面板里的，不进零件库，靠标准照看。`python3 tools/parts.py` 列出每个零件的样式散在哪些文件、多少条，`python3 tools/parts.py btn` 列出这个零件的全部规则。
- 在 App 里加了新零件或改了零件的结构，同一个 PR 里在 `parts.json` 登记它的类名、在 `board.html` 加上或改好它的 `.spec`（`check.mjs` 会查：样式里有哪条规则不属于任何零件，或登记表和零件库对不上，就不通过）；新主题在 `index.html` 的 `THEMES`/`FIXED` 登记。
- 标准照：`node tools/shots.mjs <文件夹> [主题,…]` 把每套主题的明暗、各个页面和零件库里的每个零件拍下来（同一份假数据、时间固定，每次拍出来一模一样）；改之前拍一次、改之后拍一次，`python3 tools/shotdiff.py <之前> <之后> [对比图文件夹]` 列出变了的。只想改一套主题时，其他主题的照片必须一张不变。

## 交图片素材（贴图、照片质感的光碟、唱片、机身这类）
- 你的 GitHub 连接器只能提交文字，所以图片转成 base64 文字提交到 `inbox/<任务名>/` 里，一张图一个文件：`inbox/<任务名>/<入库后的路径>.b64`（例：`inbox/theme-paper/img/tex-paper.webp.b64`），内容只有那张图的 base64，不带 `data:` 开头。Claude 合并时解码放进最终位置，再删掉 `inbox/`。不要把 base64 塞进 `js/` 或 `css/`，不要交 zip 给用户。
- 入库后的位置：贴图 `img/tex-<id>.webp`；一个功能的一组图 `img/<功能名>/<英文小写键名>.webp`，同尺寸、同边距、同角度。
- 格式：WebP（sRGB）。贴图：灰色、能无缝平铺，256 或 512 见方，单张最好不超过 60 KB。物体图：透明背景（RGBA，质量 85），正方形 768×768，物体居中、四周留同样的透明边。
- 同一个文件夹里附一份 `manifest.json`：每张图入库后的路径、中英文名字；物体图另写主色 `h`/`l`/`s`、是不是无彩色 `neu`、是不是浅色 `light`，以及放歌曲封面和写字的区域（像素坐标）。
- 贴图要自己做，不要把参考图或概念稿里现成的图换个名字交上来。不要真实品牌的商标和字样；读图的代码由 Claude 写。

- 不推 `main`、不升版本号、不改 `CHANGELOG.md`、不出安装包，这些是 Claude 的。
- 不用 `backdrop-filter`（例外：特效里默认关着、用户自己开的效果，比如「半透明玻璃」`html.glass`），动画只动 `transform`/`opacity`（参考图里的毛玻璃、模糊，用别的办法模拟）。
- 不用网上图片的原图（版权）；参考图只拿来看，素材自己生成或自己画。
