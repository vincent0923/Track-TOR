# 改样式的规矩（所有 AI）

设计要求先看 `docs/DESIGN.md`；零件、主题、旋钮变量的细节在 `docs/modules/themes.md`，排版在 `docs/modules/ui.md`，掉帧耗电在 `docs/modules/performance.md`。改完跑 `node tools/check.mjs`；新的类名在 `docs/catalog/parts.json` 登记归哪个零件。

- **主题文件**：每套主题的样子只在 `css/themes/<id>.css`（只放选择器以 `:root[data-theme="<id>"]` 开头、只属于这一套的规则）；同一家族几套共用的放家族文件 `css/themes/fam-<家族>.css`（现在有 aurora 家族、经典 iPod、彩色 iPod；`index.html` 里排在原来那份公用样式的后面，顺序不能乱）；所有主题都用的才放共用样式。有自己文件的零件（`css/parts/`）主题只设它的旋钮变量（文件开头有清单），不写这个零件的规则。只改这些文件的改动会自己推到 App 上（`js/themeota.js`，版本号相同时生效），不用出包；改了它们照样跑 `tools/stamp.py`。
- **主题**：颜色用主题变量（`--ac`、`--ink`、`--muted`、`--card`……），不写死颜色；灰字用 `--muted`，不要用 `opacity` 调淡文字。
- **字色跟着底色走**：文字下面是什么颜色，就由那一个颜色（一个变量）算出字色：浅底用深字、深底用浅字，对比度至少 4.5:1。底色和字色在同一处一起设，不许只改其中一个（例：MD 标签的 `--md-rgb` 和 `--md-info-ink`，`js/mdflow.js` 的 `mdStickerPalette`）。字压在图片或渐变上时，字下面要有一块够实的底（渐变压到实色、或一层深色衬底），不能指望图片刚好够暗或够亮。
- **尺寸阶梯和点按范围**：字号、圆角、间距只用 `docs/modules/ui.md`「尺寸阶梯」里的几档（`check.mjs` 会查）；能点的地方至少 44×44；每屏只有一个实心强调色（最主要的那个操作）。
- **同一排的键同大小、同形状**：并排的键（例如面板底部的保存和断开）用同一种键，只靠颜色分主次（主要的强调色，次要的用主题的 ghost 样式），不要一个大一个小、一个圆一个扁。
- **性能**：不用 `backdrop-filter`，唯一的例外是用户在 设定 › 圆角与特效 里自己打开、默认关着的效果（现在是「半透明玻璃」`html.glass`），和玻璃主题自带的液态玻璃（`css/parts/liquid.css`，现在只有暖光玻璃，而且只用在底栏；别的主题、别的地方都不用）；一直跑的动画只动 `transform`/`opacity`，关键帧里写死数字、不用 `var()`；不给动画中的元素加 `filter`。
