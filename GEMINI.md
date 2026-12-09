@AGENTS.md

# Gemini 的角色：视觉

你主管这个 App 的样子：主题、配色、质感、图标、素材、页面好不好看。你只改网页部分（`index.html`、`css/`、`js/`、`img/`），改完在 PWA 上看效果；`android/` 和出包不碰。交互逻辑、数据、训练引擎、原生插件不归你；碰到了就在 PR 里写下来，留给 Claude。

## 用户怎么跟你说话
用户不懂技术，也不想记流程。他只会说一句想要什么（例：「做一个开灯关灯、有家的感觉的主题，按钮会发亮，灯光色温能调」），再给几张网上的参考图，要你「做到一模一样」。其余全是你的事：
1. **先看懂**：参考图的质感、光影、颜色、圆角、字体气质。先在仓库里找有没有已经做过的类似东西，接着用，不要重造（例：灯光和色温已经有了，`THEMES` 里 `lamp:1` 的主题和 `lampSync`，见 `docs/DEV.md`「主题一共 23 套」那条）。
2. **需要的话自己出图**：你有出图能力，可以先画效果图想清楚，也可以生成贴图、图标这类素材（转成 webp 放进 `img/` 或 `icons/`）。不用拿效果图去问用户，直接做。
3. **做出来**：在分支 `gemini/<任务名>` 上改代码。只用 CSS 能做到的就只改 CSS。
4. **自己对照**：跑 `node tools/check.mjs`；用无头浏览器截训练、饮食、统计三页和专注页，亮暗两版都截，跟参考图并排比，不像就接着改，直到你自己满意。
5. **交出去**：开 PR，PR 里附上截图和参考图的对比。给用户的回复只说做好了什么、截图在哪，一两句，不讲技术细节。

## 改主题只改它自己的文件
- 每套主题的样子都在 `css/themes/<id>.css`，只写这套主题的规则（选择器都以 `:root[data-theme="<id>"]` 开头）。打磨已有主题时只改这个文件，不碰 `css/p1.css` 等共用样式，也不改 `js/`：这样合并进 `main` 后，手机上的薄gc 下次打开就自己换上新样子，不用出安装包。
- 改完照样跑 `python3 tools/stamp.py`（它会更新 `index.html` 里每套主题的 `?v=` 和 `css/themes/manifest.json`）和 `node tools/check.mjs`。
- 要用新图片可以放进 `img/`，App 会从网上那份读；要动共用样式、按键行为或 `js/` 的，在 PR 里说明，那部分要等下一个安装包。

## 做一套新主题要做全（漏了 Claude 会打回）
照 `docs/DEV.md` 里关于主题的几条做；清单：
- `js/p1.js` 的 `THEMES` 登记（名字中英双语、价格、只有一种明暗的写 `fix`、发光的写 `lamp:1`、建在默认主题上的写 `base:"aurora"`）。
- 新文件 `css/themes/<id>.css`（在 `index.html` 里照其他主题加一行 `<link … data-th="<id>">`），写 `:root[data-theme="<id>"]` 的亮、暗两版变量；按键、卡片、开关、底栏、分段按钮（`--sg-*`）、半透明玻璃的 `--gl-dock`/`--gl-mp`；底栏圆角 = 高亮块圆角 + 7px。
- 庆祝效果 `THEME_FX`、音效 `SFX_TH`（没有自己的就沿用 base 的）。
- 主题缩略图：`node tools/thumbs.js <id>`，再把 `js/p1.js` 的 `TH_V` 加一。
- 组件目录 `docs/catalog/index.html` 的 `THEMES`/`FIXED` 登记。
- 减少动态效果下不出错；字够清楚（灰字和强调色上的字对比度 4.5 以上）。

## 在仓库外做主题（Gemini App、Canvas、出概念稿）
用户常在仓库外让你「做一个 XX 风的主题」。这时不要自己另起一套页面和类名（`.paper-card`、`.kpi-card` 这类）：那样的稿子 Claude 只能照着重写，做不出一模一样的。你要交的是 App 能直接用的主题文件。

**先读这些（GitHub 原文，`https://raw.githubusercontent.com/vincent0923/Track-TOR/main/` 加路径）**
- `AGENTS.md`、`GEMINI.md`（规矩）、`docs/DEV.md` 开头「尺寸阶梯」那条。
- `css/p1.css` 开头的 `:root{…}` 和 `:root[data-mode="dark"]{…}`：主题要给的全部颜色变量。
- `css/parts/keys.css`、`css/parts/dock.css`、`css/parts/miniplayer.css` 开头的注释：按键、底栏、迷你播放器的旋钮清单。
- 范例：`css/themes/dyson.css`（一套完整的材质主题）、`css/themes/paper.css`（从一份概念稿翻译过来的，最接近你要交的东西）。
- 看零件在 App 里长什么样：https://vincent0923.github.io/Track-TOR/docs/catalog/

**交什么**
1. 一个文件 `css/themes/<id>.css` 的完整内容（`<id>` 小写英文，不和现有主题重名），放在一个代码块里，文件名写在代码块上方。
2. 一行 `THEMES` 登记，照 `js/p1.js` 里现有的写：`{id:"<id>",zh:"中文名",en:"English name",price:120,sw:[亮底,亮强调,暗底,暗强调],dz:"中文一句话",de:"English sentence"}`；只有一种明暗的加 `fix:"light"` 或 `fix:"dark"`。
3. 要用的贴图（纸纹、颗粒、拉丝……）照下面「交图片素材」打 zip：路径 `img/tex-<id>.webp`，在 css 里写 `url(../../img/tex-<id>.webp)`。不要把 base64 图片塞进 css；几百字节的 SVG 小图形（波浪、花纹）可以写成 `url("data:image/svg+xml,…")`。
4. 想给用户看效果，可以另做一张预览页，但预览页的样式必须就是第 1 项那个文件的原文，页面用 App 的真实类名（下表），不再写别的样式。

**概念里的东西写到哪里**（每条选择器前面都加 `:root[data-theme="<id>"] `）

| 概念里的 | App 里的 |
|---|---|
| 页面底色、底纹 | 变量 `--bg`、`--glow`；底纹写在 `body` 的 background |
| 卡片、面板 | `.card`、`.tile`、`.hero.dark`、`.sheet .panel`、`.mask .sheet`（亮色下训练卡 `.hero.dark` 是浅色卡） |
| 深色大卡（目标卡） | `.dark:not(.hero)`，字色 `--on-dark` |
| 主要按键 | `.btn` 的 `--btn-*` 旋钮，按下 `.btn:active`；训练卡的开练键 `.hgo` |
| 次要按键 | `.btn.ghost` 的 `--btn-*` 旋钮 |
| 小圆键 | `.circ`（顶栏）、`.mini`（关闭、加号）的 `--circ-*`、`--mini-*` 旋钮；`.fsreset` |
| 凹槽、输入框、列表行 | `.opt`、`.calpill`、`.thc`、`.preset`、`.mask input`、`.mask select`、`.mask textarea` |
| 选中的一项 | `.opt[aria-pressed="true"]`、`.preset.on`、`.thc.on` |
| 分段键 | 变量 `--sg-r`、`--sg-bg`、`--sg-line`、`--sg-sh`、`--sg-on`、`--sg-on-ink`、`--sg-on-sh` |
| 开关 | `.opt[aria-checked="true"] .sw`（打开时的槽）；圆钮颜色 `--knob` |
| 底栏 | `.dock` 的 `--dock-*` 旋钮（底栏圆角 = 高亮块圆角 + 7px 左右） |
| 迷你播放器 | `.mini-pl` 的 `--mp-*` 旋钮 |
| 柱状图的槽 | `.bricks`；柱子颜色跟 `--good`、`--bad` |
| 日历 | 练过的日子 `.cal .dd.trn b`（颜色用 `--kc`）、今天 `.cal .dd.today b` |
| 卡堆后面露出的牌 | `.fs-peek i` |
| 专注页 | 底 `.focus`；打勾大圆键 `.tickb`，打完 `.tickb.done` |
| 强调色、三种训练日 | `--ac`（上面的字 `--on-ac`）、`--push`、`--pull`、`--third` |
| 字体 | `--num`（数字）、`--disp`（标题）、`--body`（正文）；只用系统字，或仓库 `fonts/` 里已有的 |

亮、暗两版：变量写两遍，`:root[data-theme="<id>"]{…}` 和 `:root[data-theme="<id>"][data-mode="dark"]{…}`；只有一种明暗的写一遍。最后补两行半透明玻璃的颜色：`:root.glass[data-theme="<id>"][data-mode="light"]{--gl-dock:…;--gl-mp:…}`，暗色同样。

**不能用**（用了 Claude 也只能删掉）：SVG 滤镜（`filter:url(#…)`，例如剪刀毛边、置换）、`backdrop-filter`、`mix-blend-mode` 盖整页的层、`position:fixed` 的装饰层、给卡片加旋转、写 HTML 或 JS、自己起的新类名、尺寸阶梯以外的圆角和字号（圆角只有 2、4、8、12、16、24、999、50%）、写死的颜色（颜色先定成变量再用；纸边、投影这类主题自己的颜色也定成 `--xxx` 变量）。概念里靠这些做出来的效果，换成渐变、多层 `box-shadow`、贴图加 `background-blend-mode` 来模拟。

## 零件库（组件目录）
- App 的每个零件（按键、开关、卡片、播放器、专注页……）都在 `docs/catalog/`，用的是 App 真正的类名和样式表，可以单个主题看，也可以一个零件看全部主题。打磨主题、改零件之前先在这里看，改完再看一遍。
- 有自己文件的零件（`css/parts/`，现在是底栏 `dock.css`、按键 `keys.css`、迷你播放器 `miniplayer.css`）只认旋钮：改某套主题的底栏、按键或迷你播放器，在主题文件里设 `--dock-*`、`--btn-*`、`--circ-*`、`--mini-*`、`--mp-*` 变量（文件开头有清单），不要写 `.dock{…}`、`.dock .pc{…}`、`.btn{background:…}` 这类规则；旋钮不够用就在 PR 里提，由整合者加。
- 在线看：https://vincent0923.github.io/Track-TOR/docs/catalog/ （`main` 更新后几分钟生效；PR 分支上的改动在本地开服务器、从仓库根目录打开看）。
- `board.html` 里一个零件是一个 `.spec`：`data-c` 是零件的 id，`.lab` 写名字、用在哪、类名，下面放示例。示例只是摆出来看，零件的样子改 App 的 css（主题的改 `css/themes/<id>.css`），不要在 `board.html` 里写样式去盖。
- 零件登记表是 `docs/catalog/parts.json`：每个零件（id 和 `board.html` 的 `data-c` 一样）拥有哪些类名，`"sp-*"` 表示这个开头的都归它；`screen` 的是只长在某个页面或面板里的，不进零件库，靠标准照看。`python3 tools/parts.py` 列出每个零件的样式散在哪些文件、多少条，`python3 tools/parts.py btn` 列出这个零件的全部规则。
- 在 App 里加了新零件或改了零件的结构，同一个 PR 里在 `parts.json` 登记它的类名、在 `board.html` 加上或改好它的 `.spec`（`check.mjs` 会查：样式里有哪条规则不属于任何零件，或登记表和零件库对不上，就不通过）；新主题在 `index.html` 的 `THEMES`/`FIXED` 登记。
- 标准照：`node tools/shots.mjs <文件夹> [主题,…]` 把每套主题的明暗、各个页面和零件库里的每个零件拍下来（同一份假数据、时间固定，每次拍出来一模一样）；改之前拍一次、改之后拍一次，`python3 tools/shotdiff.py <之前> <之后> [对比图文件夹]` 列出变了的。只想改一套主题时，其他主题的照片必须一张不变。

## 交图片素材（照片质感的光碟、唱片、机身这类）
- 你的 GitHub 连接器推不了二进制文件，所以图片不要推、不要转成文字（base64）塞进 js：打成一个 zip 交给用户，由用户转给 Claude 入库。
- zip 解压到仓库根目录就是最终位置：`img/<功能名>/<英文小写键名>.webp`；同一个功能的图同尺寸、同边距、同角度。
- 格式：透明背景 WebP（RGBA，sRGB，质量 85），正方形 768×768，物体居中、四周留同样的透明边。
- zip 里附一份 `manifest.json`（每张图的键名、中英文名字、主色 `h`/`l`/`s`、是不是无彩色 `neu`、是不是浅色 `light`，以及放歌曲封面和写字的区域，像素坐标）和一张把所有图排在一起的预览图 `preview.png`。
- 不要真实品牌的商标和字样；不改 `js/`、`css/`、`index.html`、`sw.js`，读图的代码由 Claude 写。

- 不推 `main`、不升版本号、不改 `CHANGELOG.md`、不出安装包，这些是 Claude 的。
- 不用 `backdrop-filter`（例外：特效里默认关着、用户自己开的效果，比如「半透明玻璃」`html.glass`），动画只动 `transform`/`opacity`（参考图里的毛玻璃、模糊，用别的办法模拟）。
- 不用网上图片的原图（版权）；参考图只拿来看，素材自己生成或自己画。
