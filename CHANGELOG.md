# 更新日志 / Changelog

每个版本改了什么。格式参考 [Keep a Changelog](https://keepachangelog.com/)。

Everything that changed, version by version. Format based on [Keep a Changelog](https://keepachangelog.com/).

---

## [v2.32a] — 2027-01-02

### 新增 / Added
- **App 自己更新**：有新版本时信箱里会来一封信，写着改了什么；设定最下面的版本号旁边出现「可更新」。点版本号或信里的键就下载，核对无误后交给手机安装，记录不动。没有新版本时点版本号，会查一次并告诉你。
  **Updates inside the App**: a new version arrives as a letter saying what changed, and "Update" shows beside the version number at the foot of Settings. Tap either to download it; once checked, the phone installs it and your records stay as they are. With nothing new, tapping the version number checks and tells you.

## [v2.31a] — 2026-12-31

### 新增 / Added
- **告诉开发者**：「没有同步进来」的信里和高驰页面里多一个键，点一下打开你的邮件 App，内容已经写好，由你按发送。只写哪一项停了、最后一次是哪天、高驰返回的错误、App 版本和手机型号，不写健康数据和账号。
  **Tell the developer**: a key in the "stopped syncing" letter and on the COROS page opens your mail app with the message written, for you to send. It says what stopped, since when, COROS's error, the App version and the phone model; no health figures and no account.

## [v2.30a] — 2026-12-31

### 新增 / Added
- **高驰改了读取方式也不用重装**：App 会自己换上新的读法。
  **COROS changes no longer need a new install**: the App picks up the new way to read it by itself.
- **停了会告诉你**：某一项好几天没同步进来、别的还正常，信箱里会有一封信。
  **You're told when something stops**: if one kind of data hasn't come in for days while the rest has, a letter says so.
- Health Connect 面板列出每一项最近读到哪一天；它补的当天步数和热量会跟着更新。
  The Health Connect panel lists the last day of each kind of data; the steps and calories it fills in for today keep updating.

### 改动 / Changed
- 大图写清数字是哪天的、几日平均，涨跌写均线的开头和结尾。
  Charts say which day or how many days' average a figure is, and trends give the line's start and end.
- 大图的同步键只同步那一项；不够两个记录的时间范围自动跳过。
  A chart's sync key syncs only that chart; periods with fewer than two records are skipped.
- 所有 i 都在面板或卡片的右下角。
  Every i is at the bottom right of its panel or card.

### 修复 / Fixed
- 静息心率从 12 月中起同步不进来；当天的 HRV 有时被记成 60；骑行功率读不到。
  Resting HR had stopped syncing in mid-December; today's HRV was sometimes saved as 60; ride power couldn't be read.
- 高驰的一项读不到时，别的不再跟着停。
  One kind of COROS data failing no longer stops the others.

## [v2.29a] — 2026-12-29

### 新增 / Added
- **撤销**：删掉一组、一个动作、一天的饮食、一条体重、一个模板，或重置一次训练以后，提示条上有撤销键，点了和原来一样。
  **Undo**: after deleting a set, a move, a day of food, a weight or a template, or resetting a session, the message at the bottom has an undo key that puts everything back.
- **整理卡片**：设定 › 外观 里能直接进入，不用再长按卡片。
  **Arrange cards**: Settings › Look opens it, no long press needed.
- **大字**：跟着手机的字体大小，最大到 200%（之前 130%）。
  **Large text**: follows the phone's font size up to 200% (was 130%).

### 改动 / Changed
- 动画变短：小反应 0.2 秒，移动和展开 0.35 秒。
  Shorter animations: 0.2 s for small responses, 0.35 s for things that move or open.
- 换了天数的卡、翻开的训练卡不再自己变回去，换到别的页再回来才恢复。提示条的字越多，留得越久。
  Cards switched to another range or day stay that way until you leave the page. Longer messages stay longer.
- 键盘和读屏能打开图表。
  Charts can be opened from a keyboard or a screen reader.

### 修复 / Fixed
- 大图里的「最低」「最高」现在是真的记录，不再把 0 和目标算进去。
  Lowest and highest in the charts are real records; 0 and the goal no longer count.
- 缺口在各处写法一致；蔬菜和每日缺口不再是同一个颜色。
  The deficit is written the same way everywhere; vegetables and the daily deficit no longer share a colour.

## [v2.28a] — 2026-12-27

### 新增 / Added
- ‹ **合并动作**：设定 › 训练 › 合并动作。自己写的动作，名字和内置动作相近的（多了空格、符号，少打一个字）会列出来；拖进碗里，定一个名字，按住合并，记录归到一起，一组不少。合错了随时能拆开。
  **Merge moves**: Settings › Training › Merge moves. Moves you typed in whose names are close to a built-in one (a stray space or symbol, a slip) are listed; drag them into the bowl, settle on a name and hold to merge. Every set is kept, and a merge can be taken apart again.

## [v2.27a] — 2026-12-24

### 新增 / Added
- ‹ **挂件能拉大拉小**：一行高是 4×1，两行是 4×2，三、四行是封面铺满的大封面；CD、MD、黑胶会整张立着。歌词版单独选。
  **The widget can be resized**: one row is the 4×1, two rows the 4×2, taller fills it with the cover; CDs, MDs and records stand whole. The lyrics one is chosen by itself.
- ‹ **音效和触感各有一页设定**：总开关、三档大小，按键、翻页、打勾、庆祝等可以分开关。
  **Sound effects and haptics each get a settings page**: on or off, three levels, and a switch for each kind.
- ‹ **挂件换上封面的颜色**，添加时的预览图是真实的样子；4×1 把播放和下一首做大、放到最右边。
  **Widgets wear the cover's colours**, and the picker shows them as they really are; the 4×1 has larger play and next keys at the right.
- ‹ **训练引擎说明**：点训练卡或训练日页的 i，一句话说清它做什么；想知道它怎么想的，展开看流程图。
  **About the training engine**: the i on the training card and the training days page says what it does in one line; open it up for a flow chart of how it thinks.
- ‹ **训练日页清爽了**：键都收进标题栏、只留图标，动作排成一张张卡，两头渐隐。
  **A calmer training days page**: its keys are plain icons in the header, moves sit in cards, and long lists fade at the ends.
- ‹ **模板搬进动作库**：训练日页左边最上面就是模板，自己存的（最多五个）和自带的都在，拖进碗里就开始练；单独的模板页没有了。
  **Templates live in the library**: at the top left of the training days page, your own (up to five) and the built-in ones; drag one into a bowl and train by it. The separate templates panel is gone.
- ‹ **目标达成就请你换新的**：到 100% 当场弹出三个新目标，点一下就换；没理的话 12 小时后来信再问。
  **A goal reached asks for the next one**: three to pick from as it hits 100%; unanswered, a letter asks again 12 hours later.

### 改进 / Changed
- ‹ **训练日页**：左边多了「练过的」，最近两周做过的动作直接挑；加进碗里时看得见它飞过去；选中的碗会展开，最多露十个动作。
  **Training days**: a "Done lately" group with the moves of the last two weeks, and a move is seen flying into its bowl; the bowl picked opens up to show ten moves.
- ‹ **设定页重做**：分成五组平卡片，每项右边直接看到当前值。
  **Settings redone**: five groups of flat cards, each row showing what it's set to.
- ‹ **加动作、换动作的列表**改成和训练日页一样：练过的、自定义、按部位分组，每组一个颜色。
  **Adding or swapping a move** lists them like the training days do: done lately, custom, then by body part, each in its colour.
- ‹ **键更安静**：保存键都在右上角，只是一个图标，改过东西才亮；导出报告、复制记账格式的键也搬到那里；×、分享、垃圾桶这些小键不再垫圆底；选中的那格改成淡色。
  **Quieter keys**: save sits at the top right as a plain icon that lights once something changed, and the report's export and the format's copy key sit there too; small keys lose their discs; the chosen segment is a soft tint.
- ‹ 高驰「同步哪些」和看板上放哪些，都改成一行一个开关；Strava 写明要付费会员才能连。 / What COROS syncs and what the board shows are now a switch per row; Strava says it needs a paid subscription.
- ‹ **同步键换成两个弯箭头**：点一下同步，长按进「数据来源」。 / **The sync key is two curved arrows**: tap to sync, hold for Data sources.
- ‹ **你点了才同步**：点圆环、打开饮食页不再顺带同步；不点的话，App 开着时最多一小时一次。 / **It syncs when you say so**: tapping the ring or opening Diet no longer syncs; left alone, at most once an hour while the app is open.
- ‹ 饮食表格连上后有绿点；饮食某天的面板多了同步键，消耗和饮食表格一起更新。 / A linked food table shows a green dot; a day's food panel has a sync key for both burn and food.

### 修好 / Fixed
- ‹ 挂件最大拉到 4×4，不再拉出一大块空白。 / The widget stretches to 4×4 at most, no longer into empty space.
- ‹ 自行车主题里有些开关是粉红色，现在都跟主题的颜色。 / In the bicycle theme some switches were pink; all now take the theme's colour.
- ‹ 记饮食面板里「总热量 / 逐样」的切换被压成一条线，现在看得见了。 / The total / item switch in the food panel, squeezed to a line, shows again.
- ‹ **引擎不再把你的最好成绩排成每一组的目标**：组数越多，每组比峰值少得越多；全都做到了才往上加。
  **The engine no longer asks for your best in every set**: the more sets, the further below it each one is, going up once all are done.
- ‹ 「后面的训练调整了」这封信写清楚哪个是组数、哪个是个数，只列改动，不堆解释。 / The letter about adjusted sessions names each figure and lists only what changed.
- ‹ 换掉已经达成的目标不再扣 500 G，新目标的进步照样庆祝。 / Moving on from a goal you reached no longer costs its 500 G, and progress on the new one is celebrated.
- ‹ 全屏时切换 App，页面不再往下跳、顶上不再露出一条。 / In full screen, switching apps no longer pushes the page down.
- ‹ 每个开关都有声音了。 / Every switch now has its sound.
- ‹ 只能单击的键，按久了松手也算点一下。 / A long press on a tap-only key counts as a tap.
- ‹ 卡片圆角换成四个角，点了当前页面当场变。 / Card corners: four corners to pick from; the page itself bends as you pick.

## [v2.26a] — 2026-12-23

### 新增 / Added
- ‹ **训练日改成五个碗**：设定 › 训练日，左边是按部位分的九十多个动作和你自己的动作，往右拖进碗里，装几个碗就是几分。每个动作可以定组数、个数或时间、重量或额外负重、快慢。部位有图标和颜色，加过的动作打勾，拖着能换顺序，点一下能改名。模板还在，点一下就装好。
  **Training days are five bowls**: Settings › Training days has ninety-odd moves by body part, plus your own, on the left; drag them into the bowls, and as many as you fill is your split. Each move takes sets, reps or time, weight or extra load, and speed. Body parts have icons and colours, moves already in wear a tick, and you can drag to reorder or tap to rename. Templates are still there and fill the bowls in a tap.
- ‹ **自由练随时能练**：长按日历的「今日」键就开始，想练什么加什么；练完可以只存成模板，或变成一个轮着来的训练日。
  **Free training, any time**: hold Today on the calendar and add whatever you like. Afterwards keep it as a template, or make it a training day in the rotation.
- 专注页可以记重量。
  The focus page takes a weight.
- 一个动作总在 5 个以内、几次都不涨时，信箱里来一封短信，教你把量拆到一整天做。
  When a move stays at five reps or fewer and won't move, a short letter in the inbox suggests spreading it over the day.

### 改动 / Changed
- ‹ **引擎先问你再改**：加个数、加一组、放慢、加重还是减量，开练前列出来让你选，不选就照旧。每个训练日有自己的 AI 开关，关掉就每次跟上次一样。
  **The engine asks first**: more reps, a set more, slower, heavier or easing off; you choose before you start, and nothing changes otherwise. Each training day has its own AI switch; off, every session repeats the last.

---

## [v2.25a] — 2026-12-23

### 新增 / Added
- ‹ **动作可以改名**：专注页长按唱片点铅笔、日历里点加练的动作名，打开的「编辑动作」顶上就是名字，改了按磁盘键存好；全 App 跟着换成新名字，做过的组和记录都不动，留空就变回原名。下面照样可以换成另一个动作。
  **Rename a move**: the pencil on a record in the focus page, or a tap on an extra's name in the calendar, opens Edit the move with its name on top; the disk key saves it. The new name shows everywhere, sets and records stay as they are, and an empty name brings the first one back. Swapping it for another move is right below.

### 改动 / Changed
- ‹ **选动作的列表变短了**：最上面是最近加的三个，「练过的」和「常用」各先显示两个，点箭头展开全部。
  **A shorter move list**: the three added lately come first; Done before and Common show two each, and an arrow opens the rest.

---

## [v2.24a] — 2026-12-22

### 改动 / Changed
- ‹ **设定改成一页一页的**：设定和里面每一项都占满屏幕，从右边滑进来；左上角返回箭头、在页面上往右划（页面跟着手指走，底下露出上一页）、手机返回键，都退回上一层。只有当场选一个或填一个数的小东西才从底部弹出、往下拉收起。
  **Settings are pages now**: Settings and everything in it fills the screen and slides in from the right; the arrow at the top left, a swipe to the right (the page follows your finger, the one before shows underneath) and the phone's back all go back one level. Only small things that pick one option or set one number still come up from the bottom.

### 新增 / Added
- 设定每一行右边直接写着现在的值：模板名、身高、目标、每日缺口、连着哪几家、用哪个播放器、上次备份哪天。
  Each Settings row shows its current value: the template, height, goals, daily deficit, connected sources, the player, the last backup.
- 改了没存就返回时，会问要不要存，不会一划就丢。
  Going back with unsaved changes asks whether to save them.

---

## [v2.23a] — 2026-12-18

### 新增 / Added
- ▢ **卡片圆角自己选**：设定里的「特效」改名「外观」，最上面一条四档滑杆（4 / 8 / 16 / 24 px），下面的小卡片图示就是每档的样子，拖动或点图示都行，页面上的卡片当场跟着变；没选过就照主题原来的圆角。
  **Pick the cards' corners**: Settings' "Effects" is now "Appearance", with a four-step slider at the top (4 / 8 / 16 / 24 px); the small cards under it show each step, drag or tap, and the page's cards change at once. Never picked, each theme keeps its own.

### 改动 / Changed
- 缺口卡右上角只写一行「x kg 脂肪」，只按热量算，不再拿体重变化标「激进 / 保守估计」。
  The gap card's corner shows just "x kg fat", from the calories alone, without grading it against the scale.
- 主页卡片间距统一加大；最后一张卡下面、音乐条和底栏旁边的空白也能左右划换页。
  Even, wider gaps between the home cards; the blank space under the last card and around the music bar and dock swipes tabs too.
- 切歌最快 0.7 秒一次，歌名一律一行，换歌时播放器不再跳动、更顺。
  Songs change at most every 0.7 s and names stay on one line, so the player no longer jumps and runs smoother.

---

## [v2.22a] — 2026-12-17

### 新增 / Added
- 📄 **把一天的训练存成模板**：练完时如果这次的动作或组数和上一次同类训练日不一样，练完页右下角多一个模板键；在日历里点开任何一天，正式训练旁边也有这个键。可以起名字（不起就按日期叫，例如「20261217训练模板」），改每个动作的组数和次数，拿掉不要的动作。存好以后，那个训练日从今天起按这个模板练，引擎接着往上加。存过的模板都在 设定 › 起步模板 的「自定义」里，可以再选，每个模板旁边有改和删（删要长按）的键，多了可以往下滚。
- 📄 **Save a day's training as a template**: when a session's moves or sets differ from the last one of the same kind, the finish page shows a template key at the bottom right; any day opened from the calendar has it beside the session too. Name it (or leave it to be named by the date), change each move's sets and reps, take moves out. Once saved, that training day follows it from today and the engine builds on it. Saved templates are listed under "Your own" in Settings › Starting template, to pick again; each has an edit key and a delete key (hold), and the list scrolls when it grows long.

### 改动 / Changed
- 同一个动作，练的时候做了几组、事后又在加练里补了几组，现在算成同一个动作：补的组并进正式训练那一行（例如 9·5·5·4·4），排下一次时也按这一天一共做了几组算。
- The same move done in the session and again as extra practice that day is now one move: the extra sets join the session's row (e.g. 9·5·5·4·4), and the next session is planned from the day's total.
- 点专注页上做过的组只是看一眼那组的数，不再撤销；日历里改一天的记录时，切换做没做、删掉一组都改成长按，减到最少不再删组。
- Tapping a done set on the focus page only shows its count; it no longer undoes it. When editing a day's record, switching a set done / not done and deleting a set now take a hold, and stepping a count down no longer deletes the set.

---

## [v2.21a] — 2026-12-16

### 新增 / Added
- 💓 **HRV 偏低时开练前问一句**：昨晚的 HRV 明显低于你自己前 10 天的水平时，按住开练会先弹出一个面板，三个键：照计划练、减量练（每个动作少四成的组，每组的数不变）、改日再练。减量练的那次照样算练过，但不拿来排下一次。规则来自发表过的研究，出处在面板的「依据」里。
- 💓 **A check before training on a low-HRV morning**: when last night's HRV is well below your own previous 10 days, holding the start key first opens a panel with three keys: train as planned, train lighter (40% fewer sets of every move, same reps), or rest. A lighter session counts as trained but isn't used to plan the next one. The rule comes from published research; the sources are under the panel's reasoning.
- 📬 **每周小结**：每周第一次打开时，信箱里来一封上周的小结：练了几次几组、主项最好成绩和上周比、哪些动作破了纪录、热量缺口、蛋白质达标几天、HRV 平均。
- 📬 **Weekly summary**: the first time you open the app in a new week, the inbox gets last week in numbers: sessions and sets, your main exercise's best against the week before, new bests, calorie balance, days protein hit target, average HRV.

### 移除 / Removed
- 字幕功能（把别的 App 放的声音转成文字）：字常常出不来，要的权限多，用处也不大。
- Captions (turning what other apps play into text): they often didn't appear, needed many permissions and weren't worth it.

---

## [v2.20a] — 2026-12-08

### 新增 / Added
- 🤖 **输出分成两种：备份和报告**：备份只用 CSV（设定 › 备份进度：导出、恢复、云备份）。新的「报告与分享」里有「给 AI 的报告」和看板：报告是一份 MD，挑好类别导出，直接发给自己的 AI（ChatGPT、Claude、Gemini、豆包……）就行，开头写好了请它当教练评价记录：做得好的、要加强的、接下来两周做什么。报告不带恢复数据，所以短小，AI 读起来不浪费；导出报告不算备份。导出键上有 AI 标记，i 里说明怎么用。原来备份页里的「高级导出」去掉了；以前导出的文件（含只挑几类的 CSV、旧的 MD）照样能恢复。
- 🤖 **Two kinds of output: backup and report**: backups are CSV only (Settings › Backup: export, restore, cloud). The new Reports & sharing holds Report for your AI and the Board: the report is an MD file for the kinds you pick, to send straight to your own AI (ChatGPT, Claude, Gemini, Doubao…); it opens by asking the AI to act as your coach and review the records — what went well, what to strengthen, what to do in the next two weeks. It carries no restore data, so it's short and spends no tokens on code; exporting it isn't a backup. The export key carries an AI mark, and the i explains it. Advanced export is gone from the Backup panel; files exported before (partial CSVs and old MDs too) still restore.
- 🎨 **新主题「纸雕 · 海岸」**：层叠的哑光卡纸，暖白底纸、深海青蓝、苔藓绿和雾蓝；卡片和按键浮在纸上、按下去贴平，目标卡脚下两道剪纸海浪；亮暗两版，庆祝是飘落的剪纸碎片。
- 🎨 **New theme Paper Cut · Coast**: layered matte cardstock in warm white, deep-sea blue, moss and fog blue; cards and keys float on the board and press flat, the goals card has two cut-paper waves at its foot; light and dark, and the celebration is falling paper scraps.
- 📲 **App 里的样式也能空中更新**：以前只有主题能不装新包就更新，现在所有样式（按键、卡片、封面样式、专注页……）都一样，App 打开时自己换上新的；只有功能和脚本的改动才要装新包。
- 📲 **All of the App's looks update over the air**: before, only themes could change without a new install; now every style file does (keys, cards, cover styles, the focus page…), picked up when the App opens. Only new features and scripts still need a new install.
- 🎁 **主题不装新包就能加、能删**：新主题、删掉的主题、主题的名字价格和庆祝效果都跟着网上的主题表走，App 打开时、点开 G 商店或盲盒时自己去查，有新的当场出现在盲盒里；删掉的主题花的 G 退回。
- 🎁 **Themes come and go without a new install**: new themes, removed ones, names, prices and celebrations follow the theme list online; the App checks when it opens and when you open the G shop or the blind box, and a new theme shows up in the box at once. G spent on a removed theme comes back.
- 🎤 **歌词找错了可以手选**：长按歌词键，在歌词来源里点正在放的那首歌，挑各个服务器找到的同名歌里对的那首，以后都用它。
- 🎤 **Pick the right lyrics by hand**: hold the lyrics key, tap the song playing in Lyric sources, and choose the right one among the same-name songs the servers found; it sticks for that song.
- 📱 **桌面音乐小组件**（安卓）：在桌面放一个「正在放的歌」，看封面和歌名，切歌、暂停，控制手机上任何音乐 App，不用打开薄g；点封面打开完整播放器。
- 📱 **Home-screen music widget** (Android): a Now playing widget with the cover and title, previous / play-pause / next for whatever music app is playing, without opening bG; tap the cover for the full player.
- 🎛️ **小组件照 Apple Music 的排版**：4×2 和迷你 4×1 两种，大小固定；颜色跟随手机明暗，背景透明度四档；封面浮起来；多了歌词键；点挂件不会跳进 App，右上角的齿轮打开设置，选透明度、封面样式（普通、CD、MD、黑胶），还有浮动歌词的颜色、底色深浅、字号。
- 🎛️ **The widget is laid out like Apple Music's**: 4×2 and a 4×1 mini, fixed sizes; colours follow light or dark, background see-through in four stops; floating covers; plus a lyrics key; taps never jump into the App, and the gear in the corner opens the settings: how see-through, the cover style (plain, CD, MD, vinyl) and the floating lyrics' colour, backing and size.
- 🎤 **歌词浮在其他 App 上**（安卓）：歌词键开着时，离开薄g 歌词也浮在其他 App 上，暂停时藏起来，不挡点按；左边的小把手拖动换位置、按住关掉。
- 🎤 **Lyrics over other apps** (Android): with the lyrics key on, the lyrics stay over other apps after you leave bG, hidden while paused and never in the way of taps; the small grip on the left moves them, and holding it turns them off.
- 🖼️ **四个单 g 的 App 图标**：钛彩、熔铜、红岩、圣诞各多了一个只有金属 g 的版本，放在深灰实色底上。G 币也换成了这个金属 g。挂件设置右上角的 g 打开薄g。
- 🖼️ **Four solo-g app icons**: Titanium, Molten copper, Red rock and Christmas each come as just the metal g on a plain graphite plate. The G coin is that metal g too. The g at the top right of the widget's settings opens bG.
- 🔐 **隐私备份**：云备份面板里多了一个开关（默认关）。打开后，高驰、Strava、Spotify 的登录和 AI 拍照记账的密钥也加密存一份，和存档分开、没有密码打不开；换手机从云端恢复后不用重新连接（Health Connect 仍要在新手机上允许一次）。
- 🔐 **Private backup**: a new switch in the cloud backup panel (off by default). On, the COROS, Strava and Spotify sign-ins and the photo-logging AI key are saved too, locked and apart from the archive; restoring on a new phone brings them back, nothing to connect again (Health Connect still asks once).
- 🎤 **挂件设置里也能重新找、手选歌词**：歌词页最下面是正在放的歌，点它挑对的那首，圆键重新找；和 App 里选的互相同步。没开薄g 时悬浮歌词也会去各个歌词服务器找。
- 🎤 **Look up or pick lyrics from the widget's settings too**: the song playing sits at the bottom of the lyrics tab; tap it to choose the right one, the round key looks it up again; picks are shared with the App. With bG closed, the lyrics over other apps now ask every lyric server too.
### 改动 / Changed
- 🏋️ **训练引擎只排下一次**：每种训练只排下一次，之后的等这次练完、按真实成绩再排，不再先假设你照计划练完去排后一次；训练卡里也不再有「待解锁」的预告，✨ 为什么这样练 移到还没开练的卡上。
- 🏋️ **The engine plans only the next session**: one per kind; what follows is planned from how that one actually goes, not from assuming it goes to plan. The training deck has no locked previews any more, and ✨ Why this plan sits on a card not yet started.

### 修正 / Fixed
- 🎤 中文歌常配到同名但别的歌手的歌词：知道歌手时必须歌手对上，换了名字的同一首歌要时长差不到 1 秒才算。
- 🎤 Chinese songs often got the lyrics of another artist's song with the same name: when the artist is known it now has to match, and a song under another name counts only if its length is within a second.
- 🎯 导出的目标减脂写明是「减掉几公斤脂肪」（附现在减了多少），不再写成「目标体脂 3 %」让 AI 误以为是体脂率。
- 🎯 The fat goal in exports now reads as kilograms of fat to lose (with progress so far), not "goal body fat 3 %", which AIs took for a body-fat percentage.
- 📋 **换计划前先看清楚**：训练计划面板里点一个计划只是选中，直接关掉什么都不变。练过以后按保存，会先列出每个训练日现在练的动作和换了以后的动作（+ 新加、划掉的是会去掉的），长按打勾才换，点 × 保持现在的练法。练的过程中动作变过的，面板最上面多一张「现在的练法」（写着源自哪个计划、每天练什么），默认选中；再点原来那个计划，等于从头开始它，也会先给你看差别。
- 📋 **See what changes before switching plans**: in the Training plan panel a tap only marks a plan, and closing changes nothing. Once you've trained, saving first lists each day's moves now against after the switch (+ added, struck-through ones go); hold the tick to switch, or × to keep training as you do. When your moves have changed along the way, the panel opens on a "How you train now" card (which plan it grew from, each day's moves); picking the original plan again means starting it over, and shows the difference first too.
- 🏋️ 换计划或恢复存档后，训练引擎会从计划的起始数字重新排，以前会把动作拉回到比你实际成绩还低的数（例如引体上次 7·6·5，却排成每组 3 个），现在至少接着上次的目标排；「保持」也写出保持每组几个。
- ✉️ 「训练调整了」的信不再把没排过的固定课表当成原来的计划来比较（以前会冒出 5×12 这类你从没见过的数）；往后第二次的说明写成「如果上一次照计划练完：…」，不再写得像真练过；被拿掉的动作写出原因（最近两次都没做）。
- 🏋️ After a plan change or a restore, the engine no longer drops a move below your own record (pull-ups planned at 3 a set after 7·6·5): it carries on from the last target at least, and "kept" now says at how many.
- ✉️ The "sessions ahead adjusted" letter no longer compares against the fixed starter programme as if it had been your plan (numbers like 5×12 you never saw); the second session ahead now reads "if the session before goes to plan: …" rather than like a real record; a dropped move says why (skipped the last two times).

---

## [v2.19a] — 2026-12-08

### 新增 / Added
- 📅 **改日期用系统的日期选择**：修改记录时，日期旁是日历键，点开是手机自己的日期选择（最晚今天），选好就挪过去；原来的 ‹ › 去掉了，不会一不小心挪错。只记了加练的日子，「加练」旁边也有「修改」；修改时每个加练动作旁也有日历键，可以单独挪走一个。挪过去的加练各占一行、不和那天同一个动作并在一起，所以挪错了还能一行一行挪回来。修改时不显示分享键。
- ✉️ **训练调整了会来信**：引擎每次重新排后面还没练的训练、内容有变（换动作、组数、个数、慢速）时，信箱里来一封信，按训练日列出每个动作从多少变成多少、为什么。挪了记录的日期后，引擎会按新的顺序重新排。
- 📅 **Dates come from the phone's own date picker**: while editing, a calendar key beside the date opens the system date picker (today at the latest) and moves the record there; the ‹ › keys are gone, so nothing moves by a stray tap. A day of extras only has Edit too, and while editing each extra has its own calendar key to move just that one. Moved extras keep their own rows rather than folding into the same move on that day, so a wrong move can be undone row by row. No share key while editing.
- ✉️ **A letter when the plan changes**: whenever the engine re-plans the sessions ahead and something changes (a move, sets, reps, tempo), the inbox gets a letter listing each change by day with the reason. Moving a record's date makes the engine re-plan from the new order.

### 改动 / Changed
- 📄 **MD 导出改成给 AI 读的报告**：不再在末尾附一份完整的恢复数据（文件小一半多，AI 不会读到一半被截断），备份请用 CSV，导出 MD 也不再算备份过。所有表按日期从早到晚；训练一个动作一行，各组连起来写，带体感和没做完的组数；加练写出各组数值；身体、睡眠、活动和饮食合计并成「每天」一张表，一天一行，补上碳水、脂肪、蔬菜；饮食去掉没有热量的标题行，当天备注有字才列；开头写出基础代谢，主项目标写明是单组；没练完的训练不列。以前导出的 MD 仍能恢复。
- 📄 **The MD export is now a report for AI to read**: no full restore copy at the end any more (well under half the size, so an AI won't cut off halfway); back up with the CSV, and exporting MD no longer counts as a backup. Every table runs oldest first; training is one row per move with its sets joined and how it felt; extras show their sets; body, sleep, activity and food sums are one Daily table, one row a day, now with carbs, fat and veg; food leaves out header rows without calories, and day notes only when there are words; the top states the resting metabolism and that the main-lift goal is one set; unfinished sessions are left out. MD files exported before still restore.
- 🧠 **没练完的不算数**：开练了却跨日没练完、被收成那天加练的那几组，不再算进训练引擎的参考（记录照样留着、照样显示）。以前收起来的，第一次打开新版时也会补上标记。
- 🧠 **Unfinished sessions don't count**: sets from a session left unfinished overnight and kept as that day's extras no longer feed the engine (they stay in the records). Ones put away before this are marked the first time the new version opens.
- 🧠 **引擎看前 2 次**：每种训练日按前 2 次（原来 3 次）的表现排下一次，连着 2 次到顶就加、连着 2 次没达标就减，调整更快。
- 🧠 **The engine looks at the last 2 sessions** of each kind (was 3): two in a row at the top steps up, two in a row short eases off, so it adapts sooner.

## [v2.18a] — 2026-12-08

### 新增 / Added
- 📅 **把练过的记录挪到别的日子**：日历上点某天，训练旁点「修改」，日期旁边多出 ‹ › 两个键，点一下就把这次训练挪到前一天或后一天（不能挪到明天以后），面板跟着去那一天。练完过了几天才记的，可以放回真正练的那天；里面记的加练跟着走，那天原来单独记的加练并进来。
- 📅 **Move a finished session to another day**: tap a day on the calendar, then Edit beside the session; ‹ › appear beside the date and move the session a day earlier or later (never past today), and the sheet follows it. A session logged days late can go back to the day it was done; extras logged with it go along, and extras already on that day join it.

## [v2.17a] — 2026-12-08

### 新增 / Added
- 📤 **只输出你挑的记录**：备份进度里多了一排类别（训练、体重腰围、睡眠恢复、活动、饮食），可以只挑几类；格式可选 CSV 或 MD（MD 是一页能直接丢给 AI 看的表格，最后附上恢复用的数据）。只含部分类别的文件也能导回来：只补上、覆盖文件里有的日子，别的记录不动；完整存档照旧整份恢复。
  **Export only what you pick**: Backup now has a row of kinds (training, weight & waist, sleep & recovery, activity, food); pick any of them, as CSV or MD (MD is a page of tables you can hand straight to an AI, with the restore data at the end). A file with only some kinds imports too: it adds and overwrites just the days it holds and leaves everything else alone; a full archive still restores the whole thing.
- 🖼️ **看板能挑画哪几块**：底部一排图标开关（训练、体重腰围、睡眠恢复、饮食）决定图里画哪几块；中间是能上下滑的正方形预览窗，看清楚再存图或出 PDF。
  **Pick what the board shows**: a row of icon toggles at the bottom (training, weight & waist, sleep & recovery, food) picks the picture's sections, and the square window in the middle scrolls through the picture before you save it or make a PDF.

## [v2.16a] — 2026-12-08

### 新增 / Added
- 🎤 **歌词来源能排顺序，多了咪咕音乐**：设定 › 音乐 › 歌词来源，按住每行左边的把手上下拖，开着的服务器就照这个顺序找歌词。新加咪咕音乐（中文歌，App 里能查），默认关着，打开就会一起找。
  **Order your lyric sources, and Migu Music joins them**: in Settings › Music › Lyric sources, drag a row by the handle on its left; the servers that are on are asked in that order. Migu Music is new (songs in Chinese, in the app); it starts off, turn it on to have it asked too.

### 改动 / Changed
- 🔁 **重新找歌词换成圆键**：歌词来源面板下面原来的长条字键换成一个圆的重新找键，找的时候转、没找到晃一下。
  **Look a song up again with a round key**: the long text key under Lyric sources is now a round key that spins while looking and shakes when there's still nothing.
- ✕ **面板的关闭键统一**：所有面板右上角的 × 现在都是同一种键，跟着主题变（米白烤漆里是凹下去的圆键）。
  **One close key everywhere**: every panel's × is now the same key and follows the theme.
- 🟢 **米白烤漆的光改成偏顶光**：按键、开关、打勾键的高光移到更靠上，明暗过渡更柔，按键下沿的白边轻一些。
  **Cream Enamel lit more from above**: keys, switches and the tick key have their light higher up, softer shading and a lighter white lip.

## [v2.15a] — 2026-12-08

### 改动 / Changed
- 📷 **记一笔换成一排键**：某天的饮食明细下面，原来的「记一笔」长条键换成一排同样大小的四个键：AI 看图设置（设好后亮起）、拍照让 AI 记、从相册选照片让 AI 记、手写。照片在后台读，读出来的食物记进那一天。
  **One row of keys instead of "Log food"**: under a day's food, the long "Log food" key is now a row of four keys of the same size: the AI photo settings (lit once it is set up), a photo for the AI, a picture from the album for the AI, and writing it in. The photo is read in the background and the foods land in that day.
- 🎨 **米白烤漆**：底色深一点、看得见颗粒；训练卡、卡路里积木的槽和专注页换成 Dock 那样带颗粒的黑色凹面。
  **Cream Enamel**: a slightly deeper background where the grain shows; the training card, the calorie bricks' well and the focus page are now the dock's grained, sunken black.

---

## [v2.14a] — 2026-12-08

### 新增 / Added
- 🎨 **主题自己更新**：主题的样子不用等新安装包了。App 打开后会去网上看一眼，哪套主题打磨过，就只下载那一套，下次打开直接是新样子；没网或者下载出错，就用 App 自带的那份。版本号不同的 App 不收（主题按版本配套）。
  Themes update themselves: when a theme's looks are polished, the App fetches just that theme the next time it opens, with no new install needed. Offline or on a bad download it keeps the built-in look, and it only takes themes made for its own version.

### 改动 / Changed
- 米白烤漆的所有面板都有了和底栏一样的细颗粒。
  Every Cream Enamel panel now has the same fine grain as its dock.

## [v2.13a] — 2026-12-08

### 改动 / Changed
- 📅 **日历「今日」键像点了今天一样**：回到当月并选中今天，下面马上露出今天的训练记录，今天那一格放大、缩小、再回原样。
  The calendar's Today key now acts like a tap on today: it goes back to this month, selects today so today's training shows underneath, and the day pulses bigger, smaller, then settles.
- ✉️ **信箱不再占顶栏一个键**：有未读信时，只在右上角人像键的右上角出现数字角标；点进设定，最上面就是信箱。
  The inbox no longer takes a key in the header: unread letters show as a number badge on the person key, and the inbox sits at the top of Settings.

## [v2.12a] — 2026-12-08

### 新增 / Added
- ✅ **看板**：设定 › 分享 › 看板。选 30 天、90 天、一年或全部，把这段时间的记录画成一张图：练了几次几天、完成多少组、每周几天，训练日历，主项进步，体重和腰围的变化，饮食缺口和约等于减了多少脂肪，睡眠、HRV、静息心率的平均。颜色跟着你的主题。可以存进相册、直接分享，或存成 PDF 发给朋友。
- ✅ **Board**: Settings › Share › Board. Pick 30 days, 90 days, a year or everything and the records become one picture: sessions, training days, sets and days a week, the training calendar, the main exercise, weight and waist, the food deficit and the fat it's worth, and average sleep, HRV and resting heart rate, in your theme's colours. Save it to photos, share it, or send it as a PDF.

### 改动 / Changed
- iPod 机身换成高清照片；U2 特别版有了亮色版（白色塑料机身、浅灰转盘）；经典改名「银与黑」，亮是银色、暗是黑色阳极铝。
  Sharper iPod bodies; U2 gets a light mode (white plastic, pale grey wheel); Classic is now Silver & Black, in silver and black anodised aluminium.

## [v2.11a] — 2026-12-07

### 新增 / Added
- ✅ **云备份**：备份进度里多了 Google Drive 和 Firebase。照着几步点链接、复制、粘贴就连上，之后记录一有变化就自动存一份存档到你自己的云盘或数据库，一天一份，留最近 30 天。新手机连上同一个地方，直接给出恢复。网址和密钥只存在这台手机上。
- ✅ **Cloud backup**: Backup now offers Google Drive and Firebase. A few steps of tapping links, copying and pasting link it; from then on, whenever your records change, the archive goes to your own Drive or database, one a day, the latest 30 kept. A new phone linked to the same place offers to restore right away. The address and keys stay on this phone.

### 改动 / Changed
- 从存档恢复时，「导入」要长按（会覆盖当前进度）。
  Importing a backup now takes a long press (it replaces current progress).

## [v2.10a] — 2026-12-07

### 改动 / Changed
- ✅ **存档换成表格**：「备份进度」导出的不再是看不懂的 txt，而是一份 CSV 表格，Excel、Numbers、Google 表格都能打开：每次训练的每一组、每一样食物和它的热量、每天的体重腰围等身体数据，一行一样，带日期、单位和备注。它同时就是备份：换手机或出问题时选它恢复，在表格里改过的数（一组的个数、体重、食物热量）也照改过的恢复。旧的 txt 进度文件照样能恢复。
- ✅ **Archive is now a spreadsheet**: Backup exports a CSV instead of an opaque txt. It opens in Excel, Numbers or Google Sheets, one row per set, food (with calories) and body number, with date, unit and note. It is also the backup: pick it to restore, and numbers you edited in the spreadsheet (a set, a weight, a food's calories) come back as edited. Older txt progress files still restore.

## [v2.09a] — 2026-12-07

### 新增 / Added
- ✅ **信箱**：App 自己替你做了决定时（例如练了一半的训练过了凌晨 4 点被收起来），会写一封信放进信箱。顶栏出现一个带数字的信封，点开看：练过的组记在哪一天的加练里（点一下直接打开那天）、这次训练为什么不算、会不会影响以后的排法。读完信封就消失，设定最上面能再翻出来。不弹窗、不打扰。
- ✅ **Inbox**: when the app decides something on your behalf (say, a half-done session put away at 4 am), it leaves a letter. An envelope with a count appears in the header; open it to see where the sets went (tap to open that day), why the session doesn't count, and whether later sessions change. Once read, the envelope goes; Settings keeps the letters at the top. No pop-ups.

### 改动 / Changed
- 练了一半的训练改成过了凌晨 4 点就收尾（原来是第一组打勾后 24 小时）。
  A half-done session is now put away at the next 4 am (was 24 hours after the first tick).

## [v2.08a] — 2026-12-07

### 新增 / Added
- ✅ **经期**：个人资料里性别选女时多一个开关（默认关）。打开后，日历那天的面板头部有一滴水的键，点一下记经期；日历在经期的日子下面画一个小点，预计的下一次画空心圈。经期前一周，体重、HRV、静息心率的大图上有一条淡淡的色带，热量缺口的积木变浅。全程不写字。
- ✅ **Period**: with sex set to female, Profile gains a switch (off by default). Once on, a drop key in the day sheet's header marks a period day; the calendar puts a small dot under period days and a ring under the expected next ones. The week before a period gets a faint band on the weight, HRV and resting-heart-rate charts and lighter bricks in the calorie gap. No words anywhere.

## [v2.07a] — 2026-12-07

### 新增 / Added
- ✅ **Vinyl Flow 黑胶唱片、CD Flow 光盘盒**：Cover Flow 的动作卡片和播放器换成黑胶封套（颜色跟着歌曲封面）或 CD 盒；iPod 主题也能用（只换播放器）。
  **Vinyl Flow records and CD Flow jewel cases**: Cover Flow exercise cards and the player become vinyl sleeves (tinted by the song cover) or CD cases; also on iPod themes (player only).
- ✅ **礼物盒**：G 分商店只剩一个礼物盒图标，角标提示还能刮几次；MDFlow、Vinyl Flow、CD Flow 只能从刮刮卡刮到。
  **Gift box**: the G shop has one gift-box icon with a badge for draws left; MDFlow, Vinyl Flow and CD Flow are won only from the scratch card.
- ✅ **长按动作卡片**：弹出菜单，可以重新开始、换一个动作或删掉这个动作。
  **Hold an exercise card**: a menu to start it over, swap the move, or drop it.

### 改进 / Changed
- ✅ **专注页快多了、滑起来满帧**：打开专注页从一秒多变成一眨眼；唱片的倒影改成画一次就好，Cover Flow 和 MDFlow 滑动从约 30 帧到 60 帧，样子不变。
  **Focus page much faster and smooth**: it opens in a blink instead of over a second; record reflections are drawn once, so Cover Flow and MDFlow swipe at 60 fps instead of about 30, looking the same.

### 修复 / Fixed
- ✅ 连上 Spotify 后，手机播放器不再去控制 Spotify App（就算它是常用播放器）。 / With Spotify connected, the phone player no longer drives the Spotify app, even as a favourite.

---

## [v2.06a] — 2026-12-07

### 新增 / Added
- ✅ **App 里能直接听 Spotify，手机不用装 Spotify**：设定 › 音乐 多了「Spotify」，粘贴 Client ID、连接一次（需要 Premium），歌就在薄gc 里放出来；歌单、暂停、切歌、歌词、律动都和以前一样。登录借用网页版的地址跳回 App，Spotify 那边不用另外填。
  **Spotify plays right in the app, no Spotify app on the phone needed**: Settings › Music has "Spotify" again; paste the Client ID and connect once (Premium), and songs play inside bGc, with playlists, pause, skip, lyrics and the beat as before. Sign-in returns to the app through the web version's address, so nothing new to register at Spotify.
- ✅ **MDFlow 迷你光碟**（360 G，设定 › 特效）：Cover Flow 主题的动作唱片和播放器换成 20 款仿真 MiniDisc，碟身和标签颜色跟着歌曲封面配；可以开随机混搭滑盖。
  **MDFlow MiniDiscs** (360 G, Settings › Effects): Cover Flow themes' exercise records and the player become 20 lifelike MiniDiscs, shell and label coloured to match the song's cover; an optional random shutter mix.

### 改进 / Changed
- ✅ **iPod 主题重做**：七款机身换成高清图（透明电路板、冰晶、磨砂柠檬、磨砂鼠尾草、深蓝、烟灰），冰晶和透明两款回来了，各有自己的庆祝音效。
  **iPod themes redone**: seven bodies in HD art (see-through circuit board, ice crystal, frosted lemon, frosted sage, deep blue, smoke); the ice and clear ones are back, each with its own celebration sounds.
- ✅ **更流畅**：雨雪改用缓存的小图画、只重画变了的地方，滑 Cover Flow 时雨不停；打开面板时背后的虚化更轻；屏幕外的长列表不画；专注时后面的页面不画。
  **Smoother**: rain and snow drawn from cached sprites, only where something changed, and keep falling while Cover Flow moves; a lighter blur behind open panels; long lists off screen aren't drawn; the page behind the focus screen isn't drawn.

### 修复 / Fixed
- ✅ 打勾的庆祝音效有时没声音。 / The tick celebration's sound was sometimes silent.
- ✅ 刮刮卡刮不动。 / The scratch card wouldn't scratch.

---

## [v2.05a] — 2026-12-02

### 新增 / Added
- ✅ **AI 拍照记账**：记饮食的面板标题旁多了相机和相册两个键，拍一张饭菜（或从相册选），你自己的 AI 认出每样食物、估出分量、蛋白质、脂肪、碳水、蔬菜和热量，填进那天的明细，看一眼、改一改再存。在 设定 › 进阶 › AI 拍照记账 里选用哪家（通义千问、智谱 GLM、豆包、Kimi、OpenAI、Claude、Gemini，或其他兼容 OpenAI 的），点「去拿密钥」打开那家的密钥页面，粘贴就好：App 自己检查密钥、试出这个账号能用的看图模型，只列出能用的让你选（推荐的加粗，已经选好），不用打字。密钥只存在这台手机上，不进进度文件。
  **AI photo logging**: the food log has a camera key and a photo key by its title; photograph a meal (or pick a photo) and your own AI names each food, estimates the portion, protein, fat, carbs, vegetables and calories, and fills the day's rows for you to check and save. In Settings › Advanced › AI photo logging pick the service (Qwen, Zhipu GLM, Doubao, Kimi, OpenAI, Claude, Gemini, or another OpenAI-compatible one), "Get a key" opens its key page, then just paste: the app checks the key and tries which picture-reading models it can use, listing only those to pick from (the recommended one in bold, already picked); nothing to type. The key stays on this phone, never in a progress file.

### 改进 / Changed
- ✅ **AI 拍照在后台记**：拍完就能关掉面板去做别的，右上角一个闪动的 AI 标志表示正在看；看完直接记进那天，顶上落下一张卡写加了什么（点开那天看），失败的写原因、能重试；App 中途被关掉，下次打开接着看完。模型太忙时自动重试、换模型。
  **AI photos are logged in the background**: close the log right after the photo; a pulsing AI mark shows it's being read; the foods go straight into the day and a card drops from the top saying what was added (tap to see the day), or why not, with retry; if the app was closed mid-way it finishes the next time it opens. A busy model is retried, then another is used.
- ✅ **三种记饮食的方式不再互相冲掉**：拉饮食表格只更新表格自己的行，App 里手填和拍照记的留着；同一样东西不会算两遍；在 App 里改过或删掉的表格行，下次拉表格也不会被改回来。记饮食面板里每行前面的小图标标出它来自表格还是拍照。
  **The three ways of logging food no longer overwrite each other**: pulling the food table updates only the table's own rows; what was typed or photographed in the app stays; the same food isn't counted twice; a table row changed or deleted in the app stays that way on the next pull. A small icon on each row in the food log shows whether it came from the table or a photo.

---

## [v2.04a] — 2026-12-02

### 新增 / Added
- ✅ **歌词来源**：长按任何一个歌词键（或 设定 › 进阶 › 歌词来源）选去哪些歌词服务器找：LRCLIB、网易云音乐、QQ 音乐、酷狗、lyrics.ovh。默认只开一个英文歌的（LRCLIB）和一个中文歌的（网易云），开得越多越慢；中文歌先问中文的服务器。面板下面写着上一首在哪找到、或者试过哪些都没有，还能「重新找这首的歌词」。
  **Lyric sources**: hold either lyrics key (or Settings › Advanced › Lyric sources) to pick which lyric servers to ask: LRCLIB, NetEase Cloud Music, QQ Music, Kugou, lyrics.ovh. By default one for English songs (LRCLIB) and one for Chinese songs (NetEase), since each extra one adds waiting; Chinese songs ask the Chinese servers first. Below: where the last song was found, or which servers came up empty, and "Look this song up again".

### 改进 / Changed
- ✅ 找歌词时去掉歌名里的「(Live)」「(feat. …)」「- Remastered」这类后缀，几位歌手只用第一位。
  Lyric lookups drop "(Live)", "(feat. …)", "- Remastered" and the like from the title, and use the first of several artists.
- ✅ 歌词写明来源：完整播放器的歌词最上面一行「来自网易云音乐」；字幕在歌词开始前、和刚找到歌词的头 3 秒显示来源，之后换成歌词。
  Lyrics say where they came from: the first line of the full player's lyrics reads "From NetEase Cloud Music"; the subtitles show it before the words begin and for 3 s after the lyrics arrive, then the words take over.
- ✅ 艺人在各平台名字不同也能配上（白浩贤BlueC / 白浩贤 / 布鲁昔）：艺人名拆开比对，带着艺人搜不到时只按歌名搜、靠歌曲时长认；网易云多一个搜索地址；没找到的歌 3 分钟后自动再找；歌词来源面板分清「没有这首」和「连不上」。
  Artists who go by different names on different services still match: names are compared in parts, a title-only search with the song's length to vouch for it follows when the artist search finds nothing; NetEase gets a second search address; a song not found is looked up again after 3 minutes; the Lyric sources panel tells "doesn't have it" from "couldn't reach".
- ✅ 找歌词更执着：开着的服务器都没有时，再问没开的，全部找过才算没有；歌名歌手的繁体、简体都会试，比对时也不分繁简。
  Lyric lookups try harder: when the servers that are on don't have a song, the others are asked too, and only then is it not found; titles and artists are tried in both Traditional and Simplified, and compared without regard to script.

---

## [v2.03a] — 2026-12-02

### 新增 / Added
- ✅ **歌词字幕**：迷你播放器上多了歌词键，打开后正在唱的那句（下面淡淡一行是下一句）以半透明字幕浮在屏幕下方，跟着歌走，哪一页都看得到，专注页也是；拖字幕上面的小横条可以上下挪位置，记住。
  **Lyrics subtitles**: a lyrics key on the mini player puts the line being sung (and the next, faint) over the bottom of the screen as see-through subtitles, in time with the song, on every page including the focus page; drag the little bar on top to move them up or down, remembered.

### 改进 / Changed
- ✅ 完整播放器的歌词键挪到歌名右边；去掉「在某某上播放」那行字。
  The full player's lyrics key sits right of the song's name; the "Playing on …" line is gone.

---

## [v2.02a] — 2026-12-02

### 改进 / Changed
- ✅ **选动作改成列表**：加练和专注页的「+」都打开同一个列表：上面一个搜索框，下面先是练过的（带上次的数），再是常用动作（App 认识的所有动作，仰卧起坐、举腿、分腿蹲……都在）。打字就筛出最接近的（英文界面按英文名找）；列表里没有的，直接按个数或按秒加上。
  **Picking a move is a list now**: extra practice and the focus page's + open the same list: a search box, then moves you've done (with your last number), then common ones (every move the app knows). Typing narrows to the closest names (English names on the English screen); anything not listed can be added as it is, in reps or seconds.
- ✅ **歌词更全**：中文歌先查网易云音乐，再查 LRCLIB；播放器自己带歌词的直接用；作词、作曲这类署名行不显示。
  **More lyrics**: Chinese songs are looked up on NetEase Cloud Music first, then LRCLIB; lyrics the player itself publishes are used as they are; credit lines (lyricist, composer…) are left out.

---

## [v2.01a] — 2026-12-01

### 新增 / Added
- ✅ **专注页加动作**：专注页右下角的 +（iPod 在退出键旁边）给这次训练加一个动作：先列练过的（最近的在前），再是常见动作，最后可以自己起名（按个数或按秒）。加进去的动作就留在这次训练里，自由练和自定义计划会从它长出来，所以可以先练、再形成计划。
  **Add a move in the focus page**: the + at the bottom right (on the iPod, next to the door) adds a move to this session: moves you've done first (most recent first), then common ones, then one of your own (reps or seconds). It stays in the session, and free training and your own plan grow from it, so you can train first and let the plan form.
- ✅ **歌词**：完整播放器顶上的歌词键把封面换成歌词（LRCLIB，免费）；带时间的歌词跟着歌走，正在唱的那句在中间、最亮。
  **Lyrics**: the lyrics key at the top of the full player swaps the cover for the song's words (from LRCLIB, free); timed lyrics follow the song, the line being sung bright in the middle.

### 改进 / Changed
- ✅ **没练完的训练按 24 小时算**：第一组打勾后 24 小时还没练完（不再以午夜为界，半夜练的人也不会被切断），练过的组记进那天的加练，这次训练回到没开始的样子，重新排。
  **Unfinished sessions go by 24 hours**: 24 hours after the first tick (not midnight, so late-night training isn't cut), the sets done move to that day's extra practice and the session goes back to not started, planned afresh.
- ✅ **加练的组胶囊**：点一下不再直接删掉；长按弹出菜单，点垃圾桶才删。
  **Extra practice set chips**: a tap no longer deletes; hold one for a menu and tap the bin.
- ✅ **加练选动作**：先列历史上练过的，再列常见的，最后是「其他」。
  **Picking an extra move**: moves you've done come first, then common ones, then "Other".
- ✅ **练完的 G**：赚到的 G 从下往上升起、慢慢消失，不再挤在结算页上。
  **G earned**: rises from the bottom and fades away instead of crowding the finish screen.
- ✅ **更像原生 App**：按键和翻页有触感（App 里走系统震动）；返回键先关面板、再退出专注页、再回训练页；换页有淡入淡出；列表不再回弹、不显示滚动条，按下的东西会微微缩小。
  **More native feel**: haptics on keys and page changes (system vibration in the app); the back key closes a panel, then leaves the focus page, then goes back to Train; pages cross-fade; lists don't bounce or show scrollbars; pressed things shrink a little.

### 修复 / Fixed
- ✅ 专注页唱片用歌曲封面时，手机播放器的封面没用上，有的封面读不出来时唱片是空白的。
  Focus records with song covers ignored the phone player's covers, and a cover that couldn't be read left the record blank.

---

## [v2.00a] — 2026-12-01

### 新增 / Added
- ✅ **灯光**：灯光类主题（暖光玻璃、钴蓝磨砂，各自记自己的色温）的光晕都用灯光颜色画，像钴蓝磨砂那样发亮：数字、线条图标、积木和曲线都带一圈光。设定 › 特效 › 灯光里选五种色温之一（琥珀到天蓝），或者打开「跟随音乐封面」，灯光变成正在放的歌的封面颜色，换歌时 1 秒内渐变过去；没在放歌时回到选的色温。不是灯光主题时这一项是灰的；主题列表里灯光主题带一个灯泡。
  **Light**: lamp themes (Warm Glass and Frosted Cobalt, each keeping its own temperature) glow in the lamp colour, like Frosted Cobalt: numbers, line icons, bricks and curves carry a halo. Settings › Effects › Light offers five colour temperatures (amber to sky), or "Follow the music cover" takes the playing song's cover colour, fading over 1 s when the song changes; with nothing playing it's the chosen temperature again. Greyed out on other themes; lamp themes carry a bulb in the theme list.

---

## [v1.99a] — 2026-12-01

### 新增 / Added
- ✅ **新主题「暖光玻璃」**：磨砂玻璃的卡片和按键，主按键底下透出一团暖光；亮色是麦色墙面，暗色是关了灯的麦色桌面。120 G。
  **New theme "Warm Glass"**: frosted glass cards and keys, warm light glowing through under the main keys; light is a wheat wall, dark a wheat desk with the lights off. 120 G.
- ✅ **旅行模式**：在饮食页长按标题图标打开，图标右下角出现小飞机。旅行期间哪天没记饮食，22:30 自动记一笔热量（默认按个人资料算的一天消耗，可以改）；之前漏掉的天打开 App 时补上。
  **Travel mode**: hold the diet title to turn it on; a small plane sits at its corner. While travelling, a day with no food logged gets one entry at 22:30 (by default a day's upkeep from your profile, editable); missed days are filled when the app opens.
- ✅ **按法统一**：只剩点一下和长按 0.5 秒；会丢记录、花 G、换计划的键都改成长按（按键描满、出声、震动），连点两下会提示「长按」；没有点两下和系统确认框了。
  **One way to press**: a tap or a 0.5 s hold; keys that lose records, spend G or change the plan are held (the key fills, sounds and buzzes), two taps in a row show "Hold"; no more double taps or system confirm boxes.
- ✅ **日历「今日」键**：右上角一直在，点了回到当月、今天那格放大一下；展开收起换成卡片底部的小箭头；上下月的日子当场能点。
  **Calendar Today key**: always in the corner, back to this month with today swelling; fold arrow at the foot of the card; days of the next or last month can be tapped where they are.

---

## [v1.98a] — 2026-12-01

### 新增 / Added
- ✅ **按住打勾**：专注页的打勾键要按住 0.5 秒，键里的勾描满、发光，满了就打勾并震一下，震动和完成同时；iPod 的中间键也是 0.5 秒。
  Hold to tick: the focus page's tick is held 0.5 s while the check inside fills and glows; full is done, the buzz and the tick together. The iPod's centre button is 0.5 s too.
- ↺ **恢复建议**：动作改过时唱片下方出现复位键，按住半秒恢复建议的组数和个数。
  Back to the suggestion: a changed move shows a reset key under its cover; held half a second it restores the suggested sets and reps.
- 📋 **组胶囊菜单**：长按一组弹出半透明的小菜单：↺ 重设、🗑 删掉，不再直接删掉。
  Set menu: holding a set chip opens a see-through menu of two icons, ↺ reset and 🗑 drop, instead of dropping it at once.

### 改动 / Changed
- 每个动作最多 15 组；组胶囊放不下时，没练的组叠到当前那组身后（最多三层），「+」不会被挤出屏幕；组、数字和打勾键整块上移，更靠近拇指。
  Up to 15 sets a move; when the row won't fit, the sets still to do stack behind the current one (three layers at most) so the + stays on screen; the sets, number and tick sit higher, nearer the thumb.
- App 里不能再长按选中文字（输入框除外）。
  Text can't be selected by a long press anywhere in the app (text boxes aside).

---

## [v1.97a] — 2026-12-01

### 改动 / Changed
- 🎨 **新的默认主题**：原来的「系统 · 全黑」改名「默认」，免费，排在最前面；草木 · 极光变成 120 G 的主题，之前在用它的人照旧有。
  A new default theme: what was System · Blackout is now "Default", free and first; Meadow · Aurora costs 120 G, and whoever was using it keeps it.
- 🃏 **翻面更顺**：按下或轻推，卡只斜 5° 再回正；真正划过去才翻面；不会再卡在斜着的样子。
  Flipping is smoother: a press or a light push leans the card 5° and it settles back; only a real swipe turns it over, and it never stays tilted.

---

## [v1.96a] — 2026-11-30

### 新增 / Added
- 🎨 **8 套配色主题**（各 120 G）：系统 · 全黑（v1.97a 起叫「默认」）、亮 · 暗、日落 · 海洋、花开 · 莓果、蓝白 · 黑黄、红白 · 蓝红、高对比、森林。样子和默认主题一样，只换颜色；每套的亮暗两版是一对配色，森林只有暗。
  8 palette themes (120 G each): System · Blackout, Light · Dark, Sunset · Ocean, Blossom · Berry, Blue & White · Black & Yellow, Red & White · Blue & Red, High contrast, Forest. The default theme's build in other colours; each light and dark pair is one theme, Forest is dark only.
- 🃏 **翻面卡跟着手指倾斜**：手指一推，能翻面的卡就跟着斜，推得越多越斜，推够了松手就朝手指的方向翻过去，不够就弹回。
  Flip cards lean as the finger pushes (more push, more lean), turning over the way the finger went or springing back.

---

## [v1.95a] — 2026-11-30

### 新增 / Added
- 📄 **腾讯文档饮食表格（App 里）**：分享出来的腾讯文档链接现在读得到了，和 Google 表格一样每次同步拉一次。
  Tencent Docs food tables now load in the app, just like Google Sheets.
- 🖼️ **分享图和备份（App 里）**：分享图片可以直接分享、存进相册的「薄g」文件夹；进度文件存进「下载/薄g」。
  In the app, share pictures go straight to the share sheet or the 薄g photo album; the progress file is saved to Download/薄g.
- 🎛️ **iPod 新操作**：转盘换动作（循环）；原来 ⏮ ⏭ 的位置换成 − +，调这一组的数；按住中间键 1.5 秒，组下面的勾用发光的强调色描满才打勾；进度条两端数字加粗，左边的发光。
  iPod: the wheel goes round the moves; − + (where ⏮ ⏭ were) change the number; hold the centre button 1.5 s while a glowing check fills to finish a set; the progress numbers are bold, the left one glows.
- 🃏 **训练卡堆**：点一下或左右划，依次翻过所有训练日（可练和待解锁）；所有带翻面标志的卡（目标、主项、缺口）左右划也会翻；练了一半的那天，翻走后 15 秒没碰屏幕自动翻回来；过了那天还没练完就算练完，没练的组记 0。
  Training cards: a tap or a sideways swipe flips through every training day; every card with the flip mark (goals, main lift, gap) flips on a swipe too. A half-done session is where the stack returns after 15 s idle; left unfinished past its day, it's closed with the untouched sets at 0.

### 改动 / Changed
- 💪 **最大引体是个人纪录**：只会被训练里更好的一组或手动记的更大的数刷新，哪天做得少不算退步；只有手动记一个更小的数才会降下来。
  Max pull-ups is a personal best: a better set or a higher number logged by hand raises it, a weaker day doesn't lower it; only a lower number logged by hand does.
- 迷你播放器左右划切歌的方向对调（往右是下一首）；边缘加一圈细线，在同色的页面上也看得清。
  Swiping the mini player now goes to the next song to the right; it has a hairline rim so its edge shows on any page.

---

## [v1.94a] — 2026-11-30

### 新增 / Added
- 🎧 **常用播放器（App 里）**：设定 › 进阶 › 常用播放器，从手机上能放音频的 App 里勾三个（比如 Apple Music、Spotify、潮汐）。播放器左上角的图标只在这三个里换，没在放歌时按播放就用最近换到的那个。
- 🎧 **Favourite players (in the app)**: Settings › Advanced › Favourite players: tick three of the phone's audio apps (say Apple Music, Spotify and Tide). The player's mark switches among those three, and play with nothing playing uses the one switched to last.

---

## [v1.93a] — 2026-11-30

### 新增 / Added
- ⛶ **全屏（App 里）**：设定 › 外观 › 全屏。藏起手机的状态栏和导航栏，页面铺满整个屏幕；从边缘一划，系统栏临时出来。
- ⛶ **Full screen (in the app)**: Settings › Look › Full screen hides the phone's status and navigation bars so the page fills the screen; a swipe from the edge shows them for a moment.

---

## [v1.92a] — 2026-11-30

### 新增 / Added
- 🎧 **手机播放器（App 里）**：设定 › 音乐 › 手机播放器。手机上正在放的歌，不管是 Apple Music、Spotify、QQ 音乐还是网易云，都显示在博G 的播放器里（歌名、歌手、封面、进度），在这里暂停、切歌。点播放器左上角的图标换用手机上的别的音乐 App；没选过时先挑主流音乐 App，再是听书播客，最后才是手机自带的播放器，按播放就让它接着放。第一次要在系统设置里允许博G 读取通知，只用来看到正在放的歌。
- 🎧 **The phone's player (in the app)**: Settings › Music › Phone player. Whatever the phone is playing, in Apple Music, Spotify, QQ Music or NetEase, shows in bG's player (title, artist, cover, progress) to pause and skip from here. Tap the player's mark at the top left to switch to another music app on the phone; until you do, music apps come first, then audiobooks and podcasts, the phone's own player last, and play picks up where it left off. The first time, allow bG notification access in the system settings, only to see what's playing.

---

## [v1.91a] — 2026-11-30

### 新增 / Added
- 🟧 **Strava**：设定 › 数据来源 › Strava 里填上自己 Strava 应用的 Client ID 和 Secret（只存在手机上），授权后每次同步读最近 60 天的运动，算进每天的消耗：普通运动七折，散步、徒步、瑜伽五折，有功率计的骑行全算。连着高驰时，高驰手表记的运动不重复算；码表、Zwift、手机记的运动加在手表那一天之上。第一次连上 +1000 G。
- 🟧 **Strava**: in Settings › Data sources › Strava, paste your own Strava app's Client ID and Secret (kept on the phone only); once authorized, each sync reads the last 60 days of workouts into each day's burn: workouts at 70%, walks, hikes and yoga at 50%, power-meter rides in full. With COROS linked, workouts a COROS watch recorded aren't counted twice; bike computers, Zwift and the phone add on top of the watch's day. +1000 G the first time.

### 改动 / Changed
- 🔗 **数据来源放在一起**：设定里新的「数据来源」一页列出高驰、Strava 和（App 里的）Health Connect，各自显示连没连上；「备份进度」只管进度文件。登出高驰改成点两下。
- 🔗 **Data sources in one place**: a new Settings › Data sources page lists COROS, Strava and (in the app) Health Connect, each saying whether it's connected; Backup is only about progress files. Signing out of COROS now takes two taps.

---

## [v1.90a] — 2026-11-30

### 改动 / Changed
- 🅶 **App 图标换成细长的 g，七种质感**：钛彩、剪纸、青石、熔铜、红岩、新春、圣诞，和安卓 App 是同一套图，不再跟着主题变色。钛彩免费，其他每张 100 G，点两下买下，和安卓 App 记在同一本账上。主题盲盒的信封照旧跟着主题染色。
- 🅶 **The app icon is now the thin g in seven finishes**: Titanium, Paper cut, Bluestone, Molten copper, Red rock, Spring Festival and Christmas, the same pictures as the Android app, no longer dyed by the theme. Titanium is free; the others cost 100 G each (two taps), on the same ledger as the Android app. The blind box's envelope still wears the theme's colour.

### 删除 / Removed
- 🧹 旧的「信封 + 图案」图标（每个主题七种图案）删掉了，App 小了约 8 MB。之前选的图案自动换成钛彩。
- 🧹 The old envelope-and-symbol icons (seven symbols for every theme) are gone, about 8 MB lighter. A symbol picked before becomes Titanium.

---

## [v1.89a] — 2026-11-29

### 删除 / Removed
- 🧹 **删掉 9 套不常用的主题**：暖砂 · 流金、黏土 · 薄荷、奶油塑料、喷砂铝、黑皮压纹、冰蓝水钻、紫晶贴纸、陶瓷宝蓝、冰蓝拉丝。买它们花的 G 退回余额；正在用的自动换回草木 · 极光。只给它们用的字体和材质图也一起删了，App 更小。
  **Nine little-used themes are gone**: Sand · Amber, Clay · Mint, Buttery Plastic, Bead-Blasted Aluminium, Pebbled Leather, Ice Crystal, Lavender Gems, Ceramic Cobalt, Ice-Blue Brushed. G spent on them is given back; anyone using one is moved to Aurora. The fonts and textures only they used are removed too.

### 修复 / Fixed
- 糖果塑料：一条只剩半截的样式让后面「加厚面板」那条一直没生效，现在卡片有了原本设计的亮边和更厚的唇边。
  Candy Plastic: a broken half-rule had been swallowing the 'thicker panels' rule after it; cards now get their lit edge and deeper lip.

## [v1.88a] — 2026-11-29

### 改进 / Changed
- 🃏 **训练卡分成两张：可练和待解锁**，这一摞永远两张，左右划对调；三分练、四分练有好几天时，点卡片上部整张卡水平翻到下一天，标题旁的小点显示一共几天、现在第几天。
  **The training stack is two cards, Ready and Locked**, swiped to swap; with several days on a card (three- or four-day splits), a tap on its head flips it over to the next day, and dots show how many.

## [v1.87a] — 2026-11-29

### 改进 / Changed
- 🍽 **今天卡列出今天吃的东西**：一行一样（名字、蛋白质、热量），多了往下淡出，点一下打开今天的明细。
  **The Today card lists today's food**, one row each (name, protein, calories), fading out when it runs long; a tap opens the day.
- 🗂 **归档变成小卡**：只列最近三天，点开才是可以左右划、一张七天的卡堆；从卡堆里看完某天，关掉回到卡堆。
  **The archive is a small card** with the last three days; tap it for the swipeable seven-day stack, and a day opened from there closes back to it.
- 🎯 目标圆环：点一下手动记一笔，长按去设目标（和原来对调）。
  Goal rings: a tap logs a number, a hold sets goals (swapped).
- 编辑卡片时，完成和加回来的按钮在迷你播放器上方，而且不透明。
  While arranging cards, the Done and add buttons sit above the mini player and are solid.

## [v1.86a] — 2026-11-29

### 新增 / Added
- 🙈 **目标卡的隐私模式**：点一下目标卡的标题行，卡片翻过来，腰围和体重换成腰高比和 BMI（圆环和进度不变），标题旁一个闭眼图标；再点一下翻回来，记住上次的选择。
  **Privacy mode on the goal card**: tap its title row and the card flips over; waist and weight become waist-to-height ratio and BMI (same rings, same progress), with a closed-eye mark by the title; tap again to flip back; the choice is remembered.
- 👆 **底栏可以滑动选页**：手指在底栏上左右滑，高亮跟着走，松手停到最近的一页。
  **Slide along the dock** to drag the highlight; let go and it settles on the nearest tab.

### 改进 / Changed
- 🎵 免费电台：没有歌曲封面的台显示电台自己的图；每台存够 4 张歌曲封面就拼成 2×2；封面一层层叠着，哪张加载失败都不会空白；特效用的歌曲封面重开后还在。
  Free radio: stations without song art show their own picture; a channel with four song covers shows them as a 2×2; covers stack so a failed one never leaves a blank; song covers for the effects survive a reload.
- 主项卡整个标题区都能点着换范围。 / The whole head of the main-move card switches the range.

## [v1.85a] — 2026-11-29

### 新增 / Added
- 🌙 **陶瓷宝蓝、烟灰、柠黄、青绿都有暗色版**：同色深釉的 iPod，页面换成带一点主题色的近黑底，跟明暗开关切换。
  Dark versions of the four ceramic iPods: a deep glaze of the same colour on a near-black page tinted with it, switched with the light/dark toggle.
- 🎵 **免费电台带动特效**：「使用音乐封面」用电台和 Audius 歌的封面；「音乐律动」从正在播的声音里实时听鼓点。连不上的电台自动跳到下一个。
  Free radio drives the effects: music covers come from the stations and Audius tracks, and the groove follows the beat heard live; a station that won't play skips to the next by itself.

## [v1.84a] — 2026-11-29

### 新增 / Added
- 📻 **免费音乐，不用 Spotify**：设定 › 进阶 › 音乐里选「免费电台」：SomaFM 的七个深浩斯、慢拍电子和氛围电台（‹ › 换台），和 Audius 按风格排的歌（Melodic House、Organic House、Deep House 等，‹ › 切歌）。在博G 里直接播放，不用登录，锁屏和通知栏能控制。
  Free music, no Spotify: pick Free radio under Settings › Advanced › Music for seven SomaFM stations of deep house, downtempo and ambient (‹ › changes station) and Audius tracks by style (Melodic House, Organic House, Deep House and more; ‹ › skips). It plays right in bG with no sign-in, controllable from the lock screen.

## [v1.83a] — 2026-11-29

### 新增 / Added
- 📣 **接下来的训练一调整就告诉你**：练完、改了或重置某天的训练后，如果下一次推练 / 拉练的动作、组数、次数或时间变了，屏幕上方滑下一张卡，逐项写出从多少改成多少和原因；点一下或等几秒就收起。
  When what's coming up changes, you're told: after finishing, editing or resetting a session, if the next session's moves, sets, reps or time changed, a card slides down listing each change and why; tap it or wait and it goes.
- 练完一个动作不再问感觉，训练引擎按做到的数自己判断难易。
  No more feel question after a move: the engine judges easy or hard from what was done.

## [v1.82a] — 2026-11-29

### 新增 / Added
- 🍽️ **点「今天」看今天吃了什么**：今天卡左边点一下打开今天的饮食明细，在里面记一笔；右下角的「+」去掉了。下面的记录卡改叫「归档」，只放以前的日子。
  Tap Today for today's food, and log from there; the "+" in the corner is gone. The records card below is now the Archive, earlier days only.
- 🍩 **圆环能换成别的营养素**：短按在蛋白质、碳水、总脂肪、蔬菜、总热量之间切换，长按设这一项的每日目标。
  The ring shows other nutrients: a tap steps through protein, carbs, fat, veg and calories; a hold sets that one's daily target.
- 🎯 **长按目标圆环直接记一笔**：统计页目标里的引体（主项）、腰围、体重，长按打开手动记录；减脂是算出来的，长按没有反应。
  Hold a goal ring to log it: pull-ups (the main move), waist and weight on Stats open their manual entry; fat loss is worked out, so a hold does nothing.
- 🧩 **饮食页和训练页的卡片可以排列**：和统计页一样，长按进入编辑，拖动换位置、× 隐藏、+ 加回来。
  Arrange the cards on Diet and Training as on Stats: hold to edit, drag to move, × to hide, + to bring back.

### 改进 / Changed
- 缺口卡点下半部分（柱子）打开「摄入与消耗」，长按留给排列卡片。
  A tap on the lower half (the bars) of the gap card opens Intake vs burn; the hold now arranges the cards.

### 修复 / Fixed
- 蛋白质目标面板在水晶胶等主题里会横向滚动、输入框和「i」按钮被裁掉。
  The protein target panel scrolled sideways in Aqua and other skins, cutting off the field and the "i" button.

## [v1.81a] — 2026-11-29

### 新增 / Added
- 📈 **长按缺口卡看摄入与消耗**：每天的摄入和消耗两条线、中间的缺口或盈余柱子、基础代谢虚线，上方和卡片一样点一下换天数，手指划过读出每天的数。
  Hold the deficit card for intake against burn: a line each, a bar per day for the deficit or surplus between them, resting burn dashed; its head, like the card's, switches the period with a tap, and a finger across reads each day.

### 改进 / Changed
- 缺口卡不再是卡片叠：点卡片上半部分就换天数，新增 3 天、60 天、90 天。
  The deficit card is no longer a stack: tap its head to change the period, now also 3, 60 and 90 days.

## [v1.80a] — 2026-11-28

### 新增 / Added
- 🔋 **iPod 屏幕上的电池就是手机的电量**：安卓上的浏览器会告诉网页电量和是否在充电，不需要授权；低于 20% 变红，充电时电池上有个闪电。iPhone 的浏览器不提供电量，那里电池仍表示这次训练做完的组数。
  The battery on the iPod screen is the phone's own: Android browsers share the level and whether it is charging, no permission needed; it turns red below 20% and shows a bolt while charging. iPhone browsers don't share it, so there it still shows how many of the session's sets are done.

## [v1.79a] — 2026-11-28

### 新增 / Added
- 🫧 **三套透明 iPod 主题**（各 120 G）：透明烟灰（烟灰外壳、鼠尾草绿转盘、柠黄中键）、透明柠黄、透明青绿；壳下看得见电路板，顶上有耳机孔。
  Three clear iPod skins (120 G each): Clear Smoke (a smoky shell, a sage wheel, a lemon centre button), Clear Lemon and Clear Sage, the circuit board and the headphone jack showing through the shell.

### 改进 / Changed
- 冰蓝水钻、紫晶贴纸、透明宝蓝照概念图重画：多切面水钻、闪粉和立体宝石贴纸、水晶泡泡中键、透明外壳下更细的电路板。
  Ice Crystal, Lavender Gems and Clear Cobalt redrawn after their concept pictures: faceted rhinestones, glitter with glossy gem stickers and a crystal bubble, a finer circuit board under the clear shell.

## [v1.78a] — 2026-11-28

### 新增 / Added
- 📀 **U2 特别版主题**（120 G，只有暗）：亮面黑色聚碳酸酯机身、圆润卷边上的高光、红转盘、圆顶黑中键，放在铝合金展示台上。
  A U2 Special Edition skin (120 G, dark only): glossy black polycarbonate with light along its rolled edge, a red wheel and a domed black centre button, on an aluminium display stand.

### 改进 / Changed
- 🎧 经典 iPod 主题改名「经典 · 银与黑」，照 iPod classic 做：亮是银色铝机身、白转盘、铝中键，放在 Apple Store 木桌上；暗是黑色铝机身、黑转盘，放在铝合金展示台上。木桌和展示台铺满这套主题的每一页。所有 iPod 主题的专注页都照真机比例。
  The classic iPod skin is now "Classic · Silver & Black" after the iPod classic: silver aluminium with a white wheel on an Apple Store wooden table, or black aluminium with a black wheel on an aluminium display stand, the table or stand under every page. Every iPod skin's focus page now has the real iPod's proportions.

## [v1.77a] — 2026-11-28

### 新增 / Added
- 🎧 **四套 iPod 主题**（各 120 G）：经典 · 黑白（亮：白机身灰转盘；暗：黑机身红转盘）、冰蓝水钻、紫晶贴纸、透明宝蓝。
  Four iPod skins (120 G each): Classic · Black & White (light: white with a grey wheel; dark: black with a red wheel), Ice Crystal, Lavender Gems and Clear Cobalt.
- 🔘 **专注页变成 iPod**：这四套主题里，专注页是「正在播放」的屏幕：封面在左、动作信息在右，进度条是这一组的个数或秒数，电池是做完的组数。下面是圆形点按转盘：转动改数字，中键完成一组，⏮ ⏭ 换动作，MENU 切换没练 / 练好，▶II 给秒的动作计时、给次数的动作计休息（90 秒，做完一组自动开始）；练完一个动作的感觉也用转盘选。
  In these skins the focus page is a Now Playing screen: the cover at the left, the move at the right, the progress bar is the set's reps or seconds and the battery is the sets done. Below it, a click wheel: turn it to change the number, the centre button does the set, ⏮ ⏭ change moves, MENU swaps to-do and done, ▶II times a timed set or the rest after a rep set (90 s, started by itself after each set); the feel after a move is picked with the wheel too.

### 改进 / Changed
- ❄️ 强制下雪时，雪化成的水珠少了很多，看起来不再像同时在下雨。
  With snow forced on, far fewer beads of melt water stay on the glass, so it no longer looks like rain and snow at once.

## [v1.76a] — 2026-11-28

### 新增 / Added
- ⛅ **日期旁的天气图标**：设了城市，左上角日期右边有一个彩色小图标显示那里的真实天气（晴、少云、阴、雨、雪、雾、雷），白天太阳、夜里月亮；点它打开天气设定。
- ⛅ **A weather sign by the date**: with a city set, a small colour icon right of the date shows the real weather there (clear, partly cloudy, cloudy, rain, snow, fog, thunder), a sun by day and a moon by night; tap it for the weather settings.
- 🌧️ **强制打开雨或雪**：屏幕效果四选一：关、自动（跟着城市的天气）、一直下雨、一直下雪；强制的不需要城市，也不影响日期旁的图标。
- 🌧️ **Rain or snow on demand**: the screen effect is one of off, auto (the city's weather), always rain, always snow; forced ones need no city and leave the sign by the date alone.
- ❄️ **雪化成水**：雪一打开就铺满屏幕；雪花落在玻璃上会化成小水珠，水珠攒大了像雨一样往下流。
- ❄️ **Snow melts into water**: snow fills the screen at once; flakes settle on the glass, melt into beads, and heavy beads run down like rain.
- 📊 「进展」改名「统计 / Stats」；页面标题改成那一页的图标。
- 📊 Progress is now Stats; each page's title is its icon.

### 移除 / Removed
- 雾和雾霾的屏幕效果，天气效果的「试看」。
- The fog and haze screen effect, and the weather preview.

---

## [v1.75a] — 2026-11-28

### 新增 / Added
- ↺ **重置一次训练**：日历里点那天、点「修改」，训练旁边多一个重置键，确认后这次训练回到没练的样子（组数恢复计划、打勾和感觉清掉），里面记的加练挪到当天的加练里，训练引擎重新排后面的训练。
- ↺ **Reset a session**: in a day from the calendar, tap Edit and a reset key appears beside the session; once confirmed it goes back to not done (planned sets, no ticks, no feel), extra practice logged in it moves to that day's extras, and the engine re-plans what follows.
- ↺ 没练完的训练也能重置：首页训练卡打过勾后，开练键旁边多一个重置键。重置都要点两下：第一下变红提示，3 秒内再点才执行。
- ↺ A session part done can be reset too, from the key beside Grind on the training card. Every reset takes two taps: the first turns the key red, a second within three seconds does it.

### 修复 / Fixed
- 一个动作只有练过的组才算练好：练过的组全删掉、或一组都不剩，它就回到没练那摞、组数恢复计划（以前删空会算跳过，首页还把它划掉）；滑动停稳和打勾时 Cover Flow 不再闪一下；切换两摞后唱片不再变透明。
- A move counts as done only with sets actually done: with every done set held away, or no set left, it goes back to the moves to do with its planned sets (an emptied move used to count as skipped and was struck through on the training card); the cover flow no longer blinks on rest or on a tick, and records no longer turn see-through after swapping stacks.

---

## [v1.74a] — 2026-11-27

### 新增 / Added
- 🌀 **Cover Flow 换成浏览器原生滚动**：唱片的转动交给 CSS 滚动驱动动画（照 Bramus 的 CSS Cover Flow 示例），不再由脚本逐帧计算，跟手、不卡。
- 🌀 **Cover Flow on the browser's own scrolling**: the records turn with a CSS scroll-driven animation (after Bramus's CSS Cover Flow demo) instead of script on every frame, so it follows the finger without stutter.
- 🎨 **Apple Music 风格的封面**：主题颜色的柔和渐变，左上提亮、右下压暗，字在左上角；有两种带柔和圆点阵。
- 🎨 **Apple Music style covers**: soft gradients in the theme's colours, pale top-left, deep bottom-right, the words top-left; two variants carry a soft grid of round lights.
- 🌧️ **分享那一刻在下雨，运动图片也带雨**（以前只看练的时候）；其他分享图不带天气。
- 🌧️ **Raining as you share? The training picture gets the rain too** (before, only the weather while training counted); no other shared picture carries weather.

---

## [v1.73a] — 2026-11-27

### 新增 / Added
- 🎨 **动作唱片有了封面**：每个动作一张用主题色板画的封面（八种图案，同一次训练里不重复），字压在封面底部。特效里可以改成用你最近在 Spotify 听过的歌的封面，做成失焦模糊的色块。
- 🎨 **Covers on the move records**: each move gets a cover drawn in the theme's own colours (eight designs, never repeated within a session), with the words over its dark foot. In Effects you can switch to the covers of songs you played lately on Spotify, blurred far out of focus into colour.
- 🌀 **更顺的 Cover Flow**：翻动照搬 Ashish Gogula 的开源 Cover Flow（MIT）：弹簧跟手、按甩的速度停下、左右声道移动的咔哒声。
- 🌀 **Smoother Cover Flow**: the motion follows Ashish Gogula's open-source Cover Flow (MIT): a spring that follows the finger, a stop projected from the flick, and a click that pans across.

---

## [v1.72a] — 2026-11-27

### 新增 / Added
- ✂️ **练的时候能去掉一组**：按住组胶囊半秒就去掉（加多了的、记错的都行）；或者把次数减到 0，大勾变成 ×，按下去去掉这一组。一个动作的组全去掉就算跳过。
- ✂️ **Drop a set mid-session**: hold a set chip for half a second to remove it (an extra one, or a wrong one), or bring the count to 0, where the big tick turns into × and removes the set. A move with every set removed counts as skipped.

### 修复 / Fixed
- 0 个、0 秒的组不再被记下：练的时候和日历里记加练都一样（减到 0 时「记一组」按不了）。
- Sets of 0 reps or 0 seconds are no longer recorded, in a session or when logging extra practice (Log a set is disabled at 0).
- 以前存下的 0 个、0 秒的组，打开 App 时自动清掉（训练里的、训练里加练的、没训练那天的加练都算）；导入旧进度文件时也会清掉。
- Sets of 0 saved by older versions are cleared when the app opens (in sessions, in a session's extras and in extras on days without one), and when an old progress file is imported.

---

## [v1.71a] — 2026-11-27

### 新增 / Added
- 🌧️ **分享图带上天气**：练的时候屏幕上在下雨，分享的训练图上也有同样的雨滴；下雪有雪花，有雾就一层薄雾。
- 🌧️ **Weather on the shared picture**: if it was raining on screen while you trained, the shared training picture carries the same raindrops; snow brings flakes, fog a light mist.

---

## [v1.70a] — 2026-11-27

### 新增 / Added
- 💿 **专注页的动作改成 Cover Flow**：每个动作一张方形唱片（动作名、快慢、组数 × 次数、每组一个圆点），左右拖着翻；没练完和练好的动作分成两摞，另一摞缩成小牌堆放在组胶囊右边（练好的带小勾、没练的带哑铃），点它切换；练完一个动作，它的唱片飞进练好的牌堆。原来的拨轮和进度条拿掉了。
- 💿 **Cover Flow for the moves in focus mode**: each move is a square record (name, tempo, sets × reps, a dot per set) that you flip through by dragging. Moves still to do and moves done are two stacks; the other one sits as a small stack right of the set chips (a tick on the done one, a dumbbell on the to-do one), and a tap swaps them. A finished move's record flies into the done stack. The dial and the progress bars are gone.

### 修复 / Fixed
- 水晶胶暗色下，一天练了两三次的日子没有斜切分色。
- In Aqua dark, days with two or three trainings lost their diagonal colour split.

---

## [v1.69a] — 2026-11-24

### 新增 / Added
- 💧 **水晶胶主题（Aqua）**：经典 Mac OS X 的样子，颜色、渐变和阴影直接取自 Igor Duca 的开源 Aqua 组件（MIT）：蓝色水晶胶按钮、细条纹底、拉丝金属的训练卡和目标板、金属拇指开关、胶囊分段、半透明程序坞式底栏；庆祝是一阵带高光的胶珠。只有亮色，120 G。
- 💧 **Aqua theme**: the classic Mac OS X look, with colours, gradients and shadows taken straight from Igor Duca's open-source Aqua components (MIT): blue gel buttons, pinstripes, brushed-metal training and goal cards, a metal-thumb switch, capsule segments and a translucent Dock-style tab bar; celebrations are a burst of glossy gel drops. Light only, 120 G.

---

## [v1.68a] — 2026-11-23

### 新增 / Added
- 📖 **墨水屏主题**：像电子书阅读器（参考 KOReader）的一套主题，纸白墨黑、整页灰阶、细黑框、衬线字，没有动画，翻页时整屏闪一下；有反色的夜间版。
  **E-Ink theme**: an e-reader look after KOReader: paper white and ink black, greyscale throughout, thin black rules, book serif, no animation, a full-screen flash on page turns, and an inverted night version.

### 改进 / Changed
- 日历上一天练了两三次的日子，日期斜切成两色或三色。
  Calendar days with two or three trainings split the date diagonally into two or three colours.

---

## [v1.67a] — 2026-11-22

### 新增 / Added
- 🫧 **半透明玻璃**：设定 › 外观 › 特效里新开关，底栏和音乐播放器变成扁平的半透明毛玻璃，透出底下的内容；默认关。
  **Translucent glass**: a new switch in Settings › Appearance › Effects turns the dock and the music player into flat, see-through frosted bars; off by default.

### 改进 / Changed
- 暖砂、糖果塑料、奶油塑料、钴蓝磨砂、米白烤漆、粉瓷、黏土七套主题换成 iOS 6 的玻璃反光质感：按键、开关、卡片都是同色玻璃。
  Seven themes (warm sand, candy plastic, buttery plastic, frosted cobalt, cream enamel, rose ceramic, clay) take the iOS 6 glossy look: keys, switches and cards become glass in each theme's colours.

---

## [v1.66a] — 2026-11-17

### 新增 / Added
- ✉️ **新 App 图标，跟着主题换色**：一只纸信封里插着刮刮卡；每个主题、每个明暗版本都有自己纸色的一套。
  **A new app icon in every theme's colour**: a paper envelope holding a scratch card, dyed for each theme and each look.
- 🐦 **图案自己选**：设定 › 外观 › App 图标 里选心、星、十字、鸟、猫、狗、兔。
  **Pick the symbol**: heart, star, cross, bird, cat, dog or rabbit, under Settings › Appearance › App icon.

### 改进 / Changed
- 主题盲盒换成新图标：刮刮卡先藏在信封里，能开时升出来。
  The blind box is the new icon: the card sits tucked in the envelope and rises out when it opens.

---

## [v1.65a] — 2026-11-17

### 新增 / Added
- ✏️ **改记录更顺手**：修改时一组一行，右边「×」删掉，动作名右边「+」加一组。
  **Easier corrections**: one set to a row while editing, × on the right deletes it, + beside the move adds one.
- ↩️ **删空了就不算练完**：一次训练的记录全删掉后，它回到「可练」，后面那次重新锁上。
  **Empty means not done**: a session with every record deleted goes back to ready, and the one after it locks again.

---

## [v1.64a] — 2026-11-14

### 改进 / Changed
- 🧗 **进阶更循序**：一个动作到顶后先改慢速，再加一组，组数加满了才换更难的动作（换时少一组）；连着两次没做的动作下次不再排，换上来的难动作退回下一级。
  **Gentler progression**: at the top a move first slows down, then gains a set, and only then becomes a harder variation (one set fewer); a move skipped twice running drops out, and a harder variation you skip steps back down.
- 🔰 **新手友好的推练**：推拉二分的推练从标准俯卧撑 3×8 和斜板俯卧撑 3×10 开始，不再一上来就是下斜和钻石俯卧撑。
  **Beginner-friendly push day**: push-ups 3×8 and incline push-ups 3×10 to start, instead of decline and diamond push-ups.

---

## [v1.63a] — 2026-11-14

### 新增 / Added
- 🖼 **主题缩略图**：主题列表和盲盒里，每个主题用它自己的训练、饮食、进展三页缩略图叠成一小摞来认，亮暗两版的有日月图标、六张；盲盒开出来点那摞可以在半屏面板里一张张看。
  **Theme thumbnails**: each theme shows as a little stack of its own training, food and progress pages (six, with a sun-and-moon mark, for two-look themes); from the blind box, tap the stack to flip through them in a half-screen panel.
- 🎟 **刮过一半才算开盒**：刮刮卡穿当前主题的颜色和质感，不到一半只是一团模糊，关掉不扣 G；过一半才扣 100 G，奖品慢慢清楚。按钮改成「收下」「使用」。
  **Opened only past halfway**: the scratch card wears the current skin; below half it's only a blur and closing costs nothing; past half the 100 G is spent and the prize comes into focus. Buttons read "Keep it" and "Use".

---

## [v1.62a] — 2026-11-14

### 新增 / Added
- 🧮 **加练算进训练引擎**：训练日当天加练同一个动作，先补没做完的组，多出来的说明还有余力；别的训练日加练到目标的动作也算一次记录。
  **Extras feed the engine**: same-day extra sets of a move fill the sets you missed, and more beyond that count as room to spare; a move done to target as an extra on another training day counts as a record too.
- 📤 **回看哪天都能分享**：日历点开某天，右上角分享，和练完的简报一样。
  **Share any day**: the day panel has a share key top right, the same brief as after training.

### 改进 / Changed
- 修改记录时把一组减到 0 就删掉；关闭按钮挪到右下角；去掉面板底部的摄入、体重那行；「加练」标题更醒目。
  Taking a set down to 0 while editing deletes it; close moved bottom right; the intake/weight line is gone; "Extra practice" stands out.

---

## [v1.61a] — 2026-11-14

### 新增 / Added
- 📋 **练完的简报**：总结页是一张今天做完的简报（每个动作每组的数和所有加练），太长下方渐隐、点一下展开，右上角可以分享；不点「练完」接着加练，简报跟着更新。
  **Today's brief**: the finish screen shows what you did today, every move's sets and every extra; long ones fade out and open with a tap, a share key sits top right, and extras done from here join it straight away.
- 🪙 **G 飞进余额**：奖杯左边是余额，右边是这次赚的，G 币飞过去、余额数上去，「+N G」慢慢淡掉。
  **G flies home**: balance left of the trophy, this session's G on the right; the coins fly over, the balance counts up and the "+N G" fades.

### 改进 / Changed
- 总结页底部：左边「+」加练、中间「练完」、下面写下一次；去掉组数、次数、分钟三个格子。
  Finish screen: "+" for extras, "Finish", and what's next; the sets/reps/minutes tiles are gone.
- G 分商店只显示已有的主题，盲盒上一个数字写着还有几套没解锁。
  The store lists only themes you own; the blind box carries the number still locked.

---

## [v1.60a] — 2026-11-14

### 新增 / Added
- ➕ **加一组**：专注页组的小胶囊最后有个「+」，想多做就加一组。
  **One more set**: a "+" after the set pills in focus mode adds a set.
- 🧱 **四档感觉**：做完一个动作，点或拖 1–4 块积木：轻松、还行、有点难、难；引擎跟着调——有点难先保持，难而且没达标就减。
  **Four-step feel**: after a move, tap or drag 1–4 bricks (easy, OK, tough, hard); the engine follows: tough holds, hard with a miss steps back.

### 改进 / Changed
- 去掉组间休息倒计时和按秒动作的计时，做多久歇多久自己定；做完的组带强调色小勾；单位紧贴在数字右边；换动作的拨轮灵敏度减半。
  No more rest countdown or set timer: you decide; done sets carry an accent tick; the unit sits right of the number; the move dial is half as sensitive.

---

## [v1.59a] — 2026-11-14

### 新增 / Added
- 🎉 **每套主题都有自己的庆祝效果**：草木撒叶子（春夏绿叶、秋冬秋叶），粉瓷 · 铜蓝撒小花和花瓣，冰蓝拉丝撒小 MD 碟（标签是你最近在 Spotify 听的歌的封面），暖砂飘金箔，喷砂铝和白瓷是星光，黑皮压纹是快门；不管轻重都至少飞到屏幕上方三分之一。
  **A celebration for every skin**: seasonal leaves, flowers and petals, little MiniDiscs wearing the covers of songs you played, gold leaf, glints, a shutter; everything reaches the top third of the screen.
- 🎵 **律动跟着节拍**：放歌时积木、日历和开练键按每首歌的速度和能量在拍子上弹（ReccoBeats 查的 BPM），特效菜单里能关。
  **Moves on the beat**: while music plays, the bricks, calendar and start key bounce on each song's beat (BPM from ReccoBeats); a switch in Effects turns it off.
- 🔒 **训练计划要解锁**：推拉二分、自由练、自定义免费，其他预设 200 G。
  **Plans to unlock**: push/pull, free and your own plan are included; the other presets cost 200 G.
- 🔑 **开发者码**：长按 G 分商店的 G 币输入六位码；余额超过 999,999 显示 ∞。
  **Developer code**: hold the store's G coin for a six-digit code; balances past 999,999 show as ∞.

### 改进 / Changed
- App 改名「博G」，英文 bG。换主题时画面渐变，放一次小庆祝；只有一种样子的主题，顶栏的明暗开关换成主题按钮。
  The app is now 博G (bG). Changing theme cross-fades and plays a small celebration; one-look skins get a theme key in place of the light/dark switch.

---

## [v1.58a] — 2026-11-14

### 新增 / Added
- 🎁 **主题盲盒**：G 分商店顶上的信封，花 100 G 开一个盲盒，刮开刮刮卡，随机得到一个你还没有的主题；集齐了就不能再开。刮刮卡用 Ovio 的 Scratch to Reveal，按当前主题换成磨砂、复古屏、玩具或锡箔票的样子。
  **Theme blind box**: the envelope at the top of the barGain store. 100 G opens it; scratch the card to get a theme you don't have yet, at random. Once you have them all it stays shut. The card is Ovio's Scratch to Reveal, as a matte, retro screen, toy or foil ticket to suit the skin.

### 改进 / Changed
- 主题列表改成按键样子的色板、能联想到质感的名字和打勾状态，不写描述。
  The theme list shows key-shaped swatches, names that suggest the material and a tick, without descriptions.

---

## [v1.57a] — 2026-11-14

### 新增 / Added
- 🖼️ **分享图片面板**：先看预览，可以选带不带消耗和缺口，能存到相册；图片用当前主题的颜色和字体。
  **Share panel**: preview first, choose whether burn and deficit go in, save to photos; the picture uses the current skin's colours and fonts.
- 🧱 **做旧**：两天没练开始变旧，分三档（2–4、5–7、8 天起），边缘斑驳一档比一档往里蔓延，裂纹和划痕更多。
  **Wear and tear**: after two days off the screen ages in three steps (2–4, 5–7, 8+ days), with grime creeping in from the edges, more cracks and scratches.

### 改进 / Changed
- 动作拨轮每个主题有自己的纹路，上下边缘有倒角，拟物主题的反光和按钮同一个光源；拨动声改成不尖的机械咔哒；进度移到拨轮下面，退出键在左下角。
  The move dial has a texture per skin, chamfered edges and the buttons' light; softer mechanical clicks; progress sits under the dial and the exit is bottom left.
- 底部面板变窄、四周留边；Spotify 和高驰用它们自己的图标；歌单封面更清晰，长按 Spotify 图标清空缓存重新排序。
  Bottom panels float with margins; Spotify and COROS show their own icons; sharper playlist covers, long-press the Spotify icon to re-rank.
- 中文界面的数字不再加千位逗号。
  Chinese no longer puts thousands separators in numbers.

---

## [v1.56a] — 2026-11-14

### 新增 / Added
- 🎛️ **动作拨轮**：专注模式里动作名放进一个跟主题配套的窗口，下面加一个相机那样的滚花拨轮。拨一格换一个动作，每格咔哒一声；用力一拨带惯性转，随机停在一个动作上。
  **Move dial**: in focus mode the move name sits in a themed window, with a knurled camera-style thumb wheel below. One notch is one move, with a click each; flick it hard and it spins on and lands on a move at random.

---

## [v1.55a] — 2026-11-14

### 新增 / Added
- 🥚 **蛋白质目标**：长按饮食页的蛋白质圆环，打开蛋白质目标。灰字是按你的性别、年龄、身高、体重每天算的推荐值，可以自己填一个目标，留空就跟着推荐；「i」里是增肌同时减脂的推荐范围（每公斤体重 1.6–2.2 g）和怎么吃。
  **Protein target**: long-press the protein ring on the food page. The grey number is a daily recommendation from your sex, age, height and weight; type your own target or leave it blank to follow it. The "i" explains the range for building muscle while losing fat (1.6–2.2 g per kg) and how to spread it.

### 改进 / Changed
- Spotify 面板去掉 Redirect URI 一栏；连接时一次要齐播放相关的权限；歌单按最近播放的歌出自哪个歌单排序；在歌单格子里滚动不会再把面板拉下来。
  The Spotify panel drops the Redirect URI field; connecting asks for every playback permission at once; playlists are ranked by how many recent plays they hold; scrolling the playlist grid no longer pulls the panel closed.

---

## [v1.54a] — 2026-11-14

### 新增 / Added
- 🎶 **选歌单**：完整播放器里点「歌单」，列出你的 Spotify 歌单，点一个就开始放；可以随机播放
- 🎶 **Pick a playlist**: tap Playlists in the full player to list your Spotify playlists and play one, shuffled if you like
- 🔀 **随机和循环**：播放器多了随机播放和循环（整个歌单 / 单曲）两个按钮
- 🔀 **Shuffle and repeat** buttons in the player (repeat the playlist or one track)
- 🏋️ **训练时也能听**：开练后播放器变成专注页顶上的一条细条；在播放器上左右划切歌；没在放时一点就接着放上次的歌单
- 🏋️ **Music while you train**: during a session the player becomes a slim bar at the top of the focus screen; swipe the player to change songs; when nothing is playing, one tap resumes your last playlist

## [v1.53a] — 2026-11-14

### 新增 / Added
- 🧭 **设定 › 进阶**：饮食表格链接、给记账 AI 的格式（可一键复制）、Spotify（自己粘贴 Client ID，一键复制回调地址）都放在这里；每连好一项奖励 1000 G
- 🧭 **Settings › Advanced**: the food table link, the format to give your food-logging AI (one tap to copy) and Spotify (paste your own Client ID, copy the redirect URI) live here; each one you connect earns 1000 G

### 改进 / Improved
- 设定里关掉一个面板会回到上一级菜单，不再直接回首页；语言改回一排三个按钮；G 积分商场换成调色盘图标
- Closing a panel in Settings returns to the menu above instead of the home page; language is a row of three buttons again; the G shop row has a palette icon

## [v1.52a] — 2026-11-14

### 新增 / Added
- 🎵 **迷你播放器**（设定 › 音乐）：遥控手机上的 Spotify，底栏上方一个小胶囊看正在放什么、暂停、下一首，点开是完整播放器（封面、进度、上一首 / 下一首、音量）。需要 Spotify Premium；没连之前可以先预览样子
- 🎵 **Mini player** (Settings › Music): a remote for Spotify on your phone, a capsule above the tab bar showing what's on with pause and next, and a full player on tap (artwork, progress, previous / next, volume). Needs Spotify Premium; a preview shows the look before you connect
- 🪙 **G 充值文件**：在备份里导入一个充值文件只加 G，别的数据不动，同一个文件只算一次
- 🪙 **G top-up file**: importing one from Backup adds G and nothing else; the same file counts once
- 🧱 **主项卡堆**：进展页的主项是两张积木卡（单组最好、每周总数），手指划过读每一列的数
- 🧱 **Main-exercise stack**: on Progress the main exercise is two brick cards (best set, weekly total); run a finger across to read each column

## [v1.51a] — 2026-11-14

### 新增 / Added
- 🧱 **每周总数**：进展页新卡片，主项最近 12 周每周做了多少次，用一块块积木摞出来，最多的一周换颜色；手指划过积木会依次弹起，带轻微振动。饮食页的缺口 / 盈余柱子也换成了积木
- 🧱 **Weekly total**: a new card on Progress stacks the last 12 weeks of your main exercise as bricks, the best week in a second colour; run a finger across and the bricks hop with a light buzz. The deficit/surplus bars on Diet are bricks too
- 🎛️ **旋钮**：图表的时间范围和语言改成旋钮，可以转、点一下跳下一档，或直接点标签
- 🎛️ **Knobs**: chart range and language are now knobs: turn them, tap for the next step, or tap a label
- ✨ **特效菜单**（设定 › 外观 › 特效）：光追强弱（关 / 柔 / 标准 / 极致）、天气、两天没练就落灰（越久越旧，一打勾就擦干净）、庆祝效果
- ✨ **Effects menu** (Settings › Appearance › Effects): ray-traced light strength (off / soft / standard / max), weather, dust after two days off (it gets older the longer you stay away and wipes clean on your next tick), celebrations
- 🎉 **每套主题自己的庆祝和声音**：玩具撒积木，钴蓝点阵爆闪，拉丝铝霓虹环和钢珠，米白飘圆片，黏土软泥团，随身机像素块，各配一套音效
- 🎉 **Celebrations and sounds per theme**: bricks for Toy, a dot-matrix strobe for Cobalt Synth, neon rings and steel balls for Brushed Alloy, fluttering discs for Cream · Persimmon, squishy blobs for Clay · Mint, pixels for Pocket Player, each with its own sound set
- 📻 **随身机主题**（120 G，亮暗两版）：油润塑料机身、凹碟方键、点阵屏
- 📻 **Pocket Player theme** (120 G, light and dark): oily plastic, dished square keys, a dot-matrix screen

### 改进 / Improved
- 页面标题自动缩小，不再碰到顶栏按钮；目标的名字不再折行
- Page titles shrink to fit beside the header buttons; goal names stay on one line

## [v1.50a] — 2026-11-13

### 新增 / Added
- 🌱 **自由练**：不用选计划。建议按你最近 3 周记过的动作（训练和加练都算）排，先练最久没练的部位，每个动作从上次接着加，每次至少 2 个动作、5 组；散步、骑车这类只记录不排。练法稳定后会提示存成你自己的计划。新用户默认就是它。
- 🌱 **Free training**: no plan needed. Suggestions come from the moves you've logged in the last 3 weeks (sessions and extra practice), the body part trained longest ago first, each move carrying on from last time, at least 2 moves and 5 sets; walks and rides are recorded, not planned. Once a pattern settles, it offers to keep it as your own plan. New users start here.

## [v1.49a] — 2026-11-13

### 新增 / Added
- 🧩 **自定义训练计划**：训练计划面板最下面选 1、2 或 3 种训练日，把你练过的每个动作放到某一天。每个动作从你上次的组数、次数、秒数接着练，一点点加难度，不换动作、不加新动作。
- 🧩 **Your own training plan**: at the bottom of the plan panel pick 1, 2 or 3 training days and put each move you've done on one of them. Every move carries on from your own last sets, reps and seconds and gets a little harder; no swapped or new moves.

## [v1.48a] — 2026-11-13

### 新增 / Added
- 🌗 **顶栏明暗开关**：同步按钮左边，点一下切换亮暗，长按进主题页。每个主题都有亮、暗两版。
- 🌗 **Light/dark switch in the header**: left of the sync button; tap to flip, hold for themes. Every theme has a light and a dark version.
- 🎨 **用 G 换主题**：新主题「暖砂 · 流金」60 G（亮色暖砂配绯橙，暗色黑曜石配流金）；草木 · 极光免费。
- 🎨 **Spend G on themes**: the new Sand · Amber theme costs 60 G (warm sand with signal orange by day, obsidian with liquid gold by night); Meadow · Aurora stays free.
- 📅 **日历上点练过的日子**，底部出现那天练的动作（同色小图标），旁边的笔才打开去改。
- 📅 **Tap a trained day on the calendar** to see what you did, with a matching icon; the pen beside it opens the day to edit.

### 改动 / Changed
- 日历照 SplitFlow 原稿缩小，练过的日子整格染色；亮色下训练卡是浅色。
- The calendar is smaller, after the SplitFlow original, with trained days tinted; in light mode the training card is light.

## [v1.47a] — 2026-11-13

### 新增 / Added
- ✏️ **进展页的卡片可以编辑**：长按任意一张，拖动换位置，× 隐藏，浮动的「+」把隐藏的加回来。
- ✏️ **Edit the Progress tiles**: long-press any tile, drag to reorder, × to hide, and the floating + brings hidden ones back.

### 改动 / Changed
- 日历默认展开；离开本月时出现复位按钮，只回到今天，不再打开加练（点日历上的今天那格才打开）。缺口卡片改成毛玻璃卡片叠；饮食记录一张七天，翻到旧的时出现复位按钮；「记一笔」换成一个小「+」。
- The calendar opens expanded; away from this month a reset button brings you back without opening anything (tap today's cell for extra practice). The calorie-gap card is a frosted card stack; food records come seven to a card with a reset button when you're looking at older ones; "Log" is now a small +.

## [v1.46a] — 2026-11-13

### 新增 / Added
- 🎯 **主项目标**：目标里的引体换成你自己选的主项。从训练计划的动作里选（打勾就自动记单组最好的一次，训练引擎不会把它换成别的动作，只让次数一直往上加），或者自己写一个（跑步 km、游泳分钟……），手动记。默认还是标准引体，原来的记录不变。
- 🎯 **Main exercise goal**: the pull-up goal becomes a main exercise you choose. Pick a move from your plan (your best ticked set is recorded automatically, and the engine never swaps it for another move, it just keeps adding reps), or name your own (running km, swimming minutes…) and log it by hand. Pull-ups stay the default; nothing changes in your records.
- 🃏 **日历和饮食记录也是毛玻璃卡片叠**：日历左右划换周或月（不再有箭头），右上角「今天」回来；饮食记录一张五天，更早的压在下面。
- 🃏 **The calendar and food records are frosted card stacks too**: swipe the calendar for weeks or months (no more arrows), Today brings you back; food records come five days to a card, older ones underneath.

### 修复 / Fixed
- 之前恢复进度文件时对错动作的训练（反向划船记成引体），打开 app 时自动改回来。
- Sessions an earlier restore put on the wrong moves (rows read as pull-ups) are put right when the app opens.

## [v1.45a] — 2026-11-13

### 新增 / Added
- 📤 **把一天的饮食分享成图片**：饮食记录点开某天，右上角的分享按钮把这天的表格画成一张图，发给朋友。表格加了蔬菜列，食物名太长就折行显示全。
- 📤 **Share a day's food as a picture**: open a day in the food log and the share button at the top turns its table into an image to send to friends. The table gains a veg column, and long food names wrap instead of being cut.
- 🌐 **切换语言不再重新打开页面**：在设定里点简中、繁中或 Eng，面板和页面当场换语言。
- 🌐 **Switching language no longer reloads**: tap 简中, 繁中 or Eng in Settings and the panel and page change on the spot.

### 改动 / Changed
- 可练的训练卡右上角就是「开练」，预告卡同一位置是 ✨；收起的卡片露出前几个动作、往下渐渐淡出。天气效果挪进设定 › 外观。
- Ready training cards have Grind at the top right, previews have ✨ in the same spot; folded cards show the first moves fading out. Weather effects moved under Settings › Appearance.

## [v1.44a] — 2026-11-13

### 新增 / Added
- 💾 **进度文件带上饮食表格链接**，恢复后不用再贴；**不再带高驰授权**，换手机恢复后重新连一次高驰（旧文件里的授权也不再恢复）。
- 💾 **Progress files carry the food table link**, so it's there after a restore; **they no longer carry the COROS sign-in**: connect COROS again on a new phone (sign-ins in older files aren't restored either).
- 📋 **饮食表格的输入框**：右边一个粘贴按钮（剪贴板里有别的字也只取链接），点输入框就全选原来的链接，回车直接拉取；下面一句提醒别把链接告诉别人。
- 📋 **The food table box**: a paste button on its right (takes just the link from whatever's on the clipboard), tapping the box selects the link that's there, Enter pulls; a line below reminds you to keep the link to yourself.

### 修复 / Fixed
- 新手机先选了训练计划再恢复进度文件时，早期训练的数会对到错的动作上（比如反向划船 20 个变成引体 20 个）。现在每次训练按它当时的动作单恢复。之前恢复错的，用同一个进度文件再恢复一次就对了。
- Restoring a progress file on a new phone that had already picked a plan could put early sessions' numbers on the wrong moves (20 inverted rows showing as 20 pull-ups). Each session now restores with the moves it was done with; restoring the same file again puts things right.

## [v1.43a] — 2026-11-13

### 新增 / Added
- 🎆 **庆祝效果搬过来了**：每打一个勾放一支烟花（带爆炸声），做完一个动作彩带加三支烟花，整次练完两边礼炮加一场烟花、最后一支大的；目标圆环每跨过一个新的 2% 放一场烟花；今天的加练每记一组也放一支。设定 › 外观里有「庆祝效果」开关。
- 🎆 **Celebrations are back**: a firework (with a bang) for every tick, confetti and three fireworks for each finished exercise, cannons and a firework show ending in a big one for a finished session, a show for each new 2% step on a goal ring, and one firework per extra set logged today. Settings › Appearance › Celebrations turns them off.
- 🀄 **繁体中文**：设定 › 语言是一行三格：简中、繁中、Eng。繁中用台湾用字，弹窗和确认框也是繁体。
- 🀄 **Traditional Chinese**: Settings › Language is one row of three: 简中, 繁中, Eng. 繁中 uses Taiwan forms, dialogs included.

### 移除 / Removed
- 经典界面（`classic.html`）和它的 29 套主题、Dock 排序、磨损、年度打卡图等都删掉了，只留现在的界面；之前选了经典界面的人打开后直接进现在的界面。数据不受影响，旧进度文件照样能导入。经典界面的代码留在 GitHub 分支 `backup-classic-v1.42a`。
- The classic interface (`classic.html`) with its 29 themes, dock reordering, wear, the year heatmap and the rest is gone; anyone who had picked it now opens the current interface. Data is untouched and old progress files still import. Its code is kept on the GitHub branch `backup-classic-v1.42a`.

## [v1.42a] — 2026-11-13

### 新增 / Added
- 🌧️ **天气**：设定 › 天气里搜任何一个城市，或者点「用我现在的位置」（只在点的时候要一次定位）。屏幕跟着那里现在的天气变：下雨时玻璃上挂着水珠，攒大了才滑下来，沿路带走小水珠、留下一道水痕，同时滑的最多三四颗，不挡字也不挡按钮；下雪飘几片雪；雷雨偶尔闪一下；有雾、阴天有一层淡雾；白天晴天角落一团暖光。效果可以关，也可以试看 15 秒。天气每 20 分钟更新一次，数据来自 Open-Meteo，不用注册。手机设了「减少动态效果」时只画静止的水珠。
- 🌧️ **Weather**: in Settings › Weather, search any city in the world or tap "Use where I am" (location is asked only on that tap). The screen follows that place's current weather: in rain, drops sit on the glass, grow, then slide down, picking up smaller drops and leaving a thin wet trail, never more than three or four at a time so text and buttons stay clear; a few flakes in snow; a faint flash now and then in a thunderstorm; a soft haze in fog or overcast; a warm glow in one corner on a clear day. The effect can be turned off or previewed for 15 s. Weather refreshes every 20 minutes, from Open-Meteo (no sign-up). With "reduce motion" on, the drops stay still.

## [v1.41a] — 2026-11-13

### 新增 / Added
- 🗂️ **训练计划预设**：设定 › 训练计划里选：骑行者 AB（引体 + 俯卧撑，就是原来那套）、全身 1 分、上下肢 AB、推 / 拉 / 腿 3 分；最多三种训练日，每天的名字可以改。换计划后接下来的训练从新计划的动作开始排，练过的同名动作的成绩照样用来定次数；练过的记录不动。新用户填完欢迎页接着选计划。新增深蹲、分腿蹲、保加利亚分腿蹲、臀桥、单腿臀桥、派克俯卧撑的动作阶梯。
  **Training-plan presets**: Settings › Training plan offers Cyclist AB (pull-ups + push-ups, the plan so far), Full body, Upper / lower AB and Push / pull / legs; up to three training days, each renamable. After a switch, upcoming sessions start from the new plan's moves while results on the same moves still set the numbers; past records stay. New users pick a plan right after the welcome. New ladders: squats → split squats → Bulgarian split squats, glute bridges → single-leg, pike push-ups → feet-up pike.

### 改进 / Changed
- G 积分商场只在设定里（显示余额），进展页不再放 G 的小标签；商场里预留「大家写的训练计划」，即将上线。
  The G shop lives only in Settings (with the balance); the Progress card drops its G badge. The shop has a slot for plans written by users, coming soon.
- 进度文件里第三种训练日用 `t` 开头的键；旧文件照常导入。
  Progress files key the third training day with `t`; older files import as before.

---

## [v1.40a] — 2026-11-13

### 新增 / Added
- 📅 **日历点某天**：新界面的日历（本周一行或整月）点一天，弹出那天完成的训练（每个动作每组做了多少）、当天的饮食和体重腰围。训练旁边点「修改」就能改每组的次数、补打或取消勾，改完引擎按新记录重新排后面的训练。
  **Tap a calendar day**: in the new interface, tapping a day (week row or month) shows that day's finished sessions (reps per set), food and body numbers. Edit next to a session changes reps and ticks per set; when you're done the engine replans from the corrected record.
- 💪 **加练**：同一个面板里记加练：引体向上、俯卧撑、深蹲、平板支撑、悬吊，或者自己起名字的动作（按个数或按秒）；调好数点「记一组」，点已记的组可以撤销。有训练的那天记进那次训练，没训练的那天单独存，和经典界面一样。练完的总结卡上也有「加练」。
  **Extra practice**: the same panel logs extras: pull-ups, push-ups, squats, plank, dead hang, or a move you name (reps or seconds); set the number and tap Log a set, tap a logged set to undo it. On a training day they go into that session, otherwise into the day, as on the classic page. The finish card has Extra practice too.

---

## [v1.39a] — 2026-11-13

### 新增 / Added
- ⌚ **高驰搬进新界面**：点顶栏的同步小圆点就同步（没连过就弹出连接），同步时小圆点在转，今天同步过是绿色；高驰登录回来直接回到新界面；打开推拉机时，连着高驰且上次同步超过 2 小时，就在后台悄悄同步一次。进展页睡眠、HRV、静息心率的「从高驰同步」也在新界面里完成。头像 › 备份进度与高驰里可以连接、登出（保留数据或清除同步来的数据）。新界面里已经没有要跳到经典界面的地方了。
  **COROS in the new interface**: tap the sync dot at the top to sync (or connect, the first time); it turns while syncing and is green once synced today. The COROS sign-in returns to the new interface, and opening track-TOR with a connected watch syncs quietly when the last sync is over two hours old. Sync from COROS on the sleep, HRV and resting-HR panels works in place; Backup & COROS under the avatar connects and signs out (keeping or deleting synced data). Nothing in the new interface opens the classic page any more.

---

## [v1.38a] — 2026-11-13

### 新增 / Added
- ⚙️ **设定搬进新界面**：头像 › 更多里的个人资料、目标、备份进度、饮食表格、图表和同步（含手表热量开关）都在新界面里打开，不再跳到经典界面；进展页的目标圆环点了直接设目标。关掉同步的睡眠、HRV、静息心率不再在进展页显示。
  **Settings move into the new interface**: Profile, Goals, Backup, Food table and Charts & sync (with the watch-calories switch) under the avatar › More open in place instead of the classic interface; the Progress goal rings open the goals. Sleep, HRV and resting HR hide from Progress when their sync is off.
- 💾 **新界面里备份和恢复**：保存进度文件（iPhone 走系统分享里的「存储到文件」），选进度文件恢复，先显示里面有什么再确认；和经典界面的进度文件互通。每 5 天提醒一次备份。
  **Backup and restore in the new interface**: save a progress file (on iPhone through the share sheet's Save to Files) or pick one to restore, with a summary before you confirm; files are the same as the classic page's. A reminder every 5 days.
- 👋 **欢迎页在新界面**：第一次打开就在新界面填资料和目标，都能留空。
  **The welcome sheet in the new interface**: a first visit fills in profile and goals right here, all optional.

### 改进 / Changed
- 进度文件的打包挪到 `js/backupcore.js`，两个界面共用；格式没变。
  Progress-file packing moves to `js/backupcore.js`, shared by both interfaces; the format is unchanged.

---

## [v1.37a] — 2026-11-13

### 新增 / Added
- 🧠 **训练引擎**：不靠 AI，App 自己排训练。每类训练（推、拉）看你前 3 次的做组表现，排下 2 次：每组都做到 10 个（核心动作 15 个），就换动作阶梯上更难的一级（例如钻石俯卧撑 → 弓箭手俯卧撑）或改成慢速 3-1-1，再不行加一组；上次全部达标就加次数，起点按你实际做到的最少那组算，进步快的人跟得上；连着没达标就减次数或退一级；后面几组掉得太多就先保持；连续两次多个动作没达标，下一次减量。每个动作 2–4 组，每次 5–12 组，超了先减支撑和核心，引体最后减。每练完一次重新排；开练过（打过勾或改过数）的那次不动。训练卡上「按你前 3 次调整 · 为什么」打开每个动作的安排和理由，第二次标「预告」。取代原来固定的 20 天推拉计划，练过的记录照常保留。
  **Training engine**: the app plans training itself, no AI. Each kind (push, pull) looks at your last 3 sessions to plan the next 2: every set at 10 reps (15 for core moves) moves you up the exercise ladder (e.g. diamond → archer push-ups) or to a slow 3-1-1 tempo, then adds a set; every set on target adds reps, starting from your weakest set so fast progress keeps up; missing twice eases off or steps back; a big drop-off over the sets holds; two rough sessions in a row bring a lighter one. 2–4 sets a move and 5–12 a session, trimming holds and core first and pull-ups last. It replans after every session and leaves a started session alone. "Tuned to your last 3 · why" on the training card shows each move's plan and reason, with the second session marked as a preview. It replaces the fixed 20-day programme; past records stay.
- 🙂 **每个动作练完问感觉**：轻松、刚好、很难，可以跳过；引擎优先用它判断。
  **How did that feel?** after each move: easy, right or hard, skippable; the engine weighs it first.
- 🌐 **新界面英文版**：头像 › 语言切换中文和 English。英文用户不再被转到经典界面。
  **The new interface in English**: switch under the avatar › Language. English users are no longer sent to the classic interface.

### 改进 / Changed
- 积分改名「G」（Grind），「开始」改成「开练」（Grind）。
  Points are now called G (for Grind); Start is now 开练 / Grind.
- 饮食页缺口卡片高度固定，切换天数时柱子在固定高度里缩放，卡片不再跳；下面的小点更明显，暗色下也看得清。
  The Diet gap card keeps a fixed height: bars scale inside it when the period changes; the dots below are clearer, also in dark.
- 进展页图表面板里的涨跌跟着选的天数走（14、30、90 天或全部）。
  The change shown in a Progress chart panel follows the period you pick (14, 30, 90 days or all).
- 进度文件追加 `pe` 字段，保存引擎排的动作和每个动作的感觉；旧进度文件照常导入。
  Progress files gain a `pe` field holding the engine's exercises and how each felt; older files import as before.

---

## [v1.36a] — 2026-11-13

### 新增 / Added
- 🔄 **新界面里同步饮食表格**：打开饮食页时自动拉一次表格（半分钟内不重复），想立刻拉就把饮食页往下拉。拉取时顶栏的同步小圆点在转。
  **Food table sync in the new interface**: opening Diet pulls the table quietly (not again within half a minute); pull the page down to pull it now. The header's sync dot turns while it runs.
- 👆 **左右滑切换统计天数**：饮食页的缺口卡片左右滑，在过去 7、14、30 天和有记录以来之间切换，下面的小点表示在哪一档，也可以点；大数字像翻牌一样翻过去，柱子跟着换（有记录以来按周画）。14 天以上的脂肪克数前面按体重对账写「约」「激进估计」或「保守估计」。
  **Swipe to change the period**: swipe the Diet gap card to step through the last 7, 14, 30 days and since the first log; the dots below show which (and can be tapped), the figure turns over like a split-flap board and the bars follow (by week since the first log). Over 14 days the grams of fat read "about", "aggressive estimate" or "conservative estimate" after the check against weight.

---

## [v1.35a] — 2026-11-13

### 新增 / Added
- 🪙 **推拉币**：力量、减脂、腰围有真实进步就拿币。练完一次训练 10；一周练够 3 天 30（连着几周每周多 5，最多 60）；训练里打勾的引体单组每创一个新高 50；每减 0.5 kg 脂肪 50（估算和 7 日均体重变化取小的，防虚高）；腰围比第一次每少 1 cm 50；计划完成 10、20、40 次 100、200、400；每达成一个自己设的目标 500。币全部从记录里算出来，不另存，换手机恢复进度文件就回来。进展页目标卡右上角是余额，点开看每一项拿了多少、离下一档还差多少；练完的总结卡上显示这次拿了多少。
  **Push-pull coins**: real progress in strength, fat loss and waist earns coins. 10 per finished session; 30 for a week with 3 training days (5 more for each week in a row, up to 60); 50 for each new best strict pull-up set ticked in training; 50 per 0.5 kg of fat (the smaller of the estimate and the 7-day average weight change, so it can't run ahead); 50 per cm off the waist since the first record; 100, 200 and 400 at 10, 20 and 40 sessions; 500 for each goal you set and reach. Coins are worked out from the records, not stored, so restoring a progress file brings them back. The balance sits on the Goals card on Progress; open it to see what each item has paid and how far the next step is; the finish card shows what the session earned.
- 🛍️ **主题商店**（设定 › 外观，或推拉币面板里）：像素 RPG 和 Low poly 小镇两个主题，各 2,000 币，即将上线；亮、暗两套永远免费。
  **Theme shop** (Settings › Appearance, or the coins panel): Pixel RPG and Low-poly town, 2,000 coins each, coming soon; light and dark stay free.

---

## [v1.34a] — 2026-11-13

### 新增 / Added
- 🍽️ **新界面里直接记饮食和身体数据**：饮食页的「记一笔」、每天明细里的「编辑这天」、进展页引体体重腰围的「记一笔」不再跳到经典界面，弹出的面板换成新界面的样子，存完当场刷新。
  **Log food and body measures in the new interface**: Log on the Diet page, Edit this day in a day's details, and Log on the pull-up, weight and waist cards no longer open the classic interface; the editors take the new look and the page refreshes as soon as you save.

### 移除 / Removed
- 年轮试验页留在手机里的记录和原型留下的几个设置，打开推拉机时自动清掉。
  The Rings experiment's log and the prototypes' leftover settings are cleared from the phone on the next open.

---

## [v1.33a] — 2026-11-13

### 新增 / Added
- ✨ **新界面成为默认**：打开推拉机就是新设计的界面（原型 P1）：训练、饮食、进展三个标签；训练首页是下一次训练的大卡片加「开始」，日历默认一周、可展开整月；专注训练模式一次一个动作，拇指位大勾、组间自动倒计时、按秒计的动作自动计时，打过的勾点一下能撤销，所有勾和完成都直接记进训练记录；饮食首页是今天的缺口和蛋白质圆环；进展是目标圆环和指标卡片。还没搬过来的功能（记饮食、记体重腰围引体、高驰同步、个人资料、目标、备份、饮食表格、图表设定）点了会打开经典界面的对应位置，左上角有「返回」。
  **The new interface is now the default**: track-TOR opens in the new design (prototype P1) with Train, Diet and Progress tabs; the next session as a large card with Start, a one-week calendar that opens to the month; a focus mode with one exercise at a time, a thumb-sized tick, automatic rest countdowns and timers for timed holds, a tap on a done set to undo it, and every tick and finish saved to the training records; today's gap and a protein ring on Diet; goal rings and metric cards on Progress. What hasn't moved over yet (logging food and body measures, COROS sync, profile, goals, backup, the food table, chart settings) opens the classic interface at that spot, with Back at the top left.
- 🎨 **经典界面保留**：原来的界面和 29 套主题在头像 →「经典界面」，选了以后打开就是经典界面；经典界面「设定 › 主题」里的「换回新界面」回来。英文用户默认进经典界面（新界面暂时只有中文）。
  **The classic interface stays**: the original interface and its 29 themes are under avatar → Classic interface, which then opens by default; Switch to the new interface in its Settings › Theme comes back. English users open the classic interface by default, as the new one is Chinese only for now.

### 移除 / Removed
- 试验页「年轮」和好玩版原型 P2「赛段」。
  The Rings experiment and the fun prototype P2 (Stages).

---

## [v1.32a] — 2026-11-13

### 新增 / Added
- ⌚ **手表热量可以全算**：「设定 › 图表和同步设定」新增「手表热量」开关，打折（默认：日常活动按步数封顶、运动记录 × 0.7、低强度运动 × 0.5、有功率计的骑行全算）或全算（手表报多少算多少）。只改估算的消耗、热量缺口和减脂，同步来的数字不变；「i」里说明两种算法。长按饮食页「摄入与消耗」里的热量缺口小面板直接跳到这个开关。
  **Watch calories can count in full**: a new Watch calories switch in Settings › Charts & sync, discounted (the default: everyday movement capped by steps, logged workouts × 0.7, low-intensity ones × 0.5, power-meter rides in full) or in full (every kcal the watch reports). Only the estimated burn, calorie gap and fat loss change; synced numbers stay as they are. The i explains both. Holding the calorie-gap tile on the Diet page jumps straight to this switch.
- ⚖️ **脂肪对账**：统计 14 天以上时，缺口面板的脂肪克数和同期 7 日均体重变化对一下：差 15% 以内写「约」，估算多 15% 以上写「激进估计」，少 15% 以上写「保守估计」；算法写在「i」里。
  **Fat cross-check**: over 14 days or more, the gap tile's grams of fat are checked against the 7-day average weight over the same days: within 15% reads "about", more than 15% above "aggressive estimate", more than 15% below "conservative estimate"; the i explains it.
- 🧹 **每天的饮食卡片更干净**：表格下面不再列「手表活动 → 计入 · 体重」那行小字；消耗、缺口随开关变。
  **Cleaner daily food cards**: the small "watch activity → counted · weight" line under the table is gone; burn and gap follow the switch.

---

## [v1.31a] — 2026-11-10

### 新增 / Added
- 🧭 **底部 Dock，五个标签**：训练、饮食、身体、目标、设定挪到屏幕底部，大屏手机拇指够得着。中间那格最大、写着名字，是首页，打开推拉机就停在这里。长按一个标签拿起来，左右拖到别的位置松手，像 macOS 的 Dock；顺序会记住。
  A dock at the bottom with five tabs: Train, Diet, Body, Goals and Settings sit along the bottom edge, within thumb reach on a big phone. The middle slot is the biggest, shows its name and is the home page the app opens on. Hold a tab to pick it up and drag it to a new place, like the macOS Dock; the order is remembered.
- 🫀 **身体仪表盘**：「数据」标签把引体、体重、腰围和睡眠、HRV、静息心率放在一页。关掉过的图，在最下面有一个带 + 的圆形按钮，点开就能加回来。
  Body dashboard: the Body tab puts the year of training, pull-ups, weight, waist, sleep, HRV and resting HR on one page. Charts you switched off can be added back from a round + at the bottom.
- 🎯 **目标标签**：目标卡和目标设定有了自己的标签。长按一个目标打开它的小面板：改目标、手动记录（引体、腰围、体重）、是否在面板显示。没显示的目标，卡片最下面有带 + 的圆形按钮加回来。隐私模式下，减脂显示热量缺口（kcal）而不是脂肪公斤数。
  Goals tab: the goal card and goal settings have their own tab. Hold a goal for its sheet: the goal, a manual record (pull-ups, waist, weight) and whether it shows on the panel. Goals not on the panel come back from a round + at the bottom. In privacy view, fat loss shows the calorie gap in kcal instead of kilograms of fat.
- 📅 **日历手势**：长按练过的日子，确认后就能修改那天的记录；过去日子的备注随时能改，不用另开面板。长按今天那一格打开今天的加练。在月份大字上左右滑动换月。
  Calendar gestures: hold a trained day and confirm to edit that day's records; notes on past days can be edited at any time without a separate panel. Hold today's square for today's extra practice. Swipe the month name left or right to change month.
- 💪🏼 **长按「练」**：滚到现在能练的两次训练（下一次推、下一次拉），卡片边上有一圈暗暗的光跑两圈。
  Hold Train: the page scrolls to the two sessions you can train now (the next push and the next pull day) and a dim ring of light runs round each card twice.
- 🟦 **扁平主题**：海军蓝底、石板蓝面板，没有阴影，大块青绿、粉红、天蓝、琥珀；目标是一圈进度环，今天是粉红实心圆。
  Flat theme: navy page and slate panels with no shadows, solid teal, pink, sky and amber blocks; goals are progress rings and today is a pink dot.

- 📌 **目标图钉**：目标卡右下角的图钉按下后，目标卡固定在顶端，除了设定以外每个标签都看得到。
  Goals pin: press the pin on the goals card and it stays at the top of every tab except Settings.
- 🔘 **图表的范围和均线各一个按钮**：点一下换（7、14、30、60、90 天、全部；均线 7、14、30），长按回到 14 天、均线 14。图表默认也改成 14 天 + 均线 14。
  One button each for a chart's range and moving average: tap to step (7, 14, 30, 60, 90 days, all; MA 7, 14, 30), hold to go back to 14 days and MA14, which are now the defaults.

### 修复 / Fixed
- 饮食表格里只填了一行「当日合计」的日子（事后回填）现在能同步了，原来合计行一律跳过；「备注：」开头的行变成这一天的备注，不再当成一样食物。
  Days entered in the food table as a single "daily total" row now sync (total rows used to be skipped always); a row starting with "备注：" / "Note:" becomes the day's note instead of a food.
- 主题的背景图改过以后，手机上不再一直显示旧图；每次更新也不再把上一版的脚本和样式留在手机缓存里越积越多。
  Theme pictures that were redrawn no longer stay stale on the phone, and old copies of scripts and styles are dropped from the offline cache on each update instead of piling up.
- 长按「练」或「今天」时手指滑开，不再误触发。
  Sliding the finger away while holding Train or Today no longer triggers the hold.
- 图表的范围和均线按钮有了切换范围的点按声；给某天写备注时，日历上的标记用和平时一样的画法更新。
  The range and MA buttons play the range sound; typing a day note updates that day's calendar mark the same way the calendar draws it.
- 同步高驰时每类数据只写一次存储（原来每一天写一次）；不在「数据」页时不再白画六张图表。
  A COROS sync writes storage once per kind of data instead of once per day; charts are no longer drawn while the Data tab is hidden.
- 有功率计的骑行热量不再打九折，按高驰给的数全算（功率是实测的）。
  Rides measured by a power meter now count in full instead of at 0.9: the work is measured, not estimated.
- 最大引体数不再被随手的加练拉低：取最近一次手动记录的数，和最近 3 个拉练日里单组最多的引体数，哪个大算哪个。其他日子加练的引体不算。
  Max pull-ups is no longer dragged down by casual extra sets: it is the larger of the latest number logged by hand and the best single set in the three most recent pull days; pull-ups added as extra practice on other days don't count.

### 改进 / Changed
- 「身体」标签改叫「数据」，图标换成折线图；「一年打卡」默认收起，从页面底部的 + 加回来。
  The Body tab is now Data with a chart icon; the year of training panel starts hidden and comes back from the + at the bottom.
- 图表上的手动记录和同步按钮跟当前主题的饮食同步按钮一个样；同步按钮带指示灯。
  The edit and sync buttons on charts match the look's food sync button; sync buttons carry the lamp.
- 右上角的全屏按钮去掉了。
  The fullscreen button is gone.

## [v1.30i] — 2026-11-10

i 代表 impeccable：按一次界面审查（启发式评分、检测器扫描、多主题截图）改的一版。想退回改动前，可以用仓库里的 `v1.30a` 分支。
i for impeccable: a pass driven by an interface review (heuristic scoring, a detector scan and screenshots across the themes). The `v1.30a` branch keeps the version from before it.

### 改进 / Changed
- 🎯 **目标卡变紧凑**：四个目标排成两列，每格只有图标、名字、数值、百分比和一根细进度条；起点和目标数在点图标打开的目标面板里。没设目标的那格仍显示「设目标」。
  Compact goals: the four goals sit in two columns, each with its icon, name, value, percent and a slim bar; start and goal figures live in the goal panel behind the icon. A goal without a target still shows "Set goal".
- 🏁 **「完成训练」是整宽按钮**：训练卡最下面的磁盘图标换成推、拉颜色的整宽按钮「🏁 完成 推练 D3」，和保存备注分开。
  Finishing is a full-width button: the disk icon at the bottom of a session is now a full-width, push- or pull-coloured "Finish Push D3" button, no longer the same as saving a note.
- 👍 **组间更好按**：打勾框和加减按钮放大到 44px 左右；每组那行不再重复动作名，只写单位和第几组。
  Easier between sets: the tick box and the − / + buttons are about 44 px; each set row no longer repeats the exercise name.
- ⬆️ **回到顶部按钮滚过一屏才出现**，不再挡住第一屏和「加一组」。
  Back to top only appears after a screen of scrolling, so it no longer covers the first screen.
- 📌 **标签栏所有主题都钉在顶部**；展开的面板箭头在所有主题里都朝上（玩具、Interior 之前朝下）。
  The tab bar stays pinned in every theme, and an open fold's chevron points up in every theme (toy and Interior pointed down).
- 🔍 **对比度**：默认主题「练」按钮的火焰色调深，白字更清楚；饮食「缺口」小标签、未解锁训练卡的字、深色主题目标进度条底槽都更看得清。
  Contrast: the default Train button's flame colours are deeper so the white label reads; the diet gap pill, locked session text and the dark theme's goal-bar groove are easier to see.

### 修复 / Fixed
- 机械主题的同步推杆在其他主题里也显示出来了，现在只在机械主题里出现。
  The machine looks' sync lever showed in every theme; it now appears only in the machine looks.
- 过去的日子没有加练时，不再显示一个空的「加练」标题。
  Past days without extra practice no longer show an empty Extra practice heading.
- 欢迎页把「资料 › 个人资料」写成了「数据 › 个人资料」。
  The welcome screen pointed to the profile under the wrong tab name.

## [v1.30a] — 2026-11-08

### 新增 / Added
试穿阶段：下面的主题都是试验，以后会删掉不合适的；这段时间只改外观，版本号停在 v1.30a。
Trying-on phase: the themes below are experiments and the ones that don't fit will be removed later; while it lasts only the look changes and the version stays at v1.30a.

- 🧸 **玩具主题**：右上角主题按钮现在在浅色、深色、玩具三套之间切换，图标显示下一个主题。玩具主题像塑料玩具：米色点点底，按钮是凸起的塑料键，按下去会下沉、松手弹回来；打勾框也是按键，打完变绿；选中的标签是一块红色塑料片，点别的标签会滑过去；日历里的训练日像塑料钉。只换外观，数据还是同一份。
  Toy theme: the theme button now cycles light, dark and toy, and shows the theme it switches to. Toy looks like moulded plastic: a dotted cream background, buttons are raised keys that sink when pressed and spring back, tick boxes are keys that turn green, the selected tab is a red plastic piece that slides to the tab you tap, and training days on the calendar look like plastic pegs. Only the look changes; the data stays the same.
- 🎨 **六套主题，点调色盘选**：右上角的主题按钮换成调色盘，点开是一排色板：浅色、深色、玩具、夜间玩具、夜光玩具、牛仔。夜间玩具是同一套塑料的深色版；夜光玩具是深蓝底配荧光绿、粉、青，彩色塑料会发光，适合晚上在外训练；牛仔是奶油底配帽子棕、牛仔蓝和衬衫黄，底纹是木板线。
  Six themes, picked from a palette: the theme button is now a palette that opens a row of swatches: Light, Dark, Toy, Toy night, Toy glow and Cowboy. Toy night is the same plastic in the dark; Toy glow is glow-in-the-dark plastic (lime, pink and cyan that give off light on navy) for training outside at night; Cowboy is cream with hat brown, denim blue and shirt yellow on plank lines.
- 🔊 **玩具主题有塑料声**：玩具一族的主题里，切换标签是塑料片滑入卡槽的声音，其他按钮是塑料按键声，保存是两块积木咔哒扣上。「资料 › 音效」里也能单独选这三个声音；自己选过的声音照旧。
  Plastic sounds for the toy themes: switching tabs sounds like a piece sliding into its slot, other buttons clack like plastic keys, and saving snaps like two bricks. The three sounds can also be picked in Profile › Sound effects; sounds you picked yourself stay.
- 🟩 **一年打卡热力图**：「图表 › 力量」最上面，最近 53 周每天一格，当天打勾的组越多颜色越深，标题旁是打卡天数。可以横向滑动，打开时停在最近几周。
  Year of training heatmap: at the top of Charts › Strength, one square per day for the last 53 weeks, darker the more sets you ticked, with the number of training days beside the title. It scrolls sideways and opens on the latest weeks.
- 🔢 **数字会滚动**：目标百分比、热量缺口和打卡天数变化时滚到新数字，打开时从 0 数上来。玩具主题里提示条会弹出来，目标进度条带回弹。
  Numbers roll: goal percentages, the calorie gap and the training-day count roll to their new value and count up from 0 when they first show. In the toy themes, toasts pop up and goal bars fill with a bounce.
- 🎨 **十二套主题，四种风格**：参考 Ovio 的四种风格全部做了。极简：白底细线、黑色胶囊标签。手作：奶油纸、胶带、柔和叠影，提示条像一张便签。玩具：原版、夜间、赛博、牛仔、霓虹五种配色。复古终端：像素字体、字会发光、扫描线，标签块一格一格跳过去，有绿屏、赛博、雨夜琥珀三种配色。
  Twelve themes in four looks: all four of Ovio's looks are in. Minimal: white, thin rules, a black pill on the tab. Craft: cream paper, tape and soft shadows, and toasts look like a sticky note. Toy: original, night, cyber, cowboy and neon palettes. Retro terminal: a pixel font that glows, scanlines and a tab block that jumps in steps, in phosphor green, cyber and rain-amber palettes.
- 🖌️ **主题按钮点一下换、长按选**：右上角主题按钮点一下换到下一个主题，提示条显示名字；长按打开「资料 › 主题」面板，每个主题一张预览小卡，点一下就换。
  Theme button: tap for the next theme (a toast names it); hold it to open Profile › Theme, where every theme has a preview tile.
- 🔊 **每种风格有自己的点按声**：复古是八位哔哔、保存是金币；手作是翻页和纸张轻拍、保存是盖章；极简是轻点；玩具是塑料声。自己选过的声音照旧。
  Each look has its own tap sounds: 8-bit blips with a coin on save for retro, page flips and paper taps with a stamp on save for craft, a soft click for minimal, plastic for toy. Sounds you picked yourself stay.

### 修复 / Fixed
- 手表整天心率偏高的日子（比如 11 月 9 日：5,377 步，运动以外却记了 958 kcal），日常活动被全额算进消耗，缺口虚大。现在日常活动最多按步数估算值的 1.5 倍再加 120 kcal 计入，超出的不算，日卡上会写「按步数封顶」；正常的日子不受影响。
  On days the watch reads a raised heart rate all day (e.g. 9 November: 5,377 steps but 958 kcal outside workouts), everyday movement counted in full and inflated the deficit. Everyday movement now counts up to 1.5 times what the steps account for plus 120 kcal; the day card says when it was capped. Normal days are unaffected.

---

## [v1.29a] — 2026-11-06

### 变更 / Changed
- 🔥 **低强度运动折得更多**：健走、家务等自定义活动、瑜伽这类低强度运动的手表热量改按 × 0.5 计（原来 × 0.7）。高驰的热量在这类活动里靠心率估，心率只比静息高一点时最容易高估。力量和有氧仍是 × 0.7，有功率计的骑行 × 0.9，日常活动全算。高驰的活动热量本来就不含基础代谢，所以不用再扣。同步一次后，最近 60 天按新规则重算。
  Low-intensity workouts count for less: walks, housework and other custom activities, and yoga now count at × 0.5 of their watch calories (was × 0.7). COROS estimates these from heart rate, which runs high when heart rate is barely above resting. Strength and cardio stay at × 0.7, power-meter rides at × 0.9, everyday movement in full. COROS active calories already leave out resting metabolism, so nothing more is subtracted. After one sync, the last 60 days are recalculated.

### 修复 / Fixed
- 高驰的运动记录在网页里有时是以转义文本传回来的，旧的解析只认出一条，其余日子都当成「没有运动」，运动热量被全额计入（× 0.7、× 0.5 实际没生效）。现在两种格式都能读，同步一次后最近 60 天重算。
  COROS workout records sometimes reach the browser as escaped text; the old parser then found only one record and treated every other day as having no workouts, so workout calories counted in full (the × 0.7 and × 0.5 never applied). Both forms are read now; one sync recalculates the last 60 days.
- 同步时如果读不到运动记录，当天全天热量又变了，不再沿用旧的运动拆分（会把新的运动当成日常活动全额计入、消耗偏高），改为按「运动未知」× 0.7 计。饮食记录每天的卡片上显示手表全天热量、其中运动多少、实际计入多少。
  If workouts can't be read during a sync and the day's total has changed, the old workout split is no longer kept (it counted new workouts as everyday movement at full value, inflating the burn); the day counts as "workouts unknown" at × 0.7. Each day card under Food logs shows the watch total, the workout part and what is counted.

---

## [v1.28a] — 2026-11-05

### 变更 / Changed
- 💾 **保存都用磁盘图标**：日历里每一天的加练面板加了磁盘图标的保存按钮，按了就收起；训练卡片里的「完成并记录」和修改后的「保存」也换成同一个磁盘图标。
  Save is a disk icon everywhere: each calendar day's extra-practice panel has a disk save button that closes it, and a session's "Finish & log" and the save after editing use the same icon.
- 🔒 **今天随便加，过去的要先点「修改记录」**：今天结束（午夜）之前，今天的加练怎么改、保存几次都不算修改记录。过去日子的加练和备注默认只读，点「修改记录」确认后才能改，和已完成的训练一样。今天完成的训练，里面的加练到午夜前也能直接加。
  Add freely today, edit the past on purpose: until midnight, changing and saving today's extra practice never counts as editing a record. Extra practice and notes on past days are read-only until you tap Edit record and confirm, like finished sessions. Extras inside a session finished today stay open until midnight too.

---

## [v1.27a] — 2026-11-05

### 新增 / Added
- 📝 日历里每一天的加练下面多了备注栏，可以写在哪练、用了多重的器械等。只写了备注的日子，日历上也会标出来；备注会存进进度文件。
  Each day on the calendar now has a notes box under its extra practice, for where you trained, the weight on the machine and so on. A day with only a note is marked on the calendar too, and notes go into the progress file.

---

## [v1.26a] — 2026-11-05

### 新增 / Added
- 📅 **训练日历**：训练页最上面是月历，练过的日子标上推练（橙）和拉练（蓝）的小圆点，只有加练的日子标一个空心圈。点哪天就在日历下面展开那天：当天完成的训练，加上当天的加练。下面只留接下来 5 次没练的训练，页面短了很多。
  Training calendar: the Train tab opens with a month calendar. Trained days carry push (orange) and pull (blue) dots, and days with only extra practice a hollow ring. Tap a day to open it below: the sessions finished that day plus that day's extra practice. Only the next five unfinished sessions are listed below, so the page is much shorter.
- 🏨 **哪天都能加练**：点今天（或之前任何一天），可以直接记加练，不用挂在某次训练下面。比如出差时酒店有高位下拉，就记一个「高位下拉」。引体加练照样算进引体趋势和目标，进度文件也会带上。
  Extra practice on any day: tap today (or any earlier day) to log extra practice without tying it to a session, say lat pulldowns on a hotel machine. Pull-up extras still count toward the pull-up trend and goal, and the progress file carries them.

---

## [v1.25a] — 2026-11-05

### 新增 / Added
- 🔄 **单独同步一张图**：「健康」里的睡眠、HRV、静息心率图，标题右边各有一个同步按钮，只从高驰拉这一项，比整体同步快。标题左边加了和同步设定里一样的图标。
  Sync one chart: the sleep, HRV and resting HR charts under Health each have a sync button beside the title that pulls only that data from COROS, faster than a full sync. Each title also gets the same icon as in the sync settings.

---

## [v1.24a] — 2026-11-05

### 变更 / Changed
- 🔥 **消化耗能按营养素算**：估算总消耗里的消化耗能，从「摄入 × 9%」改成蛋白质热量 × 25%、碳水 × 8%、脂肪 × 2%。蛋白质吃得多的日子，消耗会算得高一些，更接近实际；没记营养素的日子仍按 9%。
  Digestion burn now follows the nutrients: 25% of protein calories, 8% of carbs and 2% of fat, instead of 9% of all intake. High-protein days count a little more burn, closer to reality; days without nutrients still use 9%.
- 🥩 蛋白质的浅色带改叫「增肌够用区间」（体重 × 1.6 到 2.2 g）。超过上沿不再标成警告：减脂期间多吃蛋白质更顶饱、消化耗能高、更保肌肉。点只分两种：实心是吃够了，空心是没吃够。
  The protein band is now the muscle-building band (body weight × 1.6 to 2.2 g). Going above it is no longer flagged: while cutting, more protein keeps you fuller, costs more to digest and protects muscle. Dots are now just filled (enough) or hollow (short).

---

## [v1.23a] — 2026-11-05

### 新增 / Added
- 🥩 **蛋白质吃够了没**：「摄入与消耗」图右边加了蛋白质轴（g），画出每天记下的蛋白质和合适区间（体重 × 1.6 到 2.2 g，浅色带）。实心点在区间内，空心点是没吃够，带圈的点是超过上限；点图上某一天会显示吃了多少、还差或超出多少。
  Did you eat enough protein? The Intake vs burn chart has a protein axis on the right (grams), with each day's logged protein and the useful range (body weight × 1.6 to 2.2 g, a shaded band). A filled dot is inside the range, a hollow one is short, a ringed one is above the top; tap a day to see how much you had and how far off you were.

---

## [v1.22a] — 2026-11-03

### 变更 / Changed
- 🔄 **饮食同步不用再找**：存了表格链接的话，每次打开「饮食」页都会在后台拉取一次，进度动画直接显示在「饮食」标签上（半分钟内重复点不会重复拉）。
  Diet syncs without digging: with a sheet link saved, opening the Diet view pulls it in the background, with the progress fill on the Diet tab itself (tapping again within half a minute doesn't pull twice).
- 「每日记录」改名「饮食记录」，饮食页顶部的「饮食账本」标题和说明去掉了。「饮食记录」旁现在有两个图标：添加图标直接打开手动记录窗口；新的同步图标一按就拉取，同时打开「线上数据」面板。折起面板就关上。
  "Daily logs" is now "Food logs", and the Diet Ledger heading and note at the top of the Diet view are gone. Two icons sit beside Food logs: the add icon opens the manual food log straight away, and the new sync icon pulls at once and opens the Online table panel. Fold the panel to close it.

- 🔊 **音效自己配**：「资料」里新增「音效」（喇叭图标），给每种点击选声音：打勾、整天练完、烟花、切换标签、展开面板、保存、删除、同步开始/完成/失败等。选的时候就能试听，「恢复默认音效」一键还原。新增十几种声音，包括揉纸、剑气、拔剑、重拳、蓄力、金币、升级、号角、八音盒、星光等短旋律。另外加入开源的 ZzFX 音效 52 个（拾取、强化、跳跃、射击、短哔、击中、爆炸、音符各 6 个，加 4 个官方示例），以及经典 8-bit 音效生成器 jsfxr 的 54 个（金币、激光、爆破、升级、受击、弹跳、选择、合成音、点击各 6 个）。全部是手机现场合成，不用下载文件。
  Pick your own sounds: Profile has a new Sound effects panel (speaker icon) to choose a sound for every kind of tap, from ticking a set, finishing the day and fireworks to switching tabs, folding panels, saving, deleting and sync start/done/failed. You hear each one as you choose, and Reset sounds restores the defaults. More than a dozen new sounds, including crumple, sword slash, unsheathe, punch, power-up, coin, level-up, fanfare, music box and sparkle. Plus 52 open-source ZzFX sounds (six each of pickup, power-up, jump, shoot, blip, hit, explosion and note, and four official samples), and 54 from the classic 8-bit generator jsfxr (six each of coin, laser, blast, power-up, hurt, bounce, select, synth and click). All are synthesised on the phone, with nothing to download.

---

## [v1.21a] — 2026-11-03

### 变更 / Changed
- 🧭 **页面结构重排**：一级标签改成「训练 / 图表 / 资料」。「图表」下分三页：饮食、健康（睡眠、HRV、静息心率）、力量（引体、体重、腰围，都是自己填的身体数据）。标签图标统一换成简约线条风格。「资料」（人头加奖杯图标）里是个人资料、目标、备份进度、全部记录、要点，以及新的「图表和同步设定」。原来顶部的备份快捷按钮由「资料」标签取代。上次停在旧图表页的，会打开「健康」。
  The app is reorganised. The top tabs are Train / Charts / Profile. Charts has three views: Diet, Health (sleep, HRV, resting HR) and Strength (pull-ups, weight and waist, the body numbers you log yourself). Tab icons now share one simple line style. Profile (a person-and-trophy icon) holds your profile, goals, backup, all records, the guide, and the new Charts & sync settings. The old backup shortcut is replaced by the Profile tab. If you were last on the old charts view, Health opens.
- 🔌 **自己选同步什么**：「资料 › 图表和同步设定」里可以开关睡眠、HRV、静息心率、体重。关掉的项不再从高驰同步，也不显示它的图表；已经存下的数据保留。「重置图表」也挪到了这里。
  Choose what to sync: under Profile › Charts & sync, switch sleep, HRV, resting HR and weight on or off. What's off isn't synced from COROS and its chart is hidden; data already saved stays. Reset charts moved here too.
- 缺口卡片的「有记录以来」后面显示统计了几天，比如「有记录以来（10 天）」。
  "Since first log" on the gap tile now says how many days it covers, e.g. "Since first log (10 days)".

### 修复 / Fixed
- 隐私模式下，「减脂」目标那一行不再错误地显示成「腰高比 0.000 → …」，直接不显示。
  In privacy view, the fat-loss goal no longer shows a bogus waist-to-height line; that line is simply left out.

---

## [v1.20a] — 2026-11-03

### 变更 / Changed
- 🧩 **表格怎么写都尽量能读**：列名中文英文都认（「日期｜食物｜蛋白质｜脂肪｜碳水｜蔬菜｜热量」或 date, item…），顺序随意，带单位也行，多余的列忽略，没有列名就按默认顺序读。日期写成 2026/11/3、2026年11月3日、11月3日（没写年份按今年）都行，同一天后面几行日期留空会沿用上一行。数字里带「g」「约」、全角数字、千分位都能读，没填热量会按蛋白质、脂肪、碳水自动算。合计行自动跳过。AI 用竖线排的表格也能读。
  The table is read as forgivingly as possible. Column names work in Chinese or English, in any order, with units; extra columns are ignored, and without a header the default order is used. Dates like 2026/11/3, 2026年11月3日 or 11月3日 (this year) all work, and a blank date continues the day above. Numbers with units, full-width digits or thousands separators are read, missing calories are worked out from protein, fat and carbs, total rows are skipped, and pipe-separated tables from an AI are read too.
- 🤖 **记账 prompt 缩短一半**：格式上的规矩交给推拉机兜底，prompt 只讲要记什么。列名改成中文。
  The bookkeeping prompts are about half as long: formatting is left to track-TOR, so the prompt only says what to record. Column names are now in Chinese.
- 🔗 粘贴分享按钮复制来的整段文字（比如「【腾讯文档】饮食记录 https://…」）也行，推拉机只取里面的网址。
  Pasting the whole text a share button copies (like "【腾讯文档】饮食记录 https://…") works too; only the link is kept.
- 📋 **prompt 更短，不带链接**：两个版本都缩到几行固定文字，屏幕上看到的就是复制出来的内容，输入框里填什么都不会出现在 prompt 里。默认你还没有表格：第一次让 AI 建好「饮食记录」、写上列名、设成知道链接的人可查看并发回链接，已经有就直接用。只记吃了什么，不再要求 AI 额外汇报总计。准备步骤也缩成三步。
  Shorter, link-free prompts: both are a few lines of fixed text, and what you see is what you copy; nothing from the link box appears in them. They assume you have no sheet yet: on first use the AI creates 饮食记录 with the column names, shares it view-only by link and sends the link back. The AI only records what you ate, with no extra totals. The setup is down to three steps.
- ⓘ 按钮改成椭圆：左边 i，右边 + 表示可以展开，展开后变成 − 表示可以收起。
  The ⓘ button is now a pill: i on the left, + on the right to open, − to close.
- 📉 **饮食页两张图合成一张**：去掉了「热量缺口累计」图，只留「摄入与消耗」。标题下面一个小卡片显示「近 7 天热量缺口 1051 kcal（约 136 g 脂肪）」，点一下依次切换 3 / 7 / 14 / 30 天和有记录以来，会记住上次选的。计算公式收进标题旁的「i｜+」按钮，点开才显示。顶部「日均缺口 / 累计缺口 / 约合脂肪」三张卡片和这个卡片是重复信息，已删除。
  The diet page's two charts are now one, and the three summary cards above are gone because the tile says the same thing: the cumulative-gap chart is gone and Intake vs burn stays. A tile under its title shows e.g. "Last 7 days calorie deficit 1051 kcal (about 136 g fat)"; tap it to step through 3 / 7 / 14 / 30 days and since your first log, and it remembers your choice. The formulas sit behind the i | + button next to the title.
- 📋 **数据源输入框左边加了粘贴按钮**：每次点都用剪贴板里的内容覆盖输入框，复制来的是整段分享文字也只留网址。
  A paste button sits at the left of the data source box: each tap replaces the box with the clipboard, keeping only the link if more text came with it.
- 🔄 **拉取和同步互相带上对方**：点数据源的「拉取」会顺便从高驰拉活动热量（没登录高驰就只拉饮食）；点右上角的「同步」会顺便拉饮食数据（只要填了链接）。两个按钮在工作时都有一条从左往右推进的填充，它只是让你感到在进行，不代表真实进度，完成后会填满。
  Pull and Sync now bring the other along: Pull also fetches activity calories from COROS (only the table if you're not connected), and Sync also pulls your diet table when a link is filled in. Both buttons show a left-to-right fill while they work. It's a feeling of progress, not a measurement, and it fills completely when done.
- 📆 **热量缺口只统计过完的日子**：今天的饮食和消耗要到午夜才完整，所以「近 N 天」是指到昨天为止的 N 天，「有记录以来」也不含今天。
  The calorie gap only sums finished days: today isn't complete until midnight, so "last N days" ends yesterday and "since first log" excludes today.
- ⚖️ **消耗估算改了**：以前手表的全部活动热量一律 × 0.5，偏保守。现在按高驰全天卡路里拆开：日常活动（走动、站立等）全算；当天运动记录的热量 × 0.7，因为手表容易高估；骑行如果有功率计 × 0.9，推拉机会看骑行详情里有没有功率数据。读不到运动记录的日子整天按 0.7 算。用 10 月 24 日到 11 月 2 日的数据算，累计缺口从 1062 kcal 变成 2714 kcal（0.14 → 0.35 kg 脂肪），更接近同期体重的变化。
  The burn estimate changed. All watch activity used to count at 0.5, which was too cautious. COROS's daily calories are now split: everyday movement counts in full, logged workouts at 0.7 (watches tend to overestimate them), and rides with a power meter at 0.9 (track-TOR checks the ride details for power data). Days whose workouts can't be read count at 0.7. On the data from 24 Oct to 2 Nov, the total gap goes from 1062 to 2714 kcal (0.14 to 0.35 kg of fat), closer to the weight change in that period.
- 🎨 **图例和图一致**：摄入、估算总消耗是带圆点的线，基础代谢是虚线，缺口、盈余是半透明柱子，图例照着画。点 ⓘ 展开的说明拆成几条，每条前面放它解释的那个图例。
  The legend now matches the chart: intake and estimated burn are lines with dots, BMR is dashed, deficit and surplus are translucent bars. The ⓘ notes are split into short lines, each led by the mark it explains.
- 摄入与消耗图的「i｜+」挪到图表下方左侧，紧挨着它展开的说明，不常用，放在右手拇指不容易误碰的地方。
  The chart's i | + button moved to the bottom left, right above the notes it opens: it's rarely needed, so it's out of the right thumb's way.
- ✍️ **记录框里有测量提示**：图表上点笔图标记录时，空的输入框里显示半透明小字，告诉你怎么量：引体是「下巴过杠的标准引体向上」，体重是「清晨空腹体重」，腰围是「量三次肚脐眼位置，选最大值或者平均值」。一输入就消失，不会被存进去。腰围图下的说明也改成同样的量法。
  The record boxes now show a faint hint on how to measure: strict pull-ups with the chin over the bar, morning weight before eating, waist measured 3 times at the navel taking the largest or the average. It disappears as you type and is never saved. The waist chart caption uses the same method.
- 📥 **添加饮食记录的入口挪到「每日记录」旁边**：点那个列表加号图标，打开数据源面板，里面两项：「线上数据」（粘贴表格链接、拉取）和「手动添加饮食记录」。原来的「+ 记录饮食」按钮和页面上方的数据源区块去掉了。还没有任何记录时，面板默认打开。
  Adding food logs now starts from the icon next to "Daily logs": it opens the data source panel with two parts, "Online table" (paste the link, pull) and "Add a food log by hand". The old "+ Log food" button and the data source block at the top are gone. With no logs yet, the panel starts open.
- ⏱️ **每两小时自动拉一次饮食**：填了表格链接的话，打开推拉机时如果离上次拉取超过两小时，就在后台自动拉取。
  With a table link filled in, opening the app pulls your food in the background when the last pull is over two hours old.
- 「同步」「拉取」按钮的填充动画改成先慢后快，不会一开始冲很快、后面卡住。
  The Sync and Pull fill now starts slow and speeds up, instead of rushing ahead and then stalling.
- 🚫 **记录框只收合理的数字**：腰围 30–180 cm、体重 20–300 kg、引体 0–200 个整数。填的不对，输入框和提示变红，保存按钮变暗按不下去，面板也不会关。清空再保存，还是删除当天那条记录。输入框不再有上下箭头。
  The record boxes only accept sensible numbers: waist 30–180 cm, weight 20–300 kg, pull-ups a whole number from 0 to 200. Anything else turns the box and a hint red and the save button can't be pressed, so the panel stays open. Saving an empty box still deletes that day's record. The up/down arrows are gone.
- 📏 腰围图标换成腰上围一圈软尺，更好认。
  The waist icon is now a tape measure around a waist, which is easier to read.
- 🔥 **新目标：减脂**：把“有记录以来”的热量缺口折算成已经消灭的脂肪（7700 kcal = 1 kg），对比你设的目标公斤数，只算过完的日子。
  New goal, fat loss: the calorie gap since your first log, turned into fat burned (7700 kcal = 1 kg) and compared with your target in kg. Only finished days count.
- 🎯 **目标卡片的图标可以点了**：点引体、腰围、体重、减脂左边的图标，直接跳到「目标」面板里对应的输入框。
  Tap a goal's icon to jump straight to that goal's box in the Goals panel.
- 👁️ **首页显示哪些目标由你选**：「目标」面板顶部有四个开关，可以显示 0 到 4 个，都不选就隐藏首页那一块。
  Choose which goals the top card shows: four switches at the top of the Goals panel, from none to all four. With none, the card is hidden.
- 📏 **「同步」和「拉取」按钮大小固定**：按下后文字变成「同步中…」「读取中…」「已同步 21:24」时，按钮不再变长变短。
  The Sync and Pull buttons keep one size: they no longer grow or shrink when the label changes to Syncing…, Reading… or Synced 21:24.
- 缺口卡片改成两行（上面写时间段，下面写数字和脂肪克数），内容再长也不会把页面撑出屏幕。
  The gap tile is now two lines (the period on top, the number and fat below), so it can no longer push the page wider than the screen.
- 🧱 **更新后不再出现新旧混搭**：手机浏览器会把脚本和样式缓存 10 分钟，更新后可能出现新网页配旧脚本，比如缺口卡片是空的、按钮排版错乱。现在脚本和样式的网址带上内容指纹，文件一变网址就变，旧缓存对不上。
  No more mixed old and new files after an update: the phone's browser may cache scripts and styles for 10 minutes, so a new page could run with old scripts (an empty gap tile, a misplaced button). Scripts and styles now have a content stamp in their URL, so a changed file always has a new address and old cached copies can't be mixed in.

---

## [v1.19a] — 2026-11-03

### 变更 / Changed
- 🌐 **任何网址都能当数据源**：推拉机不再看表格放在谁家。Google 表格、腾讯文档、自己的电脑或服务器都行，只要能读到表头为 date,item,p,f,c,veg,kcal 的数据。逗号、制表符、分号分隔的文本，网页里的表格，JSON 都能读，常见云表格会自动换成它们的数据出口再读。表头上方有标题行也没关系。读不到时，状态区写明每种读取方式失败在哪一步。
  Any URL works as the data source. track-TOR no longer cares where the table is hosted (Google Sheets, Tencent Docs, your own computer or server), as long as it can read rows under the header date,item,p,f,c,veg,kcal: comma, tab or semicolon separated text, an HTML table, or JSON. Common cloud sheets are read through their data exports automatically, and title rows above the header are skipped. If nothing can be read, the status line says how each attempt failed.
- 腾讯文档版的说明里加上了「把链接粘贴到上面，点拉取」这一步。
  The Tencent Docs instructions now include pasting the link and tapping Pull.

---

## [v1.18a] — 2026-11-03

### 新增 / Added
- 🇨🇳 **记账 prompt 可选腾讯文档版**：说明面板顶部可以切换「Google 表格」和「腾讯文档」，国内时区默认选腾讯文档。腾讯文档版给腾讯 WorkBuddy 用：第一次会让它建好「饮食记录」表格、填表头、设成所有人可查看并把链接发给你，之后每天直接写进表格。复制时如果上面填了腾讯文档链接，会一起带上。推拉机读取腾讯文档的功能还在接入中，粘贴腾讯文档链接会如实提示。
  The bookkeeping prompt now comes in a Tencent Docs version for Tencent WorkBuddy, alongside Google Sheets; the info panel lets you switch, defaulting by time zone. The Tencent version has WorkBuddy set up a 饮食记录 sheet the first time. Reading Tencent Docs in track-TOR isn't connected yet, and pasting a Tencent Docs link says so.

---

## [v1.17a] — 2026-11-03

### 变更 / Changed
- 🤖 **记账 prompt 改成让 AI 直接写表格**：推荐用能连接并编辑 Google 表格的 AI 记账，它把每样食物直接追加到表格里，你只要在推拉机点「拉取」；AI 没法直接写表格时，会把新的行排成表格发给你复制粘贴。prompt 用大白话逐列说明，不再出现 CSV 这类术语。复制 prompt 时自动带上你填的表格链接。
  The bookkeeping prompt now has the AI write rows straight into your Google Sheet; if it can't, it sends the new rows as a table for you to paste. The prompt explains each column in plain words, with no file-format jargon. Copying the prompt fills in your sheet link.

---

## [v1.16a] — 2026-11-03

### 变更 / Changed
- 🔗 **数据源直接用分享链接**：在 Google 表格里点「共享」，把一般访问权限改成「知道链接的任何人」，复制链接粘进来就能拉取，不用再去「发布到网络」。「发布到网络」的 CSV 链接照样能用。读不到时会提示去改共享设置。
  The data source now takes the sheet's ordinary share link: set General access to "Anyone with the link", copy the link, paste it and pull. No more "Publish to web" step, though a published CSV link still works. If the sheet can't be read, it tells you to change the sharing setting.
- 日期写成 31/10/2026 这种日/月/年格式也能读。
  Dates written day-first, like 31/10/2026, are now read correctly.

---

## [v1.15a] — 2026-11-03

### 新增 / Added
- 📊 **饮食数据源：Google Sheets**：饮食页顶部新的「数据源」区块。粘贴 Google Sheets「发布到网络」得到的 CSV 链接，点「拉取」就把表格里的每日饮食读进来。表格里有的日期覆盖本地饮食，其他日期，以及体重、腰围、心率、训练都不动。点 ⓘ 展开说明：怎么准备表格，以及一段可以一键复制给 AI 的记账 prompt。链接只存在你的手机里，不会自动拉取。
  Diet data source: a new block at the top of the diet page. Paste the CSV link from Google Sheets "Publish to web" and tap Pull to bring in your daily food. Dates in the sheet replace the local diet for those days; other dates and your weight, waist, heart rate and training stay as they are. Tap ⓘ for how to set up the sheet and a prompt you can copy to your AI. The link stays on your phone and nothing is pulled until you tap Pull.

### 移除 / Removed
- 去掉 v1.14a 的「网上饮食账本」(diet.json) 读取，饮食只保留 Google Sheets 这一个数据源。
  Removed the v1.14a online diet ledger (diet.json); Google Sheets is now the single diet data source.

---

## [v1.14a] — 2026-11-03

### 新增 / Added
- ☁ **读取网上的饮食账本**：饮食页「+ 记录饮食」旁边的云朵按钮，填一次账本网址，以后每次打开推拉机都自动读取每日饮食。账本里有的日期以账本为准，在推拉机里改过的那天保留你的版本。来自账本的日子在日期旁标一个 ☁。
  Read an online diet ledger: tap the cloud button next to "Log food", enter the ledger link once, and track-TOR reads your daily food every time it opens. The ledger wins for its dates, except days you edited in the app. Days from the ledger show a ☁ next to the date.

---

## [v1.13a] — 2026-11-03

### 变更 / Changed
- 🗂️ **数据合成一份**：训练、身体数据和饮食以前分开存，体重和高驰活动热量还各存了两处。现在每天的身体和高驰数据放在一起，体重只存一份。第一次打开新版时自动搬过去，旧的进度文件照样能导入。
  All records now live in one place: each day's body and COROS numbers together, with weight stored once. Existing data moves over automatically the first time you open this version, and older progress files still import.
- 代码按功能拆成几个文件，网页结构、样式和程序分开。用起来没有变化。
  The code is split into files by feature, with page structure, styles, and scripts kept apart. Nothing changes in use.
- 更新后打开网页总会拿到最新的程序，没网时才用手机里缓存的版本。
  After an update the app always loads the latest code, falling back to the copy on your phone only when offline.

### 修复 / Fixed
- ⚖️ 计算某天的热量消耗时，如果那天没有体重，以前只看饮食里另存的少数几条体重，常常用 64 kg 之类的固定值。现在用你附近几天的真实体重，基础代谢更准。
  On days without a weight, calorie burn used to fall back on a few weights stored only in the diet log, often a fixed value. It now uses your real weights from the nearby days, so BMR is more accurate.
- 在饮食弹窗里记的体重现在也会出现在体重图和「全部记录」里。
  A weight entered in the diet window now also shows in the weight chart and the records list.
- 切换语言时饮食页也会一起切换。
  Switching language now updates the diet page too.

---

## [v1.12a] — 2026-11-03

### 新增 / Added
- 👤 **个人资料面板**：性别、出生年月、身高和现在体重从「目标」里拆出来，单独放在数据页。默认模糊显示，点眼睛或点输入框才看得清，收起面板又会模糊。改「现在体重」会记成当天的手动体重。
  A separate Profile panel on the Data page holds sex, birth month, height, and current weight. Values are blurred until you tap the eye or a field, and blur again when the panel closes. Changing "Weight now" logs a manual weight for today.

### 变更 / Changed
- 🎂 生日只填年和月。
  Birthday is now just year and month.
- 「目标」面板只留引体、体重和腰围三个目标。把目标清空就是取消这个目标。
  The Goals panel keeps only the pull-up, weight, and waist goals. Clearing a box removes that goal.
- ⚡ 数字字体放进仓库，不再从 Google Fonts 加载。打开网页不再访问任何外部网站，国内打开更快。
  The number font is now bundled instead of loaded from Google Fonts, so opening the app makes no outside requests and loads faster in China.
- 整理代码：训练和饮食两部分合到同一层，去掉重复的代码和没用的函数。
  Code cleanup: training and diet code now share one scope, and duplicated and unused code is gone.

### 修复 / Fixed
- 英文界面的目标进度卡不再出现中文括号。
  The goal cards in English no longer show Chinese full-width brackets.

---

## [v1.11a] — 2026-11-03

### 新增 / Added
- 👋 **第一次打开先填资料**：性别、生日、身高、现在体重和三个目标，都可以留空。也可以直接连接高驰，授权后自动同步，并填好性别、生日和身高。
  First open asks for your sex, birthday, height, current weight, and three goals. Everything is optional. You can also connect COROS instead: it syncs right after authorization and fills in sex, birthday, and height.
- 「目标」面板加了性别和生日。没设的目标在进度卡上显示「设目标」，点一下直接打开目标面板。
  The Goals panel now has sex and birthday. A goal you haven't set shows "Set goal" on its card; tap it to open the Goals panel.
- 🚪 **登出高驰**：在「备份进度」面板里。可以保留全部数据，也可以只清除高驰同步来的体重、睡眠、HRV、静息心率和活动热量，手动记录都留着。要确认两次才会登出。
  Log out of COROS from the Back up panel. Keep all data, or delete only what COROS synced (weight, sleep, HRV, resting heart rate, activity calories) while keeping your manual entries. Logging out takes two confirmations.

### 变更 / Changed
- 基础代谢按你自己的性别、生日和身高计算，不再用写死的默认值。
  Basal metabolic rate now uses your own sex, birthday, and height instead of built-in defaults.
- 连接高驰的窗口加了提示：授权失败就稍等一分钟再试，或换个区域，不要连续点。失败时的提示也一样。
  The COROS connect window now advises waiting a minute or trying another region if authorization fails, and not tapping repeatedly. Failure messages say the same.
- 高驰授权成功后自动关掉登录页，不用自己关。高驰拒绝授权时也会提示原因，不再没有反应。
  The COROS login page now closes itself after you authorize, and a refused authorization shows the reason instead of doing nothing.

### 移除 / Removed
- 去掉手动粘贴高驰令牌，只保留一键授权。
  Removed manual COROS token pasting; one-tap authorization is the only way to connect.

### 修复 / Fixed
- 新用户第一次打开不再立刻弹出「该备份进度了」，5 天后才提醒。
  New users no longer see "Time to back up" the moment they first open the app; the first reminder comes after 5 days.
- 😴 当晚还没出分时，高驰返回的 0 分不再被记成睡眠评分。之前存下的 0 分会自动清掉，等真实分数出来再补上。
  A 0 sleep score, which COROS returns before the night is scored, is no longer saved. Zeros already saved are removed automatically, and the real score fills in once it's ready.

---

## [v1.10a] — 2026-11-03

### 修复 / Fixed
- 😴 **睡眠评分同步不到**：高驰的回复格式解析得太死，整批睡眠评分都读不出来。现在能正确读取，第一次同步还会补回更早的记录。
  Sleep scores failed to sync because the COROS reply was parsed too strictly. They now come through, and the first sync also fills in older nights.
- 多行的同步提示不再被圆形背景裁掉文字。
  Long sync messages are no longer clipped by the rounded background.

---

## [v1.09a] — 2026-11-02

### 变更 / Changed
- 🧮 **估算不再覆盖已填的总热量**：总热量留空时，计算器按钮照常填入估算值；已有数字时只显示“估算 1592，差额 +252”。差额超过 100 kcal 时，提醒检查有无酒精、酱料等卡路里估算。
  The calculator no longer overwrites a total you've entered. It fills in the estimate only when the field is blank; otherwise it shows the estimate and the difference, and flags differences over 100 kcal so you can check for alcohol, sauces, and the like.

---

## [v1.08a] — 2026-11-02

### 新增 / Added
- 🧮 **估算总热量**：手动记录饮食时，蛋白质、脂肪、碳水都填好后，计算器按钮由灰变橙，按下按 4/9/4 填入估算的总热量，方便粗略核对。
  Estimate calories: once protein, fat, and carbs are filled in, the calculator button turns orange. Tap it to fill in an estimate (4/9/4 kcal per gram) as a rough cross-check.

### 变更 / Changed
- ✏️ 饮食页的编辑按钮改用手写图标，与图表上的记录按钮一致。
  The diet page's edit button now uses the same pencil icon as the charts.

---

## [v1.07a] — 2026-11-02

### 变更 / Changed
- 🍽️ **饮食记录更简单**：主界面只填总热量和蛋白质、脂肪、碳水、蔬菜，只有总热量必填，数字可以直接从别的 App 或 AI 抄过来。想逐项记就进「当日明细」。磁盘图标保存并收起面板。
  Simpler diet logging: enter total calories plus protein, fat, carbs, and veg. Only calories are required. Use Day details to log item by item. The disk icon saves and closes.
- 📊 **目标进度常驻**：数据页的饮食和图表两个 tab 都显示目标进度，切换时不再跳动。
  Goals stay visible on both data tabs, so switching no longer makes the page jump.

### 修复 / Fixed
- 弹窗关闭图标对正圆心，输入框的焦点边框不再被裁掉。
  The close icon is centred in its circle, and input focus borders are no longer cut off.

### 移除 / Removed
- 删除每日饮食的分享图片功能。
  Removes the daily diet share image.

---

## [v1.06a] — 2026-11-02

### 变更 / Changed
- 🧭 **导航更简洁**：数据和备份只留图标。饮食页搬进数据页，数据页分饮食和图表两个 tab。
  Simpler navigation: Data and Backup are icons only. Diet moves into the data page, which now has Diet and Charts tabs.
- ✏️ **图表上直接记录**：引体、体重和腰围的图表各有一个手写图标，点开填数字，日期默认当天，也可改，按磁盘图标保存并关闭。删除原来的手动记录面板。
  Log right from the chart: pull-ups, weight, and waist each have a pencil icon. Enter a number, keep today or pick another date, then tap the disk icon to save and close. The old manual record panel is gone.
- 🏷️ **标题下方改回 TOR 全称**：躯干优化记录 / Torso Optimisation Record。
  The header tagline is back to the full meaning of TOR.
- 📄 **README 去掉改代码的说明**。
  Removes the code setup instructions from the README.
- ⚖️ **许可证改为保留所有权利**：不再以 MIT 授权。此前已按 MIT 发布的版本仍适用 MIT。
  The license is now all rights reserved instead of MIT. Versions already published under MIT stay under MIT.

---

## [v1.05a] — 2026-11-02

### 变更 / Changed
- 🔑 **授权一次，长期有效**：高驰授权到期前自动续期，约半年内打开过一次就不用重新授权。断网或令牌到期时不再显示未连接，令牌被拒绝时先自动续期再试，都失败才请你重新授权。
  Authorize once and it lasts: COROS authorization renews itself, so opening the app about once every six months is enough. Being offline or having an expired token no longer shows you as disconnected. A rejected token renews and retries, and you're only asked to sign in again if that fails too.
- 💾 **进度文件带上高驰授权**：换手机恢复后不用重新授权。这台设备已连接时保留现有授权。
  Progress files include your COROS authorization again, so a new phone needs no new sign-in. A device that's already connected keeps its current authorization.
- ✍️ **重写 README、页面标语和应用描述**，新增[产品说明](docs/PRODUCT.md)，记录产品定位、设计取向和后续计划。
  Rewrites the README, app tagline, and description, and adds [product notes](docs/PRODUCT.md) covering positioning, design principles, and plans.

---

## [v1.04a] — 2026-11-02

### 移除 / Removed
- 🧹 **清掉后端时代的代码**：网页不再请求 `/api/*` 和 `coros-token.json`，保存时也不再把数据发给任何地方；同时删掉云端数据库逻辑和没用到的样式。
  Removes backend-era code: no more requests to `/api/*` or `coros-token.json`, and saving no longer sends data anywhere. Cloud database logic and unused styles are gone too.

### 修复 / Fixed
  Resting heart rate sync: this COROS tool only takes `days`, but the page was sending a date range. It now asks by number of days.

---

## [v1.03a] — 2026-11-02

### 变更 / Changed
- 💪 **加练搬进每个训练日的面板**：去掉单独的加练卡片，一天的练习都记在当天面板里，默认引体向上，也能加自定义项目。已完成的训练日也能直接加，不用先点「修改记录」。v1.02a 记下的加练会自动搬到对应的训练日。
  Extra practice moves into each session panel. The separate card is gone, so a day's work stays together. It defaults to pull-ups and takes custom exercises. Finished days accept extras without unlocking first. Extras logged in v1.02a move to the matching session automatically.

### 移除 / Removed
- 🧹 删除重复的主页面副本 `推拉机 track-TOR.html`，主页面只留 `index.html`，并精简 `.gitignore`。
  Removes the duplicate `推拉机 track-TOR.html`, keeps `index.html` as the only main page, and trims `.gitignore`.

---

## [v1.02a] — 2026-11-02

### 变更 / Changed
- 🍽️ **饮食页换成饮食账本的版式**：不再顶着目标进度卡，默认只展开最新一天，配色和字号与账本一致，图表默认看 14 天。
  The diet page now uses the ledger layout: no goal card on top, only the latest day expanded, ledger colours and type, and 14-day charts by default.
- 💾 **备份改成 txt 文件**：点一下存成 `推拉机进度-日期-时间.txt`，恢复时选这个文件。文件含饮食和训练数据，不再包含高驰令牌。旧版进度文本仍可粘贴导入。
  Backups are now a txt file holding diet and training data, without the COROS token. Old progress text can still be pasted in.
- 📖 **点击音效改成轻轻的翻书声**。
  The tap sound is now a soft page turn.

### 新增 / Added
- 💪 **每日加练**：训练页顶部新增加练卡片，不管当天是推日还是拉日都能练，默认引体向上，也能加自定义项目、补记之前的日子。每天最好的一组引体计入引体趋势和目标，不影响推拉训练进度，并随进度文件备份。
  Daily extra practice: a card at the top of the training page works on any day, push or pull. It defaults to pull-ups, takes custom exercises, and can backfill past days. Each day's best pull-up set counts toward the pull-up trend and goal. Program progress isn't affected, and extras are included in the progress file.
- ✍️ **手动记录**：一项一项加食物，加完立即保存；热量留空时按 4/9/4 由营养素算。体重、消耗和备注收进选填区。
  Manual logging: add foods one at a time, each saved right away. Blank kcal is calculated from macros at 4/9/4. Weight, burn and note move to an optional section.

### 移除 / Removed
- 🧹 删除 2026-10-24 之前不连续的饮食记录，图表也不再单独画没记账日子的消耗。
  Removes the patchy diet logs before 2026-10-24, and charts no longer draw burn for days with no food log.

---

## [v1.01a] — 2026-11-02

### 修复 / Fixed
- 🔒 **新用户不再收到开发者本人的数据**：网页不再加载 `diet-data.json` 和 `train-data.json`，两个文件也已移出仓库。
  New users no longer receive the developer's personal data: the page stops loading these two files, and they are removed from the repo.

### 新增 / Added
- 🌏 **高驰账号区域选择**：授权时可选中国大陆、欧洲、美国及其他地区，不再固定走美国区；默认值按已存令牌和时区判断。
  COROS account region picker: Mainland China, Europe, or US & other regions, instead of always using the US endpoint. The default comes from any saved token, then the time zone.

---

## [v1.00a] — 2026-11-01

### 变更 / Changed
- 可以独立运行和同步，不再依赖 AI 助手。还没做成独立 App，所以标为 alpha。
- 改成纯前端直连高驰，移除后端和相关文件。
- 版本号从 `v0.83` 升到 `v1.00a`。

### 修复 / Fixed
- 修复调用高驰的函数缺少 `async` 声明的问题。
- 连续快速推送会让 GitHub Pages 部署失败，现在改为逐次推送。

---

## [v0.83] — 2026-11-01

### 新增 / Added
- 🔐 高驰自动授权：点「授权登录高驰账号」，登录后自动跳回并连接，不用再手动粘贴令牌。
- ⏰ 每 3 天提醒备份。

---

## [v0.8x] — 2026-11-01

### 新增 / Added
- 手动粘贴 COROS token 的同步流程（GitHub Pages 直连时代的过渡方案）。

---

## [v0.x 早期] — 2026-10-31 及之前

### 新增 / Added
- 🏋️ 推拉训练体系（Push / Pull，解锁制进阶）
- 🎆 烟花 + 🔊 音效的游戏化记录
- 📈 趋势图表（MA7 移动平均）
- 🥗 饮食热量账本
- 📲 PWA 离线可用
- 🌗 深浅主题 / ⛶ 全屏
- 💾 微信备份

---

## 版本命名规则 / Versioning

| 段 | 含义 |
|---|---|
| `v1` | 主版本：产品已经能独立运行 |
| `.05` | 次版本：每次上线功能或修复时增加 |
| `a` | alpha：已在日常使用，但还没做成独立 App。做成后去掉 `a` |
