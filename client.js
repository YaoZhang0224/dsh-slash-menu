/* dsh-slash-menu — Client half.
 *
 * A composer-toolbar button seated in `conversation.input.right`, i.e. the
 * blank seat immediately left of the model selector, that opens a dropdown
 * listing every official DSH slash command. Hovering a row opens a second
 * panel with that command's documented forms (`/goal pause`, `/plan off`, …).
 * Picking anything writes the token into the draft, so Enter runs it through
 * the shipped command plane.
 *
 * The last group is a non-clickable `skill` row whose panel lists every skill
 * installed on this machine, read from the Host `skills/list` Remote and
 * refetched whenever the plugin or agent-preset catalogue changes.
 *
 * Surface contract: colors, font, size and radius come from the composer
 * theme tokens only, so light and dark follow the conversation automatically.
 */
window.__ModuleLoader__.load({
  id: 'dsh-slash-menu',
  factory(require) {
    const React = require('react')
    const { createPortal } = require('react-dom')
    const h = React.createElement

    /** Locale namespace owned by this package. */
    const NS = 'slashMenu'
    /** Slot registration id inside the composer tool row. */
    const ENTRY_ID = 'slash-menu'

    /**
     * The official catalogue, in the shipped composer menu's order and
     * grouping: `add` rows first, then `commands` rows.
     *
     * `options` mirrors the forms documented in the DSH slash-command manual
     * (0.2.2-rc.5). A `text` that ends with a space opens an argument slot the
     * user fills in; every other text is a complete command.
     */
    const CATALOG = [
      { name: '/file', alias: null, group: 'add' },
      {
        name: '/goal',
        alias: '/目标',
        group: 'add',
        options: [
          { text: '/goal', label: 'goal.status' },
          { text: '/goal ', label: 'goal.create', slot: '<目标>' },
          { text: '/goal edit ', label: 'goal.edit', slot: '<目标>' },
          { text: '/goal pause', label: 'goal.pause' },
          { text: '/goal resume', label: 'goal.resume' },
          { text: '/goal clear', label: 'goal.clear' },
        ],
      },
      {
        name: '/plan',
        alias: '/计划',
        group: 'add',
        options: [
          { text: '/plan', label: 'plan.on' },
          { text: '/plan ', label: 'plan.message', slot: '<一句话>' },
          { text: '/plan off', label: 'plan.off' },
        ],
      },
      {
        name: '/feedback',
        alias: '/反馈',
        group: 'add',
        options: [
          { text: '/feedback ', label: 'feedback.write', slot: '<反馈内容>' },
          { text: '/feedback', label: 'feedback.dialog' },
        ],
      },
      { name: '/compact', alias: '/压缩', group: 'commands' },
      {
        name: '/permission',
        alias: '/权限',
        group: 'commands',
        options: [
          { text: '/permission', label: 'permission.picker' },
          { text: '/permission read-only', label: 'permission.readOnly' },
          { text: '/permission workspace-write', label: 'permission.workspaceWrite' },
          { text: '/permission danger-full-access', label: 'permission.fullAccess' },
        ],
      },
      { name: '/model', alias: null, group: 'commands' },
      { name: '/export', alias: '/导出', group: 'commands' },
      // Not a slash command: a non-clickable catalogue of the skills installed
      // on this machine. Its rows come from the Host at runtime, never from
      // this file, and only the second-level panel can be picked.
      { name: 'skill', alias: null, group: 'skills', kind: 'skills' },
    ]

    /** Visible copy for the menu chrome and every catalogue row. */
    const DICT = {
      zh: {
        trigger: '斜杠指令',
        title: '斜杠指令',
        'group.add': '添加',
        'group.commands': '指令',
        'group.skills': '技能',
        hint: '↑↓ 移动 · → 子选项 · ↵ 执行',
        'desc.skill': '本机已安装',
        'label.skill': '技能',
        'skill.loading': '读取中',
        'skill.failed': '读取失败',
        'skill.empty': '没有可用的 skill',
        'skill.userOnly': '仅手动调用',
        'label.file': '文件',
        'desc.file': '添加附件',
        'label.goal': '目标',
        'desc.goal': '设置或查看目标',
        'label.plan': '计划',
        'desc.plan': '进入或退出计划',
        'label.feedback': '反馈',
        'desc.feedback': '发送会话反馈',
        'label.compact': '压缩',
        'desc.compact': '压缩以上对话',
        'label.permission': '权限',
        'desc.permission': '切换权限预设',
        'label.model': '模型',
        'desc.model': '选择模型',
        'label.export': '下载日志',
        'desc.export': '导出会话',
        'goal.status': '查看当前目标状态',
        'goal.create': '创建目标',
        'goal.edit': '修改现有目标',
        'goal.pause': '暂停自动续行',
        'goal.resume': '恢复自动续行',
        'goal.clear': '清除目标',
        'plan.on': '进入计划模式',
        'plan.message': '带一句话进入',
        'plan.off': '退出计划模式',
        'feedback.write': '写下反馈内容',
        'feedback.dialog': '打开反馈对话框',
        'permission.picker': '打开预设选择器',
        'permission.readOnly': '只读',
        'permission.workspaceWrite': '可写工作区，敏感操作询问',
        'permission.fullAccess': '全盘可写且不再询问',
      },
      en: {
        trigger: 'Slash commands',
        title: 'Slash commands',
        'group.add': 'Add',
        'group.commands': 'Commands',
        'group.skills': 'Skills',
        hint: '↑↓ move · → options · ↵ run',
        'desc.skill': 'Installed here',
        'label.skill': 'Skills',
        'skill.loading': 'Loading',
        'skill.failed': 'Unavailable',
        'skill.empty': 'No skill available',
        'skill.userOnly': 'manual only',
        'label.file': 'File',
        'desc.file': 'Attach files',
        'label.goal': 'Goal',
        'desc.goal': 'Set or view a goal',
        'label.plan': 'Plan',
        'desc.plan': 'Enter or leave plan mode',
        'label.feedback': 'Feedback',
        'desc.feedback': 'Send session feedback',
        'label.compact': 'Compact',
        'desc.compact': 'Compact the history',
        'label.permission': 'Permission',
        'desc.permission': 'Switch permission preset',
        'label.model': 'Model',
        'desc.model': 'Choose model',
        'label.export': 'Export',
        'desc.export': 'Download session log',
        'goal.status': 'View the current goal status',
        'goal.create': 'Create a goal',
        'goal.edit': 'Edit the existing goal',
        'goal.pause': 'Pause automatic continuation',
        'goal.resume': 'Resume automatic continuation',
        'goal.clear': 'Clear the goal',
        'plan.on': 'Enter plan mode',
        'plan.message': 'Enter with one instruction',
        'plan.off': 'Leave plan mode',
        'feedback.write': 'Write feedback text',
        'feedback.dialog': 'Open the feedback dialog',
        'permission.picker': 'Open the preset picker',
        'permission.readOnly': 'Read-only',
        'permission.workspaceWrite': 'Workspace write, ask before sensitive actions',
        'permission.fullAccess': 'Full access, never ask',
      },
    }

    /** Namespace key for one catalogue row. */
    const rowKey = name => name.slice(1)

    const CSS = `
.dsm-root{display:flex;align-items:center;min-width:0;position:relative}
.dsm-trigger{height:28px;display:flex;align-items:center;gap:4px;padding:0 4px 0 8px;border:none;outline:none;background:transparent;border-radius:var(--dsw-radius-sm,8px);color:var(--dsw-alias-label-secondary,#6b7280);font-size:13px;font-weight:400;line-height:20px;cursor:pointer;white-space:nowrap;font-family:inherit}
.dsm-trigger:hover,.dsm-trigger[aria-expanded="true"]{background:var(--dsw-alias-interactive-bg-hover,rgba(0,0,0,.06))}
.dsm-trigger:focus-visible{box-shadow:0 0 0 2px var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary,#4d6bfe))}
.dsm-glyph{font-size:14px;font-weight:600;line-height:1;letter-spacing:0}
.dsm-chevron{display:inline-flex;color:var(--dsw-alias-label-caption,#9ca3af);transition:transform .12s}
.dsm-chevron.open{transform:rotate(180deg)}
/* Menu primitive material: translucent surface + blur, no border, l1 stroke
   baked into the prominent elevation. Matches the model picker card. */
.dsm-menu{position:fixed;z-index:9000;box-sizing:border-box;width:268px;max-width:calc(100vw - 16px);display:flex;flex-direction:column;overflow:hidden;padding:4px;border:0;outline:none;border-radius:var(--dsw-radius-lg,16px);background:var(--dsw-menu-surface-fill,#fcfdfeb3);backdrop-filter:var(--dsw-menu-backdrop-filter,blur(40px) saturate(150%));--dsw-elevation-stroke-color:var(--dsw-alias-border-l1);box-shadow:var(--dsw-elevation-prominent,0 3px 8px rgba(0,0,0,.04),0 0 20px rgba(0,0,0,.05));color:var(--dsw-alias-label-primary,#111827);font-size:13px;line-height:20px;--dsh-scrollbar-thumb:var(--dsw-alias-scrollbar-bg-l2);--dsh-scrollbar-thumb-hover:var(--dsw-alias-scrollbar-hover-l2);--dsm-mono:var(--ds-font-family-code,var(--dsh-font-family-code-default,ui-monospace,SFMono-Regular,Menlo,Consolas,monospace))}
.dsm-head{display:flex;align-items:baseline;gap:6px;padding:6px 8px 4px;flex:none}
.dsm-head-title{font-size:12px;font-weight:500;color:var(--dsw-alias-label-secondary,#6b7280)}
.dsm-head-count{font-size:11px;color:var(--dsw-alias-label-tertiary,#9ca3af)}
.dsm-body{display:flex;flex-direction:column;min-height:0;overflow-y:auto}
.dsm-group{padding:6px 8px 2px;font-size:11px;font-weight:500;color:var(--dsw-alias-label-tertiary,#9ca3af)}
.dsm-row{display:flex;align-items:center;gap:6px;width:100%;min-height:30px;padding:4px 8px;border:none;background:transparent;border-radius:var(--dsw-radius-md,12px);cursor:pointer;text-align:left;font-family:inherit;font-size:13px;line-height:20px;color:var(--dsw-alias-label-primary,#111827)}
.dsm-row.active{background:var(--dsw-alias-interactive-bg-hover,rgba(0,0,0,.06))}
.dsm-row-static{cursor:default}
.dsm-row-line{display:flex;align-items:baseline;gap:6px;min-width:0;flex:1}
.dsm-token{font-size:13px;font-weight:500;color:var(--dsw-alias-label-primary,#111827);font-family:var(--dsm-mono);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dsm-alias{font-size:11px;color:var(--dsw-alias-brand-primary,#4d6bfe)}
.dsm-desc{flex:none;margin-left:auto;font-size:11px;color:var(--dsw-alias-label-tertiary,#9ca3af);white-space:nowrap}
.dsm-caret{flex:none;display:inline-flex;align-items:center;color:var(--dsw-alias-menu-icon,var(--dsw-alias-label-caption,#9ca3af))}
.dsm-foot{flex:none;margin-top:3px;padding:5px 8px 3px;border-top:.5px solid var(--dsw-alias-border-l2,rgba(0,0,0,.1));font-size:10px;color:var(--dsw-alias-label-tertiary,#9ca3af);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dsm-submenu{position:fixed;z-index:9001;box-sizing:border-box;display:flex;flex-direction:column;overflow:hidden;padding:4px;border:0;outline:none;border-radius:var(--dsw-radius-lg,16px);background:var(--dsw-menu-surface-fill,#fcfdfeb3);backdrop-filter:var(--dsw-menu-backdrop-filter,blur(40px) saturate(150%));--dsw-elevation-stroke-color:var(--dsw-alias-border-l1);box-shadow:var(--dsw-elevation-prominent,0 3px 8px rgba(0,0,0,.04),0 0 20px rgba(0,0,0,.05));color:var(--dsw-alias-label-primary,#111827);font-size:13px;line-height:20px;--dsh-scrollbar-thumb:var(--dsw-alias-scrollbar-bg-l2);--dsh-scrollbar-thumb-hover:var(--dsw-alias-scrollbar-hover-l2);--dsm-mono:var(--ds-font-family-code,var(--dsh-font-family-code-default,ui-monospace,SFMono-Regular,Menlo,Consolas,monospace))}
.dsm-sub-body{display:flex;flex-direction:column;min-height:0;overflow-y:auto;overscroll-behavior:contain}
.dsm-sub-item{display:flex;flex-direction:column;gap:0;width:100%;padding:5px 8px;border:none;background:transparent;border-radius:var(--dsw-radius-md,12px);cursor:pointer;text-align:left;font-family:inherit;font-size:13px;line-height:20px;color:inherit}
.dsm-sub-item.active{background:var(--dsw-alias-interactive-bg-hover,rgba(0,0,0,.06))}
.dsm-sub-line{display:flex;align-items:baseline;gap:6px;min-width:0}
.dsm-sub-token{font-size:13px;font-weight:500;color:var(--dsw-alias-label-primary,#111827);font-family:var(--dsm-mono);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dsm-sub-slot{flex:none;font-size:11px;color:var(--dsw-alias-label-tertiary,#9ca3af);font-family:var(--dsm-mono)}
.dsm-sub-desc{font-size:11px;line-height:16px;color:var(--dsw-alias-label-tertiary,#9ca3af);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dsm-note{padding:8px;font-size:11px;color:var(--dsw-alias-label-tertiary,#9ca3af)}
@media (max-width:520px){.dsm-trigger{padding:0 2px 0 6px}}
`

    /** Inline chevron; keeps the seat icon-only so the row never overflows. */
    function Chevron({ open }) {
      return h('span', { className: open ? 'dsm-chevron open' : 'dsm-chevron', 'aria-hidden': true },
        h('svg', { width: 12, height: 12, viewBox: '0 0 16 16', fill: 'none' },
          h('path', {
            d: 'M4 6.5 8 10.5 12 6.5',
            stroke: 'currentColor',
            strokeWidth: 1.5,
            strokeLinecap: 'round',
            strokeLinejoin: 'round',
          })))
    }

    /** Row-level caret marking a row that has a second-level panel. */
    function SubCaret() {
      return h('span', { className: 'dsm-caret', 'aria-hidden': true },
        h('svg', { width: 10, height: 10, viewBox: '0 0 16 16', fill: 'none' },
          h('path', {
            d: 'M6.5 4 10.5 8 6.5 12',
            stroke: 'currentColor',
            strokeWidth: 1.6,
            strokeLinecap: 'round',
            strokeLinejoin: 'round',
          })))
    }

    /**
     * Translate one key from the package dictionary.
     * @param translate - locale-service translator, or undefined when the
     * locale service is absent.
     * @param key - dictionary key.
     * @param vars - placeholder values.
     * @returns localized copy, falling back to the Chinese dictionary.
     */
    function copy(translate, key, vars) {
      let text
      if (translate !== undefined) {
        try {
          text = translate(key)
        } catch {
          text = undefined
        }
      }
      if (text === undefined || text === null || text === '' || text === key) {
        text = DICT.zh[key] ?? key
      }
      if (vars !== undefined) {
        for (const [name, value] of Object.entries(vars)) text = text.replace('{' + name + '}', String(value))
      }
      return text
    }

    /** Re-render on locale changes so already-mounted menus follow a switch. */
    function useLocaleTranslate(locale) {
      const [, bump] = React.useState(0)
      React.useEffect(() => {
        if (locale === undefined || locale === null || typeof locale.subscribe !== 'function') return undefined
        return locale.subscribe(() => bump(n => n + 1))
      }, [locale])
      return React.useMemo(
        () => (locale === undefined || locale === null || typeof locale.bind !== 'function'
          ? key => copy(undefined, key)
          : key => copy(locale.bind(NS), key)),
        [locale],
      )
    }

    /**
     * Live catalogue of the skills installed on this machine.
     *
     * The list is Host truth, read through the `skills/list` Remote, so a skill
     * that is installed or removed shows up without reloading the app. The Host
     * forwards `plugin-manager/changed` and `agent-preset/selected` whenever
     * that catalogue moves, and `connection/reset` drops every cached Remote
     * value, so all three mark the cache stale and refetch.
     * @param fetchSkills - reads the session's human-invocable skills.
     */
    function createSkillStore(fetchSkills) {
      const listeners = new Set()
      let state = { status: 'idle', skills: [], failure: null }
      /** True when the cached list may no longer match the Host. */
      let stale = true
      /** Monotonic token: a superseded fetch never writes its result. */
      let generation = 0
      let sessionId = null
      /** Backoff of the readiness retry: a not-yet-open session answers later. */
      let retryTimer = null
      let retryAttempt = 0
      const RETRY_DELAYS = [400, 1000, 2000, 4000, 8000]

      const emit = () => {
        for (const listener of [...listeners]) {
          try {
            listener()
          } catch (error) {
            console.error('[dsh-slash-menu] skill listener failed:', error)
          }
        }
      }

      const write = next => {
        state = next
        emit()
      }

      const cancelRetry = () => {
        if (retryTimer !== null) {
          clearTimeout(retryTimer)
          retryTimer = null
        }
      }

      const scheduleRetry = () => {
        if (retryTimer !== null) return
        if (sessionId === null) return
        if (retryAttempt >= RETRY_DELAYS.length) return
        const delay = RETRY_DELAYS[retryAttempt]
        retryAttempt += 1
        retryTimer = setTimeout(() => {
          retryTimer = null
          stale = true
          load(sessionId)
        }, delay)
      }

      const load = id => {
        if (id === undefined || id === null) return
        sessionId = id
        if (!stale && state.status === 'ready') return
        const current = ++generation
        // Keep whatever was already read on screen while a refetch runs: a
        // transient Host failure must not blank a working list.
        if (state.status !== 'loading') write({ status: 'loading', skills: state.skills, failure: null })
        Promise.resolve()
          .then(() => fetchSkills(id))
          .then(skills => {
            if (current !== generation) return
            stale = false
            retryAttempt = 0
            cancelRetry()
            write({ status: 'ready', skills, failure: null })
          })
          .catch(error => {
            if (current !== generation) return
            // A rejected read is "no answer yet", not "no skills": keep the
            // last good list and retry, so a count that was correct never
            // collapses to zero because the session was still opening.
            if (state.skills.length > 0) {
              write({ status: 'ready', skills: state.skills, failure: error })
            } else {
              write({ status: 'failed', skills: [], failure: error })
            }
            console.error('[dsh-slash-menu] skill catalogue unavailable:', error)
            scheduleRetry()
          })
      }

      return {
        get: () => state,
        subscribe(listener) {
          listeners.add(listener)
          return () => { listeners.delete(listener) }
        },
        load,
        /**
         * The Host catalogue moved: drop the cache and refetch while someone is
         * watching, so an open panel updates in place.
         */
        invalidate() {
          stale = true
          generation += 1
          retryAttempt = 0
          cancelRetry()
          if (listeners.size > 0 && sessionId !== null) load(sessionId)
        },
      }
    }

    /**
     * Fixed-position placement that opens upward from the composer: the
     * composer is docked at the bottom, so a downward menu would be clipped.
     * @param rect - trigger bounding rect.
     * @returns fixed `left`/`bottom`/`maxHeight` style values plus the width
     * the second-level panel needs to clear.
     */
    function placement(rect) {
      const viewportWidth = window.innerWidth
      const viewportHeight = window.innerHeight
      const margin = 8
      const gap = 6
      // Match the CSS cap so a narrow window cannot push the menu off-screen.
      const width = Math.min(268, viewportWidth - margin * 2)
      let left = rect.left
      if (left + width > viewportWidth - margin) left = viewportWidth - width - margin
      if (left < margin) left = margin
      const spaceAbove = rect.top - gap - margin
      return {
        left: Math.round(left),
        bottom: Math.round(viewportHeight - (rect.top - gap)),
        width,
        // Never taller than the room above the trigger: the body scrolls.
        maxHeight: Math.min(420, Math.max(0, spaceAbove)),
      }
    }

    /**
     * Place the second-level panel beside the parent menu, preferring the right
     * edge and flipping to the left when the viewport has no room.
     *
     * Vertically it aligns with the hovered row, but it may never spill past
     * the parent menu: the composer sits right below the menu, and a panel
     * running down over the toolbar reads as detached from the row it belongs
     * to. So the menu's own top and bottom edges bound the panel, and a panel
     * that cannot fit beside its row slides up inside that band.
     * @param box - parent menu placement.
     * @param rowRect - hovered row bounding rect.
     * @param menuRect - parent menu bounding rect, when it is mounted.
     */
    function subPlacement(box, rowRect, menuRect) {
      const viewportWidth = window.innerWidth
      const viewportHeight = window.innerHeight
      const margin = 8
      const gap = 4
      const width = Math.min(268, viewportWidth - margin * 2)
      let left = box.left + box.width + gap
      if (left + width > viewportWidth - margin) {
        const flipped = box.left - width - gap
        left = flipped >= margin ? flipped : Math.max(margin, viewportWidth - width - margin)
      }
      const known = menuRect !== null && menuRect !== undefined
      // The menu's own band bounds the panel: hanging below the menu would put
      // the panel over the composer toolbar, which reads as detached.
      const ceiling = known ? Math.max(margin, Math.round(menuRect.top)) : margin
      const floor = known
        ? Math.min(viewportHeight - margin, Math.round(menuRect.bottom))
        : viewportHeight - margin
      const maxHeight = Math.max(120, Math.min(320, floor - ceiling))
      // Align with the hovered row. The panel's own 4px padding is subtracted
      // so its first item's text lines up with the row's label instead of
      // sitting one padding lower.
      const align = 4
      let top = Math.round(rowRect.top) - align
      // A panel taller than the room under its row must move up. A small slide
      // keeps it attached to the row; a large one would strand its top edge in
      // the middle of the menu, so such a panel starts flush with the menu's
      // own top edge and the two columns share a top line.
      const overflow = top + maxHeight - floor
      if (overflow > 0) top = overflow <= 32 ? floor - maxHeight : ceiling
      return {
        left: Math.round(left),
        top,
        width,
        maxHeight,
      }
    }

    /** The composer seat: trigger button plus its portalled dropdowns. */
    function SlashMenu(props) {
      const inputActions = props.inputActions
      // The seat contract always supplies `useInput`; calling it unconditionally
      // keeps the hook order stable across renders.
      const draft = props.useInput(state => state.draft)
      const locale = props.localeService
      const t = useLocaleTranslate(locale)

      const rootRef = React.useRef(null)
      const buttonRef = React.useRef(null)
      const menuRef = React.useRef(null)
      const subRef = React.useRef(null)
      /** Row DOM nodes, so the keyboard can anchor a second-level panel. */
      const rowRefs = React.useRef([])
      /** Element that owned focus when the menu opened (normally the draft editor). */
      const returnFocusRef = React.useRef(null)
      const [open, setOpen] = React.useState(false)
      const [box, setBox] = React.useState(null)
      const [active, setActive] = React.useState(0)
      /** Index of the row whose second-level panel is open, or null. */
      const [subFor, setSubFor] = React.useState(null)
      const [subActive, setSubActive] = React.useState(0)
      const [subBox, setSubBox] = React.useState(null)
      /** Mirrors of the state above for the window-level keyboard handler. */
      const activeRef = React.useRef(0)
      const subForRef = React.useRef(null)
      const subActiveRef = React.useRef(0)
      const boxRef = React.useRef(null)
      /** Draft mirror so the pick handler never re-registers the key listener. */
      const draftRef = React.useRef('')
      /** Hover intent timer, used only to debounce swapping an open panel. */
      const hoverTimer = React.useRef(null)
      /** Timer that hides a panel shortly after the pointer leaves its row. */
      const subCloseTimer = React.useRef(null)

      draftRef.current = draft ?? ''

      const rows = CATALOG

      /** The skills catalogue lives outside React, so a refetch survives a close. */
      const skillStore = props.skillStore
      const [skillState, setSkillState] = React.useState(() => skillStore.get())
      React.useEffect(() => skillStore.subscribe(() => { setSkillState(skillStore.get()) }), [skillStore])
      React.useEffect(() => {
        // A skill is only ever read while the menu is open, so the RPC waits
        // until someone can actually see the list.
        if (open) skillStore.load(props.sessionId)
      }, [open, props.sessionId, skillStore])

      /** Rows are resolved at render time so the skills panel stays live. */
      const optionsOf = React.useCallback(entry => {
        if (entry === undefined) return undefined
        if (entry.kind === 'skills') {
          return skillState.skills.map(skill => ({
            text: '/' + skill.name + ' ',
            desc: skill.description,
            // A user-only skill is not advertised to the model; the shipped
            // menu marks those, and so does this one.
            label: skill.modelInvocable ? undefined : 'skill.userOnly',
          }))
        }
        return entry.options
      }, [skillState.skills])

      const setActiveRow = React.useCallback(value => {
        const next = typeof value === 'function' ? value(activeRef.current) : value
        activeRef.current = next
        setActive(next)
      }, [])

      const setSub = React.useCallback((rowIndex, itemIndex) => {
        subForRef.current = rowIndex
        setSubFor(rowIndex)
        if (itemIndex !== undefined) {
          subActiveRef.current = itemIndex
          setSubActive(itemIndex)
        }
      }, [])

      const closeSub = React.useCallback(() => {
        subForRef.current = null
        setSubFor(null)
      }, [])

      const clearTimers = React.useCallback(() => {
        if (hoverTimer.current !== null) {
          clearTimeout(hoverTimer.current)
          hoverTimer.current = null
        }
        if (subCloseTimer.current !== null) {
          clearTimeout(subCloseTimer.current)
          subCloseTimer.current = null
        }
      }, [])

      const closeAll = React.useCallback(() => {
        clearTimers()
        closeSub()
        setOpen(false)
      }, [clearTimers, closeSub])

      const reposition = React.useCallback(() => {
        const node = buttonRef.current
        if (node === null) return
        const next = placement(node.getBoundingClientRect())
        boxRef.current = next
        setBox(next)
        // The panel is anchored to a row, so a moved menu invalidates it.
        clearTimers()
        subForRef.current = null
        setSubFor(null)
      }, [clearTimers])

      /** Put focus back where the menu found it, when that element still exists. */
      const restoreFocus = React.useCallback(() => {
        const previous = returnFocusRef.current
        returnFocusRef.current = null
        if (previous === null || previous === undefined) return
        if (typeof previous.focus !== 'function') return
        if (previous.isConnected === false) return
        previous.focus()
      }, [])

      /** Remember whatever owns focus right now, so a pick can hand it back. */
      const captureFocus = React.useCallback(() => {
        const current = document.activeElement
        returnFocusRef.current = current === null || current === document.body ? null : current
      }, [])

      const toggle = React.useCallback(() => {
        if (open) {
          closeAll()
          restoreFocus()
          return
        }
        const node = buttonRef.current
        if (node === null) return
        if (returnFocusRef.current === null) captureFocus()
        const next = placement(node.getBoundingClientRect())
        boxRef.current = next
        setBox(next)
        setActiveRow(0)
        closeSub()
        setOpen(true)
      }, [captureFocus, closeAll, closeSub, open, restoreFocus, setActiveRow])

      /**
       * Write one command into the draft and hand focus back to the editor so
       * the user can keep typing.
       *
       * A slash line is only adjudicated when the message STARTS with `/`, so
       * the token always goes to offset 0. Two shapes follow from the manual:
       *
       * - Text ending in a space (`/goal `, `/plan `, `/feedback `) leaves an
       *   open argument slot, so draft text already present becomes that
       *   argument — which is exactly what those forms want.
       * - A complete command (`/compact`, `/goal pause`, `/plan off`, …) takes
       *   no trailing text: `/goal pause after verification` is a NEW literal
       *   goal, not a pause. So it replaces the draft instead of fusing with it.
       *
       * A command is written as a CLAIM, not as text. `setDraft` also accepts
       * the semantic document (`{ text, command: { token } }`), and the shell
       * rebuilds the claim through the trigger pipeline: that rebuild is what
       * paints the blue command chip with its argument placeholder, and it is
       * the only public route to one (`insertText` is plain text by contract,
       * while the chip is a Lexical node). A token whose Host descriptor
       * declares no `leadingInput` block resolves no claim, so it stays the
       * literal token — which is how the shipped menu behaves for those too.
       * @param raw - command text; a trailing space marks an open argument slot.
       * @returns whether the editor accepted the insertion.
       */
      const insert = React.useCallback(raw => {
        if (inputActions === undefined || inputActions === null) {
          restoreFocus()
          return false
        }
        const current = draftRef.current
        const openSlot = raw.endsWith(' ')
        const spelling = raw.split(' ')[0]
        try {
          // A complete command owns the draft; an open slot keeps the text
          // already there as its argument.
          const text = raw + (openSlot ? current : '')
          // `references` is not optional to the shell's normalizer: it maps the
          // array before it ever looks at `command`, so an omitted key throws.
          inputActions.setDraft({ text, references: [], command: { token: spelling + ' ' } })
          restoreFocus()
          return true
        } catch {
          /* an older shell without the semantic draft: fall back to text */
        }
        let inserted = false
        try {
          const span = inputActions.captureInsertion()
          const head = span.start === 0 ? span : { ...span, start: 0, end: 0 }
          // A complete command owns the whole draft; an open slot only the head.
          const target = openSlot ? head : { ...head, end: current.length }
          inserted = inputActions.insertText(raw, target) === true
        } catch {
          inserted = false
        }
        if (!inserted) {
          try {
            inputActions.setDraft(openSlot ? raw + current : raw)
            inserted = true
          } catch {
            /* the editor refused the write; nothing else to try */
          }
        }
        restoreFocus()
        return inserted
      }, [inputActions, restoreFocus])

      /** Insert the row's plain command. */
      const pickRow = React.useCallback(entry => {
        // The skills row is a header, not a command: only its panel is pickable.
        if (entry.kind === 'skills') return false
        closeAll()
        return insert(entry.name)
      }, [closeAll, insert])

      /** Insert one second-level option. */
      const pickOption = React.useCallback(option => {
        closeAll()
        return insert(option.text)
      }, [closeAll, insert])

      /** Open the second-level panel for one row, anchored to its DOM node. */
      const openSub = React.useCallback((rowIndex, node) => {
        const entry = rows[rowIndex]
        const list = optionsOf(entry)
        if (list === undefined || node === null || node === undefined) return
        if (entry.kind === 'skills') skillStore.load(props.sessionId)
        const parent = boxRef.current
        if (parent === null) return
        const menuNode = menuRef.current
        setSubBox(subPlacement(
          parent,
          node.getBoundingClientRect(),
          menuNode === null ? null : menuNode.getBoundingClientRect(),
        ))
        setSub(rowIndex, 0)
      }, [optionsOf, props.sessionId, rows, setSub, skillStore])

      const cancelSubClose = React.useCallback(() => {
        if (subCloseTimer.current !== null) {
          clearTimeout(subCloseTimer.current)
          subCloseTimer.current = null
        }
      }, [])

      /** Drop a pending panel swap. */
      const cancelHover = React.useCallback(() => {
        if (hoverTimer.current !== null) {
          clearTimeout(hoverTimer.current)
          hoverTimer.current = null
        }
      }, [])

      /**
       * The pointer is on the panel: it owns the menu now. Both timers must
       * stop, otherwise a swap queued on the way over fires while the pointer
       * is already reading the panel. The row that owns the panel also takes
       * the highlight back, since the pointer crossed other rows to get here.
       */
      const holdSub = React.useCallback(() => {
        cancelSubClose()
        cancelHover()
        const owner = subForRef.current
        if (owner !== null) setActiveRow(owner)
      }, [cancelHover, cancelSubClose, setActiveRow])

      /** Leaving a row only hides the panel after a short grace period. */
      const scheduleSubClose = React.useCallback(() => {
        cancelSubClose()
        subCloseTimer.current = setTimeout(() => {
          subCloseTimer.current = null
          closeSub()
        }, 200)
      }, [cancelSubClose, closeSub])

      /**
       * Hovering a row adopts it and reveals its options. The first panel opens
       * at once, but swapping between two rows waits for the pointer to settle:
       * moving diagonally toward an open panel crosses the rows in between, and
       * an instant swap would retarget the panel out from under the pointer.
       */
      const hoverRow = React.useCallback((rowIndex, node) => {
        setActiveRow(rowIndex)
        cancelSubClose()
        const entry = rows[rowIndex]
        if (optionsOf(entry) === undefined) {
          cancelHover()
          // Crossing a plain row on the way to an open panel must not yank it
          // away, so only close immediately when nothing is showing.
          if (subForRef.current === null) closeSub()
          else scheduleSubClose()
          return
        }
        const reveal = () => {
          hoverTimer.current = null
          openSub(rowIndex, node)
        }
        if (subForRef.current === rowIndex) {
          cancelHover()
          return
        }
        cancelHover()
        if (subForRef.current === null) {
          reveal()
          return
        }
        hoverTimer.current = setTimeout(reveal, 220)
      }, [cancelHover, cancelSubClose, closeSub, openSub, optionsOf, rows, scheduleSubClose, setActiveRow])

      // While open: follow the composer on scroll/resize, dismiss on an
      // outside pointer press or Escape, and drive both panels from the
      // keyboard WITHOUT moving focus out of the draft editor. Focus stays
      // where the user was typing so the caret keeps its place and typing
      // continues to work after a pick.
      React.useEffect(() => {
        if (!open) return undefined
        const onPointerDown = event => {
          const target = event.target
          const root = rootRef.current
          const menu = menuRef.current
          const sub = subRef.current
          if (root !== null && root.contains(target)) return
          if (menu !== null && menu.contains(target)) return
          if (sub !== null && sub.contains(target)) return
          clearTimers()
          setOpen(false)
          closeSub()
          returnFocusRef.current = null
        }
        const onKeyDown = event => {
          // An IME composition owns the keyboard: its Enter commits a candidate,
          // it is not a menu pick, and its Process key must not dismiss the menu.
          if (event.isComposing || event.keyCode === 229) return
          const rowIndex = subForRef.current
          const options = rowIndex === null ? null : optionsOf(rows[rowIndex])
          if (event.key === 'Escape') {
            event.preventDefault()
            event.stopPropagation()
            if (rowIndex !== null) {
              closeSub()
              return
            }
            closeAll()
            restoreFocus()
            return
          }
          if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault()
            event.stopPropagation()
            const step = event.key === 'ArrowDown' ? 1 : -1
            if (options !== null && options !== undefined) {
              const next = (subActiveRef.current + step + options.length) % options.length
              subActiveRef.current = next
              setSubActive(next)
              return
            }
            setActiveRow(current => (current + step + rows.length) % rows.length)
            return
          }
          if (event.key === 'ArrowRight') {
            event.preventDefault()
            event.stopPropagation()
            if (rowIndex === null) {
              const index = activeRef.current
              openSub(index, rowRefs.current[index])
            }
            return
          }
          if (event.key === 'ArrowLeft') {
            event.preventDefault()
            event.stopPropagation()
            if (rowIndex !== null) closeSub()
            return
          }
          if (event.key === 'Home' || event.key === 'End') {
            event.preventDefault()
            event.stopPropagation()
            if (options !== null && options !== undefined) {
              const next = event.key === 'Home' ? 0 : options.length - 1
              subActiveRef.current = next
              setSubActive(next)
              return
            }
            setActiveRow(event.key === 'Home' ? 0 : rows.length - 1)
            return
          }
          if (event.key === 'Enter') {
            event.preventDefault()
            event.stopPropagation()
            if (options !== null && options !== undefined) {
              const option = options[subActiveRef.current]
              if (option !== undefined) pickOption(option)
              return
            }
            const entry = rows[activeRef.current]
            if (entry === undefined) return
            // A row with options opens its panel first, so Enter never guesses.
            if (optionsOf(entry) !== undefined) {
              openSub(activeRef.current, rowRefs.current[activeRef.current])
              return
            }
            pickRow(entry)
            return
          }
          if (event.key === 'Tab') {
            closeAll()
            returnFocusRef.current = null
            return
          }
          // Any other printable keystroke belongs to the editor: step aside and
          // let it through instead of swallowing the user's typing.
          if (event.key.length === 1 && event.ctrlKey === false && event.metaKey === false && event.altKey === false) {
            closeAll()
            returnFocusRef.current = null
          }
        }
        /**
         * Follow the composer as it moves. A scroll that originates INSIDE our
         * own panels is the user reading a long list (the skill catalogue), not
         * the composer moving — repositioning there would tear the panel down
         * mid-scroll, which reads as "the wheel does nothing".
         */
        const onScroll = event => {
          const target = event === undefined || event === null ? null : event.target
          if (target !== null && target !== window && target !== document) {
            const menu = menuRef.current
            const sub = subRef.current
            if (menu !== null && menu.contains(target)) return
            if (sub !== null && sub.contains(target)) return
          }
          reposition()
        }
        window.addEventListener('pointerdown', onPointerDown, true)
        window.addEventListener('keydown', onKeyDown, true)
        window.addEventListener('resize', onScroll)
        window.addEventListener('scroll', onScroll, true)
        // The composer card grows upward as the draft gains lines and the whole
        // seat is hidden while an activity panel is open, so track the anchor
        // element itself: follow its size, and close when it leaves the layout.
        let observer = null
        const anchor = rootRef.current
        if (anchor !== null && typeof ResizeObserver === 'function') {
          observer = new ResizeObserver(() => {
            if (anchor.isConnected === false || anchor.offsetParent === null) {
              clearTimers()
              setOpen(false)
              closeSub()
              returnFocusRef.current = null
              return
            }
            reposition()
          })
          observer.observe(anchor)
        }
        return () => {
          window.removeEventListener('pointerdown', onPointerDown, true)
          window.removeEventListener('keydown', onKeyDown, true)
          window.removeEventListener('resize', onScroll)
          window.removeEventListener('scroll', onScroll, true)
          if (observer !== null) observer.disconnect()
          clearTimers()
        }
      }, [clearTimers, closeAll, closeSub, open, openSub, pickOption, pickRow, reposition, restoreFocus, rows, setActiveRow])

      const trigger = h('div', { className: 'dsm-root', ref: rootRef },
        h('button', {
          type: 'button',
          ref: buttonRef,
          className: 'dsm-trigger',
          title: t('trigger'),
          'aria-label': t('trigger'),
          'aria-haspopup': 'menu',
          'aria-expanded': open ? 'true' : 'false',
          'aria-controls': open ? 'dsm-menu' : undefined,
          'aria-activedescendant': open
            ? (subFor === null
              ? 'dsm-opt-' + rowKey(rows[active].name)
              : 'dsm-sub-' + rowKey(rows[subFor].name) + '-' + subActive)
            : undefined,
          // Keep the draft editor's focus and caret when the button is pressed
          // with the mouse: record the current owner, then refuse the focus
          // shift (the click itself still fires).
          onPointerDown: event => {
            if (returnFocusRef.current === null) captureFocus()
            event.preventDefault()
          },
          onClick: toggle,
          onKeyDown: event => {
            if (event.key === 'ArrowDown' && !open) {
              event.preventDefault()
              toggle()
            }
          },
        },
        h('span', { className: 'dsm-glyph', 'aria-hidden': true }, '/'),
        h(Chevron, { open })))

      if (!open || box === null) return trigger

      /** The trailing hint of one row: a count for skills, else the copy. */
      const descOf = entry => {
        const key = rowKey(entry.name)
        if (entry.kind !== 'skills') return t('desc.' + key)
        if (skillState.status === 'loading' && skillState.skills.length === 0) return t('skill.loading')
        if (skillState.status === 'failed') return t('skill.failed')
        return String(skillState.skills.length)
      }

      let index = -1
      const body = []
      let group = null
      for (const entry of rows) {
        if (entry.group !== group) {
          group = entry.group
          body.push(h('div', { className: 'dsm-group', key: 'group-' + group }, t('group.' + group)))
        }
        index += 1
        const at = index
        const key = rowKey(entry.name)
        const hasOptions = optionsOf(entry) !== undefined
        // The skills row is a header: it never inserts anything, so it is not a
        // command and must not look clickable.
        const staticRow = entry.kind === 'skills'
        const classes = ['dsm-row']
        if (at === active) classes.push('active')
        if (staticRow) classes.push('dsm-row-static')
        body.push(h('button', {
          type: 'button',
          key: entry.name,
          id: 'dsm-opt-' + key,
          ref: node => { rowRefs.current[at] = node },
          role: 'menuitem',
          tabIndex: -1,
          'aria-haspopup': hasOptions ? 'menu' : undefined,
          'aria-expanded': hasOptions ? (subFor === at ? 'true' : 'false') : undefined,
          'aria-selected': at === active ? 'true' : 'false',
          'aria-disabled': staticRow ? 'true' : undefined,
          className: classes.join(' '),
          // Rows never take focus: the draft editor keeps it throughout, so the
          // caret survives the pick.
          onPointerDown: event => { event.preventDefault() },
          onMouseEnter: () => hoverRow(at, rowRefs.current[at]),
          onMouseLeave: () => {
            if (subForRef.current !== null) scheduleSubClose()
          },
          onClick: () => { if (!staticRow) pickRow(entry) },
        },
        h('span', { className: 'dsm-row-line' },
          h('span', { className: 'dsm-token' }, entry.name),
          entry.alias === null ? null : h('span', { className: 'dsm-alias' }, entry.alias),
          hasOptions ? h(SubCaret) : null),
        h('span', { className: 'dsm-desc' }, descOf(entry))))
      }

      const menu = h('div', {
        ref: menuRef,
        id: 'dsm-menu',
        className: 'dsm-menu',
        role: 'menu',
        tabIndex: -1,
        'aria-label': t('title'),
        style: { left: box.left + 'px', bottom: box.bottom + 'px', width: box.width + 'px', maxHeight: box.maxHeight + 'px' },
      },
      h('div', { className: 'dsm-head' },
        h('span', { className: 'dsm-head-title' }, t('title')),
        h('span', { className: 'dsm-head-count' }, String(rows.length))),
      h('div', { className: 'dsm-body' }, body),
      h('div', { className: 'dsm-foot' }, t('hint')))

      const parts = [trigger, createPortal(menu, document.body, 'slash-menu')]

      if (subFor !== null && subBox !== null) {
        const entry = rows[subFor]
        const key = rowKey(entry.name)
        const options = optionsOf(entry) ?? []
        const skillsPanel = entry.kind === 'skills'
        const items = options.map((option, at) => h('button', {
          type: 'button',
          key: option.text,
          id: 'dsm-sub-' + key + '-' + at,
          role: 'menuitem',
          tabIndex: -1,
          'aria-selected': at === subActive ? 'true' : 'false',
          className: at === subActive ? 'dsm-sub-item active' : 'dsm-sub-item',
          onPointerDown: event => { event.preventDefault() },
          onMouseEnter: () => {
            holdSub()
            subActiveRef.current = at
            setSubActive(at)
          },
          onClick: () => pickOption(option),
        },
        h('span', { className: 'dsm-sub-line' },
          h('span', { className: 'dsm-sub-token' }, option.text.trim()),
          option.slot === undefined ? null : h('span', { className: 'dsm-sub-slot' }, option.slot)),
        h('span', { className: 'dsm-sub-desc' },
          option.label === undefined ? option.desc : t(option.label))))

        if (items.length === 0) {
          items.push(h('div', {
            className: 'dsm-note',
            key: 'note',
          }, skillsPanel
            ? (skillState.status === 'failed'
              ? t('skill.failed')
              : (skillState.status === 'ready' ? t('skill.empty') : t('skill.loading')))
            : t('skill.empty')))
        }

        const submenu = h('div', {
          ref: subRef,
          className: 'dsm-submenu',
          role: 'menu',
          tabIndex: -1,
          'aria-label': t('label.' + key),
          style: { left: subBox.left + 'px', top: subBox.top + 'px', width: subBox.width + 'px', maxHeight: subBox.maxHeight + 'px' },
          onMouseEnter: holdSub,
          onMouseLeave: scheduleSubClose,
        },
        h('div', { className: 'dsm-sub-body' }, items))

        parts.push(createPortal(submenu, document.body, 'slash-menu-sub'))
      }

      return parts
    }

    return {
      // `locale` is a hard dependency: without it the plugin would capture an
      // undefined service and silently render Chinese in every language.
      // `remote.skills` supplies the live skill catalogue; a composition
      // without the Remote assembly simply does not mount this seat.
      inject: ['slots', 'locale', 'remote', 'remote.skills'],
      apply(ctx) {
        // Stylesheet owned by this plugin and removed with it.
        ctx.effect(() => {
          const tag = document.createElement('style')
          tag.dataset.plugin = 'dsh-slash-menu'
          tag.textContent = CSS
          document.head.appendChild(tag)
          return () => { tag.remove() }
        }, 'dsh-slash-menu: styles')

        // Bilingual copy through the locale service; the seat also receives the
        // service so an open menu follows a live language switch.
        const locale = ctx.get('locale')
        if (locale !== undefined && locale !== null && typeof locale.register === 'function') {
          ctx.effect(() => {
            const offs = []
            for (const [id, dict] of Object.entries(DICT)) {
              try {
                offs.push(locale.register(NS, id, dict))
              } catch (error) {
                console.error('[dsh-slash-menu] locale registration failed for ' + id, error)
              }
            }
            return () => { for (const off of offs) off() }
          }, 'dsh-slash-menu: locale')
        }

        const sessions = ctx.get('sessions')
        const remoteSkills = ctx.remote.skills

        /**
         * Read the skills this session can invoke. The RPC is only sent for a
         * retained, open session — the same guard the shipped `/` menu uses,
         * because the Host answers `skills/list` from the session's own cwd and
         * agent preset.
         *
         * Both guards below describe a session that is not READY yet, not a
         * session without skills: a restored session is retained a moment after
         * the composer first renders, and `openState` flips to `open` only once
         * its history is loaded. Resolving `[]` there would be indistinguishable
         * from "no skills installed" and would be cached as the answer, which is
         * how the count could collapse to zero and stay there. Reject instead:
         * the store treats a rejection as "no answer yet" and retries.
         */
        const fetchSkills = async sessionId => {
          if (sessions === undefined || sessions === null) {
            throw new Error('session service unavailable')
          }
          if (remoteSkills === undefined || remoteSkills === null) {
            throw new Error('skills Remote unavailable')
          }
          if (sessions.binding(sessionId) === undefined) {
            throw new Error('session "' + sessionId + '" is not retained yet')
          }
          const abort = new AbortController()
          return await sessions.using(sessionId, { source: 'slashMenuSkills', signal: abort.signal }, async reference => {
            abort.signal.throwIfAborted()
            const state = reference.binding.session.getSnapshot()
            if (state.openState !== 'open') {
              throw new Error('session "' + sessionId + '" is not open yet')
            }
            const result = await remoteSkills.list({ sessionId }, abort.signal)
            abort.signal.throwIfAborted()
            if (!result.ok) throw new Error('skills/list failed: ' + result.error.code + ': ' + result.error.message)
            return result.value.skills
          })
        }

        const skillStore = createSkillStore(fetchSkills)

        // Any of these means the installed-skill catalogue may have moved: a
        // plugin was installed or removed, the agent preset changed, or the
        // connection reset and every cached Remote value is gone.
        ctx.effect(() => {
          const offs = [
            ctx.remote.$on('plugin-manager/changed', () => skillStore.invalidate()),
            ctx.remote.$on('agent-preset/selected', () => skillStore.invalidate()),
            ctx.on('connection/reset', () => skillStore.invalidate()),
          ]
          return () => { for (const off of offs) if (typeof off === 'function') off() }
        }, 'dsh-slash-menu: skill invalidation')

        ctx.slots.inject('conversation.input.right', () => ctx.slots.register({
          name: 'conversation.input.right',
          id: ENTRY_ID,
          order: 5,
        }, props => h(SlashMenu, { ...props, localeService: locale, skillStore })))
      },
    }
  },
})
