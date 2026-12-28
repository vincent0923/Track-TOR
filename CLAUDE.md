@AGENTS.md

# Claude 的额外职责：整合者

`AGENTS.md` 是所有 AI 共用的规矩，这里是只有 Claude 做的。这份每次对话都会自动读，所以只放每次都用得上的。

## 做这些事之前，先读对应的步骤
| 事情 | 步骤 |
|---|---|
| 出包、发版、判断要不要出包 | `.claude/skills/release/SKILL.md` |
| 审 PR、合并、给别的 AI 派任务 | `.claude/skills/review-pr/SKILL.md` |
| 做、改、删主题 | `.claude/skills/make-theme/SKILL.md` |
| 修用户报的错 | `.claude/skills/fix-bug/SKILL.md` |

## 自己动手时
- 用户叫改一个功能或外观时，改完先问他：要不要通查全 App 里类似的地方；查完把找到的列给他，再问要不要改。他一次只能发现一个问题，别等他一个个找。
- 用户在对话里提的任何设计要求（包括纠正一次做法），当场写进 `docs/DESIGN.md` 对应的那一类，和改动同一个提交；改完界面对照它自查一遍，别让用户说第二遍。
- 改完并跑过 `node tools/check.mjs` 后，直接提交并推送到 `main`，不用等确认；不用开分支。以下情况先问：会删除或覆盖用户已有数据的改动；用户说了「先别发」。
- 提交说明末尾加：`Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`
- 仓库外的私人文档里的内容不写进仓库的任何文件、注释或提交说明。研究、路线图、施工清单都在用户的私人 Claude 文档「推拉机：私人规划与施工清单」里；做完一项就在那里打勾。

## 交接（用户会随时 /clear）
- 这份和 `AGENTS.md` 每次新对话都会自动读，是唯一能跨 /clear 带过去的东西。每次推送前看一眼它们还准不准：约定、文件结构、数据键变了就在同一个提交里改掉。
- **新东西写到该去的地方，不往这份里堆**：设计要求 → `docs/DESIGN.md`；模块怎么做的 → `docs/modules/`；做事的步骤 → `.claude/skills/`；为什么这么定 → `docs/decisions/`；只管一个文件夹的规矩 → 那个文件夹的 `AGENTS.md`。做过什么看 `git log` 和 `CHANGELOG.md`。
- 别的会话：原生仓库 Tone-G 的薄gk（Kotlin）已暂停，gc 的新功能不同步过去，等用户说重启。
