# 斜杠指令菜单 · Slash Command Menu

一个 DSH 原生插件（Cordis bundle，无 iframe、无独立页面），在**输入框工具栏、模型选择按钮左侧的空白位**加一个「/」按钮。点开后以下拉菜单列出 DSH 官方全部 8 条斜杠指令；其中带变体的 4 条（`/goal`、`/plan`、`/feedback`、`/permission`）悬停还会在右侧展开二级子选项，选中即写入草稿，回车执行。菜单末尾另有一行**技能**分组，悬停展开本机已安装的全部 skill，并随插件的安装/卸载实时刷新。

![主菜单与二级子选项](screenshot-1.png)

![技能分组](screenshot-2.png)

## 它解决什么问题

DSH 的斜杠指令有 8 条，但具体哪 8 条、各自吃什么参数、中文别名是什么，只能靠记或者翻手册。官方输入框里的「/」补全只在**已经打出斜杠之后**才出现，属于「知道要什么才用得上」。

这个插件把「有哪些指令」这一步前置到工具栏：一眼看到全部 8 条，带中文别名和一句话说明，点一下就把指令放进草稿，不用背、不用试。带变体的指令还能进一步悬停展开，直接选到 `/goal pause`、`/plan off` 这类完整命令，不必再回忆控制词拼写。

## 功能

- **位置**：`conversation.input.right` 座位，即模型选择按钮左侧的空白处，与「完全权限」chip、模型选择器同处一行、同一视觉基线。
- **覆盖指令**：`/file`、`/goal`、`/plan`、`/feedback`、`/compact`、`/permission`、`/model`、`/export`，分组与官方「+」菜单一致（添加 / 指令），末尾追加技能分组。
- **每行信息**：单行紧凑布局——等宽指令名 + 中文别名（`/goal` → `/目标`，`/file`、`/model` 无别名故不显示）+ 右对齐的一句话说明，行高约 26px；参数形态放在二级子选项里，主菜单不重复。
- **二级子选项**：手册里有明确变体的 4 条指令（`/goal`、`/plan`、`/feedback`、`/permission`）在行尾带一个 `›` 标记，鼠标悬停时**立即**在**右侧**展开子选项面板。每个子选项以英文斜杠命令为标题（`/goal pause`、`/plan off`、`/permission read-only`），下方中文一行解释，参数槽内联在命令后（`/goal <目标>`）；没有变体的 4 条（`/file`、`/compact`、`/model`、`/export`）不显示 `›`，悬停不弹面板，点击直接插入。
- **技能分组**：最后一行 `skill` 是一个**不可点击**的分组行（只有悬停才展开，点击不插入任何文字），右侧显示当前 skill 数量；悬停后展开的二级面板列出本机在**当前会话**里可调用的全部 skill，每行是 `/skill-name` 加官方给出的一句话描述，点一下把 `/skill-name ` 写入草稿。
- **实时同步**：技能清单来自 Host 的 `skills/list` 远程调用，不是写死的表；`plugin-manager/changed`、`agent-preset/selected`、`connection/reset` 任一事件触发都会让已展开的面板就地刷新，所以装/卸 skill 插件后无需刷新页面。
- **选择即插入**：点行、点子选项或按回车，把命令写入草稿。无参数命令写 `/plan`；留空参数槽的命令写 `/goal ` 并把草稿里已有的文字作为参数；完整命令（`/goal pause`、`/compact`）独占整条草稿——因为控制词必须精确占满斜杠后的内容，`/goal pause 额外文字` 会被当成一个全新目标。
- **蓝色指令 chip**：和官方「/」补全一样，选中声明了参数块的指令（`/goal`、`/plan`、`/feedback`、`/permission`）会得到官方的蓝色指令 chip，并把输入框占位符换成该指令的参数提示（例如 `/goal` → `输入目标，智能体将持续执行`）。`/compact`、`/export`、`/file`、`/model` 没有参数块，官方也不给它们 chip，因此保持普通文字。
- **主题跟随**：菜单与二级面板复刻官方 `MenuSurface` 的材质——`--dsw-menu-surface-fill` 半透明底 + `--dsw-menu-backdrop-filter` 毛玻璃 + `--dsw-elevation-prominent` 投影，无描边、大圆角，与模型选择器弹出层完全一致；文字、悬停底色、图标色全部取自 `--dsw-alias-*` token，浅色/深色自动适配，不写死色值。
- **键盘可用**：`↓`/`↑` 移动、`→` 展开子选项、`←` 收起、`Home`/`End` 首尾、`Enter` 选中（有子选项的行先展开）、`Esc` 逐层关闭；焦点始终留在草稿编辑器里，选中后可以直接继续打字。
- **双语**：界面文案走 DSH 的 locale 服务，跟随应用语言切换。

## 前置要求

- DeepSeek Harness（DSH）桌面版或 Web 版，Client 插件体系可用。
- 技能面板依赖 Client 的 `remote` / `remote.skills` 装配（桌面版与 Web 版默认都有）。若某个精简装配里没有 Remote，插件不会挂载，输入框保持原样，不会报错崩界面。
- Host 半边为空实现，只用于声明 bundle；技能清单由官方 `skills/list` 远程接口提供，插件本身不读取本地文件、不发送任何数据。

## 安装

### 方式一：安装包（最简单，不需要 Node、不需要 git）

在 **设置 → 插件 → 安装** 里把下面这个地址粘进安装输入框：

```
https://github.com/YaoZhang0224/dsh-slash-menu/releases/download/v1.0.2/dsh-slash-menu-1.0.2.tgz
```

这个 tgz 是预构建的，没有 `dependencies` 也没有 `peerDependencies`，装的时候不会再去 npm 拉任何东西，所以没有 registry 访问问题。装完在 **插件 → 已安装** 里启用 `dsh-slash-menu`，刷新页面即可生效，不需要重启应用。

### 方式二：命令行

在 DSH 的 profile 目录（例如 `C:\Users\Yao\.dsh\profiles\desktop`）里执行：

```bash
pnpm add https://github.com/YaoZhang0224/dsh-slash-menu/releases/download/v1.0.2/dsh-slash-menu-1.0.2.tgz
```

再把 `dsh-slash-menu` 加入该 `package.json` 的 `dsh.profile.bundles` 数组。插件自带的 `cordis.patch.yml` 负责把 bundle 行插入 Cordis 运行时，不需要手改 profile 的 `cordis.patch.yml`。

### 方式三：从源码链接（开发用）

```bash
git clone https://github.com/YaoZhang0224/dsh-slash-menu.git
pnpm add "link:D:/path/to/dsh-slash-menu"
```

同样要把 `dsh-slash-menu` 加进 `dsh.profile.bundles`。改完 `client.js` 刷新页面即生效，不用重新安装。

### 为什么不在 npm 上

这个包目前没有发布到 npm，所以 **插件 → 发现** 里搜不到它（那个索引只收 npm 包）。上面的 tgz 方式已经能让任何人装上，不需要 npm。

## 卸载

在 profile 的 `package.json` 里删掉 `dsh-slash-menu` 依赖与 `dsh.profile.bundles` 里的对应条目，重新安装依赖并刷新页面。插件注入的 `<style>` 与所有事件监听都挂在插件自己的 fiber 上，随卸载一起回收。

## 使用

1. 在输入框工具栏、模型选择器左侧点「/」按钮。
2. 菜单向上展开，列出 8 条指令。
3. 直接把鼠标移到某一行上：带 `›` 的行会在右侧展开子选项，子选项以**英文斜杠命令本身**为标题（如 `/goal pause`、`/goal <目标>`），中文作为下方的一行解释；移到子选项上点一下即可选中那条完整命令。没有 `›` 的行直接点即插入。
4. 想用某个 skill 时，把鼠标移到最下面的 `skill` 行（这一行本身点不动，只会展开），在右侧面板里挑一个，点一下把 `/skill-name ` 写进草稿。
5. 需要参数就接着打，然后回车执行。

> 斜杠只在**消息开头**或**空格/标点之后**才被识别。插件始终把命令写到草稿**行首**：留空参数槽的命令（`/goal `、`/plan `、`/feedback `）会把草稿里已有的文字当作参数保留在后面；完整命令（`/compact`、`/goal pause`、`/plan off` 等）会替换整条草稿，因为控制词必须独占斜杠后的内容。

## 指令清单

| 指令 | 中文别名 | 参数 | 子选项 | 说明 |
| --- | --- | --- | --- | --- |
| `/file` | — | 无 | — | 添加附件 |
| `/goal` | `/目标` | `<目标>` / `clear` / `edit <目标>` / `pause` / `resume` | 6 项 | 设置或查看长期任务目标并启用自动续行 |
| `/plan` | `/计划` | `off` / `<一句话>` | 3 项 | 进入或退出计划模式 |
| `/feedback` | `/反馈` | `<text>` | 2 项 | 记录当前会话反馈 |
| `/compact` | `/压缩` | 无 | — | 压缩以上对话历史 |
| `/permission` | `/权限` | `read-only` / `workspace-write` / `danger-full-access` | 4 项 | 切换权限预设（沙箱 + 审批） |
| `/model` | — | 无 | — | 选择本会话模型与推理等级 |
| `/export` | `/导出` | 无 | — | 导出当前会话 ZIP 下载 |

子选项明细：

- `/goal`：查看状态 · 创建目标（`/goal <目标>`）· 修改目标（`/goal edit <目标>`）· 暂停（`/goal pause`）· 恢复（`/goal resume`）· 清除（`/goal clear`）
- `/plan`：进入计划模式 · 带一句话进入（`/plan <一句话>`）· 退出（`/plan off`）
- `/feedback`：写下反馈内容（`/feedback <内容>`）· 打开反馈对话框（`/feedback`）
- `/permission`：打开预设选择器 · `read-only` · `workspace-write` · `danger-full-access`

控制词（`clear`、`pause`、`resume`、`edit`、`off`）必须**独占**整个参数，不能和别的文字混写；只有 `/goal` 和 `/plan` 接受附件。

## 工作原理

- **注册**：Client 半边通过 `ctx.slots.register({ name: 'conversation.input.right', id: 'slash-menu', order: 5 }, Component)` 占用模型选择器左侧那个空座位；该座位由 `InputBar.tsx` 的 `renderSlot('conversation.input.right', {})` 渲染，插件不改动官方组件。
- **插入**：把命令写入草稿有两条路。有参数块的指令走「语义草稿」——`inputActions.setDraft({ text, references: [], command: { token: '/goal ' } })`，shell 会拿这个 token 走一遍官方的 claim 流水线（`resolveClaim` → `applyClaim` → `insertCommand`），于是编辑器里生成的是官方的蓝色指令 chip 而不是文字，占位符也随之变成参数提示；`references` 不能省略，shell 在读取 `command` 之前就会 map 这个数组。没有参数块的指令（`/compact`、`/export`、`/file`、`/model`）解析不出 claim，走第二条路：`inputActions.captureInsertion()` 取光标区间，再用 `insertText(text, span)` 做一次 CAS 写入；编辑器拒绝时退化为 `setDraft(text)`。
- **弹层**：输入框是贴底停靠的，向下展开会被裁掉，所以菜单 `createPortal` 到 `document.body` 并用 `position: fixed` 向上展开；位置按触发按钮的 `getBoundingClientRect()` 计算，滚动/缩放时跟随。
- **二级面板**：子选项面板同样 portal 到 `document.body`，锚定在悬停那一行的 `getBoundingClientRect()` 上；默认贴菜单右缘展开，右侧空间不足时翻转到左侧。纵向上把菜单自身的上下边缘当作可用区间——面板不会向下探出菜单、压到输入框工具栏上（那样看着和所在行脱节），放不下时在区间内上移，并把面板 4px 的内边距补偿掉，让第一个子项的文字与所悬停的行标签对齐。第一个面板立即出现；已有面板时切换行要等 220ms 指针停稳，因为斜向移向面板的途中会划过中间的行。离开行有 200ms 宽限期，指针移进子面板会同时取消关闭与切换两个定时器，避免斜向移动时闪断或误换。
- **焦点**：菜单本身永不夺取焦点，触发按钮与行在 `pointerdown` 阶段阻止默认行为，因此草稿编辑器的光标位置在整个交互中保持不变，选中后可以接着打字。
- **技能清单**：`inject: ['slots', 'locale', 'remote', 'remote.skills']`，经 `ctx.remote.skills.list({ sessionId }, signal)` 取回**当前会话可调用**的 skill（官方 `SessionSkillCatalog` 已过滤 `userInvocable`）。调用前先确认会话已 retain 且历史处于 `open`，这两个条件不满足时**抛错而不是返回空**——「会话还没准备好」和「本机没有 skill」必须区分开，否则一次过早的读取会被当成有效答案缓存下来，数量就永久停在 0。缓存由 `createSkillStore` 管理（`idle`/`loading`/`ready`/`failed` 四态、generation 计数防止过期响应覆盖新结果），只在菜单打开时才真正拉取；失败时保留上一次的有效列表，并按 400ms/1s/2s/4s/8s 退避重试，最多 5 次。
- **实时刷新**：`ctx.remote.$on('plugin-manager/changed')`、`ctx.remote.$on('agent-preset/selected')`、`ctx.on('connection/reset')` 三个事件都会把缓存标记为 stale 并在面板打开时就地重取，所以安装/卸载 skill 插件、切换 Agent 预设、重连之后列表都会自动更新。
- **样式**：菜单与子面板直接复刻官方 `MenuSurface`：`background: var(--dsw-menu-surface-fill)` + `backdrop-filter: var(--dsw-menu-backdrop-filter)` + `box-shadow: var(--dsw-elevation-prominent)`，`border: 0`，圆角 `--dsw-radius-lg`；行高 30px、圆角 `--dsw-radius-md`、悬停 `--dsw-alias-interactive-bg-hover`。插件只注入一个带 `data-plugin="dsh-slash-menu"` 的 `<style>`，随插件卸载一起移除。

## 目录结构

```
dsh-slash-menu/
├── package.json        # dsh.bundle.patch + dsh.client（platform: web）
├── cordis.patch.yml    # 把 bundle 行插入 Cordis 运行时
├── index.js            # Host 半边：空实现
├── client.js           # Client 半边：座位注册 + 按钮 + 下拉菜单（全部 UI 逻辑）
├── icon.svg            # 插件图标
├── screenshot-1.png    # 主菜单 + 二级子选项
├── screenshot-2.png    # 技能分组
├── locale/
│   ├── zh.json         # 插件详情页标题与描述
│   └── en.json
├── LICENSE
└── README.md
```

## 已知限制

- 菜单列出的是**官方 8 条内置指令**，不含其他插件注册的自定义斜杠指令；那些指令走官方「/」补全。
- 子选项是**静态清单**，按手册（0.2.2-rc.5）整理。若未来官方新增控制词（例如 `/goal 新动词`），需要同步更新 `client.js` 里的 `CATALOG`；技能面板不受此限，它读的是运行时数据。
- 指令只写入草稿，不代为执行：留空参数槽的命令需要用户补完参数后回车。
- 只有带参数块的指令会生成蓝色 chip（`/goal`、`/plan`、`/feedback`、`/permission`），其余保持普通文字——这是官方 claim 机制决定的，官方「/」补全同样如此。
- `/model` 在子代理会话中不可用（官方限制），菜单仍会列出并插入。
- 技能面板只显示**当前会话可用**的 skill；`modelInvocable: false` 的会在说明行标注「仅手动调用」。
- 技能面板若显示 0 且提示读取失败，通常是会话尚未加载完（刚打开 DSH、刚切换会话），面板会自行退避重试；已读到过的列表不会因为一次失败被清空。
- 未做移动端窄屏专门适配（仅在 ≤520px 时收紧按钮内边距；子面板会自动翻转方向）。

## 兼容性

- 在 DSH `0.2.2-rc.5`（桌面版）上实测通过：注册座位、菜单渲染、二级面板、蓝色 chip、技能面板实时刷新均正常。
- 依赖的公开契约：`conversation.input.right` 座位（`inputActions` / `useInput` 标准 props）、`locale` 服务、`remote` / `remote.skills` 装配、`--dsw-*` 主题 token。这些都在 0.2.x 稳定存在。
- 若某个精简装配里没有 Remote，插件不会挂载，输入框保持原样，不会报错崩界面。

## License

MIT
