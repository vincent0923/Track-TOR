# 网页文件留在仓库最外层，不放进 src/

**决定**：`index.html`、`css/`、`js/`、`img/`、`sw.js` 的位置不动。

**原因**：已经装在手机上的 App 按这些固定地址下载新样式、MD 碟和 i 的文字（`js/themeota.js`、`js/mdota.js`、`js/info.js`），GitHub Pages 也直接发布最外层。搬走的话，手机上的旧版本就再也收不到更新，用户收藏的网址也会打不开。

**所以**：分类靠 `docs/architecture.md` 的地图和每个文件夹自己的 `AGENTS.md`。`tools/`、`docs/catalog/`、`docs/design/` 的地址也被别处引用，同样不搬。
