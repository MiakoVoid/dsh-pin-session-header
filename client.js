window.__ModuleLoader__.load({
  id: 'dsh-pin-session-header',
  factory(require) {
    const React = require('react')
    const { createPortal } = require('react-dom')
    const h = React.createElement

    const NS = 'pinSessionHeader'
    const RECENT_LIMIT = 5
    const WEEK_MS = 7 * 24 * 60 * 60 * 1000
    const RECENT_HOST_ATTR = 'data-dsh-recent-host'
    const VIRTUAL_HOST_ATTR = 'data-dsh-vgroup-host'
    const SESSION_DRAG_MIME = 'application/x-dsh-session'
    const GROUP_DRAG_MIME = 'application/x-dsh-vgroup'
    const GROUPS_ROUTE = '/__dsh-pin-session-header/groups'
    const GROUP_NAME_LIMIT = 40
    let activeSessionDrag = null
    let activeGroupDrag = null
    const zh = {
      pin: '置顶会话',
      unpin: '取消置顶',
      pinFailed: '置顶失败，请稍后重试',
      unpinFailed: '取消置顶失败，请稍后重试',
      archive: '归档会话',
      archiveFailed: '归档失败，请稍后重试',
      archiveRunning: '会话仍在运行，请从 ⋯ 菜单中归档',
      more: '更多操作',
      recentTitle: '最近',
      recentExpand: '展开其余 {n} 个会话',
      recentCollapse: '收起',
      pinnedIndicator: '已置顶',
      timeNow: '刚刚',
      timeMinutes: '{n}分钟',
      timeHours: '{n}小时',
      timeDays: '{n}天',
      timeMonths: '{n}个月',
      timeYears: '{n}年',
      newGroup: '新建分组',
      groupNamePlaceholder: '分组名称',
      newSessionLabel: '新会话',
      groupNewSession: '在分组中新开会话',
      groupNewSessionFailed: '新建会话失败，请稍后重试',
      addSessions: '添加或移除会话',
      renameGroup: '重命名分组',
      deleteGroup: '删除分组',
      deleteGroupHint: '删除分组（会话保留）',
      noSessions: '此工作区暂无可加入的会话',
      pickSessionsHint: '一个会话只能属于一个分组',
      untitled: '未命名会话',
    }
    const en = {
      pin: 'Pin session',
      unpin: 'Unpin session',
      pinFailed: 'Pin failed. Try again later.',
      unpinFailed: 'Unpin failed. Try again later.',
      archive: 'Archive session',
      archiveFailed: 'Archive failed. Try again later.',
      archiveRunning: 'Session is still running. Archive it from the ⋯ menu.',
      more: 'More actions',
      recentTitle: 'Recent',
      recentExpand: 'Show {n} more sessions',
      recentCollapse: 'Collapse',
      pinnedIndicator: 'Pinned',
      timeNow: 'now',
      timeMinutes: '{n}min',
      timeHours: '{n}h',
      timeDays: '{n}d',
      timeMonths: '{n}mo',
      timeYears: '{n}y',
      newGroup: 'New group',
      groupNamePlaceholder: 'Group name',
      newSessionLabel: 'New session',
      groupNewSession: 'New session in this group',
      groupNewSessionFailed: 'Could not start a new session. Try again later.',
      addSessions: 'Add or remove sessions',
      renameGroup: 'Rename group',
      deleteGroup: 'Delete group',
      deleteGroupHint: 'Delete group (sessions kept)',
      noSessions: 'No sessions available in this workspace',
      pickSessionsHint: 'A session belongs to one group at a time',
      untitled: 'Untitled session',
    }

    const CSS = `
.dsh-pin-header-root{position:relative;display:inline-flex;flex:none}
.dsh-pin-header-button{display:inline-flex;flex:none;align-items:center;justify-content:center;width:28px;height:28px;padding:0;border:0;border-radius:28px;background:transparent;color:var(--dsw-alias-label-tertiary);cursor:pointer}
.dsh-pin-header-button[data-pinned='true']{color:var(--dsw-alias-label-primary)}
.dsh-pin-header-button:focus-visible{color:var(--dsw-alias-label-secondary);background:var(--dsw-alias-interactive-bg-hover);outline:none}
@media (hover:hover){.dsh-pin-header-button:hover{color:var(--dsw-alias-label-secondary);background:var(--dsw-alias-interactive-bg-hover)}}
.dsh-pin-header-button svg{display:block;flex:none}
.dsh-pin-header-error{position:absolute;top:calc(100% + 6px);right:0;z-index:20;padding:4px 8px;border-radius:8px;background:var(--dsw-specific-menu);box-shadow:var(--dsw-elevation-prominent);color:var(--dsw-alias-label-primary);font-size:12px;line-height:1.4;white-space:nowrap}
`

    const RECENT_CSS = `
.dsh-recent-host{display:block;flex:none;min-width:0}
.dsh-recent-section{flex:none;display:flex;flex-direction:column;padding-bottom:0;box-sizing:border-box}
.dsh-recent-heading{position:relative;left:-1px;display:flex;align-items:center;height:36px;margin:0;padding:0 0 0 var(--dsh-sidebar-row-padding,8px);color:var(--dsw-alias-label-tertiary);font:inherit;font-size:inherit;font-weight:inherit;line-height:20px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;box-sizing:border-box}
.dsh-recent-list{display:flex;flex-direction:column;gap:2px}
.dsh-recent-row{display:flex;align-items:center;gap:0;width:100%;height:32px;margin:0;padding:0 8px;padding-inline-start:calc(var(--dsh-sidebar-row-padding,8px) - var(--dsh-sidebar-paint-inset,0px));border-inline:var(--dsh-sidebar-paint-inset,0px) solid transparent;border-radius:var(--dsw-radius-md);background-clip:padding-box;box-sizing:border-box;color:var(--dsw-alias-label-primary);cursor:pointer;user-select:none}
.dsh-recent-row-main{display:flex;flex:1;min-width:0;align-items:center;height:100%;margin:0;padding:0;border:0;background:transparent;color:inherit;font:inherit;text-align:left;cursor:pointer;box-sizing:border-box}
.dsh-recent-row-main:focus-visible{outline:none}
.dsh-recent-slot{flex:none;width:16px;height:20px;display:inline-flex;align-items:center;justify-content:center;color:var(--dsw-alias-label-tertiary)}
.dsh-recent-dot{position:relative;display:inline-block;flex:none;width:10px;height:10px;color:var(--dsw-alias-state-idle-primary)}
.dsh-recent-dot::after{content:'';position:absolute;inset:20%;border-radius:50%;background:currentColor}
.dsh-recent-dot[data-state='done']{color:var(--dsw-alias-state-success-primary)}
.dsh-recent-dot[data-state='warning']{color:var(--dsw-alias-state-warn-primary)}
.dsh-recent-dot[data-state='error']{color:var(--dsw-alias-state-error-primary)}
.dsh-recent-dot[data-state='ongoing']{width:14px;height:14px;color:var(--dsw-alias-label-tertiary)}
.dsh-recent-dot[data-state='ongoing']::after{inset:2px;border:2px solid currentColor;border-radius:50%;background:transparent;opacity:.25}
.dsh-recent-dot[data-state='ongoing']::before{content:'';position:absolute;z-index:1;inset:2px;border:2px solid transparent;border-top-color:currentColor;border-radius:50%;animation:dsh-recent-spin 1.5s linear infinite}
@keyframes dsh-recent-spin{to{transform:rotate(360deg)}}
.dsh-recent-title{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;margin:0 12px 0 var(--dsh-sidebar-label-gap,4px)}
.dsh-recent-row:hover .dsh-recent-title,.dsh-recent-row:focus-within .dsh-recent-title,.dsh-recent-row[data-selected='true'] .dsh-recent-title{text-overflow:clip}
.dsh-recent-resting{flex:none;display:inline-flex;align-items:center;gap:6px;color:var(--dsw-alias-label-tertiary)}
.dsh-recent-pin-indicator{display:inline-flex;flex:none;align-items:center;justify-content:center;width:16px;height:20px;margin-left:0;color:var(--dsw-alias-label-caption)}
.dsh-recent-time{flex:none;white-space:nowrap;font-size:10px;line-height:16px;color:var(--dsw-alias-label-tertiary);margin-inline-end:-1px}
.dsh-recent-actions{flex:none;display:none;align-items:center;gap:12px;height:20px;margin-left:1px}
.dsh-recent-row:focus-within{background:var(--dsw-alias-interactive-bg-hover)}
.dsh-recent-row[data-selected='true']{background:var(--dsw-alias-interactive-bg-hover)}
@media (hover:hover){.dsh-recent-row:hover{background:var(--dsw-alias-interactive-bg-hover)}}
.dsh-recent-row:hover .dsh-recent-resting,.dsh-recent-row:focus-within .dsh-recent-resting,.dsh-recent-row[data-selected='true'] .dsh-recent-resting{display:none}
.dsh-recent-row:hover .dsh-recent-actions,.dsh-recent-row:focus-within .dsh-recent-actions,.dsh-recent-row[data-selected='true'] .dsh-recent-actions{display:inline-flex}
@media (hover:none){.dsh-recent-actions{display:inline-flex}.dsh-recent-resting{display:none}}
.dsh-recent-icon-button{display:inline-flex;flex:none;align-items:center;justify-content:center;width:24px;height:24px;margin:-4px;padding:0;border:0;border-radius:var(--dsw-radius-xs,6px);background:transparent;color:var(--dsw-alias-label-tertiary);cursor:pointer}
.dsh-recent-icon-button[data-pinned='true']{color:var(--dsw-alias-label-primary)}
.dsh-recent-icon-button:focus-visible{color:var(--dsw-alias-label-primary);background:var(--dsw-alias-interactive-bg-hover);outline:none}
@media (hover:hover){.dsh-recent-icon-button:hover{color:var(--dsw-alias-label-primary);background:var(--dsw-alias-interactive-bg-hover)}}
.dsh-recent-icon-button svg{display:block;flex:none}
.dsh-recent-overflow{width:100%;height:28px;border:none;border-radius:var(--dsw-radius-sm,6px);padding:0 var(--dsh-sidebar-row-padding,8px) 0 calc(var(--dsh-sidebar-row-padding,8px) + 16px + var(--dsh-sidebar-label-gap,4px));background:transparent;cursor:pointer;text-align:left;font:inherit;font-size:12px;color:var(--dsw-alias-label-tertiary)}
@media (hover:hover){.dsh-recent-overflow:hover{background:transparent;color:var(--dsw-alias-label-secondary)}}
.dsh-recent-overflow:focus-visible{color:var(--dsw-alias-label-secondary);outline:none}
.dsh-recent-error{padding:2px 8px 0 var(--dsh-sidebar-row-padding,8px);color:var(--dsw-alias-label-caption);font-size:12px;line-height:1.4}
`

    const VIRTUAL_CSS = `
.dsh-vgroup-host{display:block;min-width:0}
.dsh-vgroup{margin-top:2px}
.dsh-vgroup-folder{display:flex;align-items:center;gap:0;height:32px;margin:0;padding:0 8px;padding-inline-start:calc(var(--dsh-sidebar-row-padding,8px) - var(--dsh-sidebar-paint-inset,0px) + var(--dsh-workspace-indent,0px) + 8px);border-inline:var(--dsh-sidebar-paint-inset,0px) solid transparent;background-clip:padding-box;border-radius:var(--dsw-radius-md,12px);box-sizing:border-box;user-select:none;color:var(--dsw-alias-label-primary)}
.dsh-vgroup-folder:hover,.dsh-vgroup-folder:focus-within{background:var(--dsw-alias-interactive-bg-hover)}
.dsh-vgroup-toggle{display:flex;align-items:center;flex:1;min-width:0;height:100%;gap:4px;padding:0;border:0;background:transparent;color:inherit;font:inherit;text-align:left;cursor:pointer}
.dsh-vgroup-toggle:focus-visible{outline:none}
.dsh-vgroup-chevron{display:inline-flex;flex:none;align-items:center;justify-content:center;width:16px;height:16px;color:var(--dsw-alias-label-tertiary)}
.dsh-vgroup-folder-icon{display:inline-flex;flex:none;align-items:center;justify-content:center;width:16px;height:16px;margin-left:4px;color:var(--dsw-alias-label-tertiary)}
.dsh-vgroup-name{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;margin-left:4px;font-size:inherit}
.dsh-vgroup-actions{display:none;flex:none;align-items:center;gap:12px;height:20px;margin-left:4px}
.dsh-vgroup-folder:hover .dsh-vgroup-actions,.dsh-vgroup-folder:focus-within .dsh-vgroup-actions{display:inline-flex}
@media (hover:none){.dsh-vgroup-actions{display:inline-flex}}
.dsh-vgroup-icon-button{display:inline-flex;flex:none;align-items:center;justify-content:center;width:24px;height:24px;margin:-4px;padding:0;border:0;border-radius:var(--dsw-radius-xs,6px);background:transparent;color:var(--dsw-alias-label-tertiary);cursor:pointer}
.dsh-vgroup-icon-button:focus-visible{color:var(--dsw-alias-label-primary);background:var(--dsw-alias-interactive-bg-hover);outline:none}
@media (hover:hover){.dsh-vgroup-icon-button:hover{color:var(--dsw-alias-label-primary);background:var(--dsw-alias-interactive-bg-hover)}}
.dsh-vgroup-icon-button:disabled{opacity:.45;cursor:default}
.dsh-vgroup-icon-button svg{display:block;flex:none}
.dsh-vgroup-input{flex:1;min-width:0;height:24px;margin-left:4px;padding:0 6px;border:1px solid var(--dsw-alias-border-l2,var(--dsw-alias-border-l1));border-radius:var(--dsw-radius-xs,6px);background:var(--dsw-alias-bg-base,transparent);color:var(--dsw-alias-label-primary);font:inherit;outline:none;box-sizing:border-box}
.dsh-vgroup-input:focus{border-color:var(--dsw-alias-label-tertiary)}
.dsh-vgroup-header-slot{display:inline-flex;flex:none;align-items:center;min-width:0}
.dsh-vgroup-header-add{display:inline-flex;flex:none;align-items:center;justify-content:center;width:24px;height:24px;margin:-4px;padding:0;border:0;border-radius:var(--dsw-radius-xs,6px);background:transparent;color:var(--dsw-alias-label-tertiary);cursor:pointer}
.dsh-vgroup-header-add:hover,.dsh-vgroup-header-add:focus-visible{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary);outline:none}
.dsh-vgroup-header-input{flex:none;width:88px;height:22px;margin:0;padding:0 4px;border:1px solid var(--dsw-alias-border-l2,var(--dsw-alias-border-l1));border-radius:var(--dsw-radius-xs,6px);background:var(--dsw-alias-bg-base,transparent);color:var(--dsw-alias-label-primary);font:inherit;font-size:12px;outline:none;box-sizing:border-box}
.dsh-vgroup-header-input:focus{border-color:var(--dsw-alias-label-tertiary)}
.dsh-vgroup-sessions{display:flex;flex-direction:column;gap:2px}
.dsh-vgroup-sessions .dsh-recent-row{padding-inline-start:calc(var(--dsh-sidebar-row-padding,8px) - var(--dsh-sidebar-paint-inset,0px) + var(--dsh-workspace-indent,0px) + 16px)}
.dsh-vgroup-picker{display:flex;flex-direction:column;gap:2px;margin:2px 0 4px;padding:4px;border:1px solid var(--dsw-alias-border-l1,transparent);border-radius:var(--dsw-radius-md,12px);background:var(--dsw-alias-bg-base,transparent);box-sizing:border-box}
.dsh-vgroup-picker-hint{padding:2px 6px;color:var(--dsw-alias-label-caption,var(--dsw-alias-label-tertiary));font-size:11px;line-height:1.4}
.dsh-vgroup-empty{padding:4px 6px;color:var(--dsw-alias-label-tertiary);font-size:12px;line-height:1.4}
.dsh-vgroup-pick{display:flex;align-items:center;gap:6px;width:100%;min-height:28px;padding:2px 6px;border:0;border-radius:var(--dsw-radius-xs,6px);background:transparent;color:var(--dsw-alias-label-primary);font:inherit;font-size:12px;text-align:left;cursor:pointer}
.dsh-vgroup-pick:hover,.dsh-vgroup-pick:focus-visible{background:var(--dsw-alias-interactive-bg-hover);outline:none}
.dsh-vgroup-check{display:inline-flex;flex:none;align-items:center;justify-content:center;width:14px;height:14px;border:1px solid var(--dsw-alias-border-l3,var(--dsw-alias-label-tertiary));border-radius:4px;box-sizing:border-box;color:var(--dsw-alias-label-primary);font-size:10px;line-height:1}
.dsh-vgroup-pick[aria-checked='true'] .dsh-vgroup-check{background:var(--dsw-alias-label-primary);border-color:var(--dsw-alias-label-primary);color:var(--dsw-alias-bg-base,#fff)}
.dsh-vgroup-pick-title{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dsh-vgroup-error{padding:2px 8px 0 calc(var(--dsh-sidebar-row-padding,8px) + 8px);color:var(--dsw-alias-label-caption);font-size:12px;line-height:1.4}
.dsh-vgroup-folder.dsh-vgroup-drop{background:var(--dsw-alias-interactive-bg-hover);box-shadow:inset 0 0 0 1px var(--dsw-alias-border-l2,var(--dsw-alias-border-l3,transparent))}
.dsh-vgroup-folder.dsh-vgroup-drop-before{box-shadow:inset 0 2px 0 0 var(--dsw-alias-label-tertiary)}
.dsh-vgroup-folder.dsh-vgroup-drop-after{box-shadow:inset 0 -2px 0 0 var(--dsw-alias-label-tertiary)}
[data-sidebar-list-area] [role="tree"] [data-row-key^="workspace:"][data-dsh-vgroup-dropout]{background:var(--dsw-alias-interactive-bg-hover);box-shadow:inset 0 0 0 1px var(--dsw-alias-border-l2,var(--dsw-alias-border-l3,transparent))}
[data-sidebar-list-area] [role="tree"] [data-row-key^="workspace:"]:has(.dsh-vgroup-header-input) > span:last-child{display:inline-flex}
[data-sidebar-list-area] [role="tree"] [data-row-key^="session:"][data-dsh-vgroup-hidden]{display:none!important}
`

    function isPlainObject(value) {
      return value !== null && typeof value === 'object' && !Array.isArray(value)
    }

    function cleanGroupName(value) {
      return typeof value === 'string' ? value.trim().slice(0, GROUP_NAME_LIMIT) : ''
    }

    /** Accepts only the stored shape and keeps group membership as unique strings. */
    function normalizeGroupState(value) {
      const result = {}
      if (!isPlainObject(value) || value.version !== 1 || !isPlainObject(value.workspaces)) return result
      for (const [workspaceId, groups] of Object.entries(value.workspaces)) {
        if (!Array.isArray(groups) || !workspaceId) continue
        const clean = []
        const ids = new Set()
        for (const group of groups) {
          if (!isPlainObject(group) || typeof group.id !== 'string' || !group.id || ids.has(group.id)) continue
          const name = cleanGroupName(group.name)
          if (!name) continue
          ids.add(group.id)
          const sessionIds = Array.isArray(group.sessionIds)
            ? Array.from(new Set(group.sessionIds.filter(id => typeof id === 'string' && id)))
            : []
          clean.push({ id: group.id, name, collapsed: group.collapsed === true, sessionIds })
        }
        if (clean.length > 0) result[workspaceId] = clean
      }
      return result
    }

    function createGroupStore(options) {
      const opts = options || {}
      const route = opts.route || GROUPS_ROUTE
      if (typeof opts.fetch === 'function') {
        // An explicit transport belongs to the caller (tests).
      } else {
        opts.fetch = typeof fetch === 'function' ? fetch : null
      }
      const fetchImpl = opts.fetch
      let state = {}
      const dirtyWorkspaces = new Set()
      let saving = Promise.resolve()
      const listeners = new Set()
      const snapshot = () => state
      const emit = () => { for (const listener of Array.from(listeners)) listener() }
      const subscribe = listener => {
        listeners.add(listener)
        return () => { listeners.delete(listener) }
      }
      const headers = () => ({ 'content-type': 'application/json', 'x-dsh-plugin': 'pin-session-header' })
      const save = () => {
        if (!fetchImpl) return
        const payload = JSON.stringify({ version: 1, workspaces: state })
        saving = saving
          .then(() => fetchImpl(route, { method: 'POST', credentials: 'same-origin', headers: headers(), body: payload }))
          .then(response => { if (!response || !response.ok) throw new Error('save failed') })
          .catch(() => {})
      }
      const update = (workspaceId, groups) => {
        if (!workspaceId) return
        const next = { ...state }
        if (groups.length > 0) next[workspaceId] = groups
        else delete next[workspaceId]
        state = next
        dirtyWorkspaces.add(workspaceId)
        emit()
        save()
      }
      const mutate = (workspaceId, change) => {
        const current = state[workspaceId] || []
        const groups = change(current)
        if (groups === current) return
        update(workspaceId, groups)
      }
      const load = () => {
        if (!fetchImpl) return Promise.resolve()
        return Promise.resolve()
          .then(() => fetchImpl(route, { credentials: 'same-origin', headers: headers() }))
          .then(response => response && response.ok ? response.json() : null)
          .then(value => {
            const incoming = normalizeGroupState(value)
            const merged = { ...incoming, ...state }
            for (const workspaceId of dirtyWorkspaces) {
              if (Object.prototype.hasOwnProperty.call(state, workspaceId)) merged[workspaceId] = state[workspaceId]
              else delete merged[workspaceId]
            }
            state = merged
            emit()
          })
          .catch(() => {})
      }
      return {
        snapshot,
        subscribe,
        load,
        createGroup(workspaceId, name) {
          const clean = cleanGroupName(name)
          if (!clean) return
          const id = `g-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
          mutate(workspaceId, current => [...current, { id, name: clean, collapsed: false, sessionIds: [] }])
        },
        renameGroup(workspaceId, groupId, name) {
          const clean = cleanGroupName(name)
          if (!clean) return
          mutate(workspaceId, current => current.map(group => group.id === groupId ? { ...group, name: clean } : group))
        },
        deleteGroup(workspaceId, groupId) {
          mutate(workspaceId, current => current.filter(group => group.id !== groupId))
        },
        toggleGroup(workspaceId, groupId) {
          mutate(workspaceId, current => current.map(group => group.id === groupId ? { ...group, collapsed: !group.collapsed } : group))
        },
        assignSession(workspaceId, groupId, sessionId, checked) {
          mutate(workspaceId, current => current.map(group => {
            if (group.id === groupId) {
              const ids = checked
                ? [...group.sessionIds.filter(id => id !== sessionId), sessionId]
                : group.sessionIds.filter(id => id !== sessionId)
              return { ...group, sessionIds: ids }
            }
            if (checked && group.sessionIds.includes(sessionId)) {
              return { ...group, sessionIds: group.sessionIds.filter(id => id !== sessionId) }
            }
            return group
          }))
        },
        removeSession(workspaceId, sessionId) {
          mutate(workspaceId, current => {
            let changed = false
            const next = current.map(group => {
              if (!group.sessionIds.includes(sessionId)) return group
              changed = true
              return { ...group, sessionIds: group.sessionIds.filter(id => id !== sessionId) }
            })
            return changed ? next : current
          })
        },
        moveGroup(workspaceId, sourceId, targetId, after) {
          mutate(workspaceId, current => {
            if (sourceId === targetId) return current
            const sourceIndex = current.findIndex(group => group.id === sourceId)
            const targetIndex = current.findIndex(group => group.id === targetId)
            if (sourceIndex < 0 || targetIndex < 0) return current
            const source = current[sourceIndex]
            const rest = current.filter(group => group.id !== sourceId)
            let index = rest.findIndex(group => group.id === targetId)
            if (index < 0) return current
            if (after) index += 1
            return [...rest.slice(0, index), source, ...rest.slice(index)]
          })
        },
      }
    }

    /** One stable sidebar store shared by the Recent section and every virtual group host. */
    const groupStore = createGroupStore()

    function PinIcon(props) {
      const size = props.size || 16
      return h('svg', {
        width: size,
        height: size,
        viewBox: '0 0 16 16',
        fill: 'none',
        strokeWidth: 1,
        'aria-hidden': true,
      },
      h('path', {
        d: 'M9.96976 1.70572L13.1554 3.93629L10.9019 8.12317L11.5158 11.605L10.7192 12.7427L2.52767 7.00693L3.3243 5.86922L6.80612 5.25528L9.96976 1.70572Z',
        stroke: 'currentColor',
        strokeLinejoin: 'round',
        fill: props.filled ? 'currentColor' : 'none',
        vectorEffect: 'non-scaling-stroke',
      }),
      h('path', {
        d: 'M6.05285 9.47511C6.27284 9.16094 6.70586 9.08458 7.02003 9.30457C7.3342 9.52455 7.41055 9.95757 7.19057 10.2717L3.98587 14.4708L3.21223 13.9291L6.05285 9.47511Z',
        fill: 'currentColor',
      }))
    }

    function ArchiveIcon(props) {
      const size = props.size || 16
      return h('svg', {
        width: size,
        height: size,
        viewBox: '0 0 16 16',
        fill: 'none',
        strokeWidth: 1,
        'aria-hidden': true,
      },
      h('path', { d: 'M13.5 2.5H2.5C1.94772 2.5 1.5 2.94772 1.5 3.5V4.5C1.5 5.05228 1.94772 5.5 2.5 5.5H13.5C14.0523 5.5 14.5 5.05228 14.5 4.5V3.5C14.5 2.94772 14.0523 2.5 13.5 2.5Z', stroke: 'currentColor', vectorEffect: 'non-scaling-stroke' }),
      h('path', { d: 'M2.5 5.5V13.5C2.5 13.7652 2.60536 14.0196 2.79289 14.2071C2.98043 14.3946 3.23478 14.5 3.5 14.5H12.5C12.7652 14.5 13.0196 14.3946 13.2071 14.2071C13.3946 14.0196 13.5 13.7652 13.5 13.5V5.5', stroke: 'currentColor', vectorEffect: 'non-scaling-stroke' }),
      h('path', { d: 'M6.5 9.5H9.5', stroke: 'currentColor', vectorEffect: 'non-scaling-stroke' }))
    }

    function MoreIcon(props) {
      const size = props.size || 16
      return h('svg', {
        width: size,
        height: size,
        viewBox: '0 0 16 16',
        fill: 'currentColor',
        'aria-hidden': true,
      },
      h('circle', { cx: 3.5, cy: 8, r: 1.2 }),
      h('circle', { cx: 8, cy: 8, r: 1.2 }),
      h('circle', { cx: 12.5, cy: 8, r: 1.2 }))
    }

    function PinSessionHeaderButton(props) {
      const { sessionId, useWorkspaces, useSessionAccess, pin, unpin, t } = props
      const pinned = useWorkspaces(snapshot => snapshot.pinnedSessionIds.includes(sessionId))
      const archived = useWorkspaces(snapshot => snapshot.archivedSessionIds.includes(sessionId))
      const allowed = useSessionAccess(sessionId, pinned ? 'workspace/unpinSession' : 'workspace/pinSession')
      const [error, setError] = React.useState(null)
      const errorTimer = React.useRef(null)
      React.useEffect(() => () => {
        if (errorTimer.current) clearTimeout(errorTimer.current)
      }, [])
      if (archived || !allowed) return null

      const label = t(pinned ? 'unpin' : 'pin')
      const onClick = () => {
        if (errorTimer.current) clearTimeout(errorTimer.current)
        Promise.resolve(pinned ? unpin(sessionId) : pin(sessionId)).then(() => {
          setError(null)
        }, () => {
          setError(pinned ? 'unpinFailed' : 'pinFailed')
          errorTimer.current = setTimeout(() => setError(null), 3000)
        })
      }

      return h(React.Fragment, null,
        h('style', null, CSS),
        h('span', { className: 'dsh-pin-header-root' },
          h('button', {
            type: 'button',
            className: 'dsh-pin-header-button',
            'data-pinned': pinned ? 'true' : undefined,
            'aria-label': label,
            'aria-pressed': pinned,
            title: label,
            onClick,
          }, h(PinIcon, { filled: pinned })),
          error && h('span', { className: 'dsh-pin-header-error', role: 'status' }, t(error))))
    }

    /** Pinned rows first, then the most recently updated ordinary rows, all within one week. */
    function selectRecentRows(list, workspaceSnapshot, limit, now = Date.now()) {
      const byId = list && list.byId ? list.byId : {}
      const archived = new Set(workspaceSnapshot.archivedSessionIds || [])
      const pinnedIds = workspaceSnapshot.pinnedSessionIds || []
      const pinnedSet = new Set(pinnedIds)
      const cutoff = now - WEEK_MS
      const isRecent = summary => (Number(summary.updatedAt) || 0) >= cutoff
      const rows = []
      const seen = new Set()
      for (const id of pinnedIds) {
        const summary = byId[id]
        if (!summary || summary.blank || archived.has(id) || seen.has(id) || !isRecent(summary)) continue
        seen.add(id)
        rows.push({ summary, pinned: true })
      }
      const recent = Object.values(byId)
        .filter(summary => summary && !summary.blank && !archived.has(summary.id)
          && !pinnedSet.has(summary.id) && summary.parentId === undefined && isRecent(summary))
        .sort((left, right) => (Number(right.updatedAt) || 0) - (Number(left.updatedAt) || 0))
        .slice(0, limit)
      for (const summary of recent) rows.push({ summary, pinned: false })
      return rows
    }

    /** Slice the Recent rows shown for the current reveal count. */
    function visibleRecentRows(rows, count) {
      return rows.slice(0, Math.max(0, count))
    }

    /** Reveal Recent rows in batches of five; collapse once everything is visible. */
    function nextRecentLimit(current, total, step = RECENT_LIMIT) {
      return current >= total ? RECENT_LIMIT : Math.min(current + step, total)
    }

    function sessionTitle(summary) {
      return summary.displayTitle || summary.title || summary.id
    }

    function currentSessionId(list) {
      const byId = list && list.byId ? list.byId : {}
      let session = Object.values(byId).find(row => (row.retainedBy && row.retainedBy.mainView || 0) > 0)
      const seen = new Set()
      while ((session?.origin === 'subagent' || session?.origin === 'side')
        && session.parentId !== undefined && !seen.has(session.id)) {
        seen.add(session.id)
        const parent = byId[session.parentId]
        if (!parent) break
        session = parent
      }
      return session?.id
    }

    function relativeTime(at, now) {
      const MIN = 60_000
      const HOUR = 3_600_000
      const DAY = 86_400_000
      const diff = Math.max(0, now - (Number(at) || 0))
      if (diff < MIN) return { unit: 'Now', n: 0 }
      if (diff < HOUR) return { unit: 'Minutes', n: Math.floor(diff / MIN) }
      if (diff < DAY) return { unit: 'Hours', n: Math.floor(diff / HOUR) }
      if (diff < 30 * DAY) return { unit: 'Days', n: Math.floor(diff / DAY) }
      if (diff < 365 * DAY) return { unit: 'Months', n: Math.floor(diff / (30 * DAY)) }
      return { unit: 'Years', n: Math.floor(diff / (365 * DAY)) }
    }

    function timeLabel(at, now, t) {
      const { unit, n } = relativeTime(at, now)
      if (unit === 'Now') return t('timeNow')
      return String(t(`time${unit}`)).replace('{n}', String(n))
    }

    function RecentRow(props) {
      const { summary, pinned, selected, openSession, onTogglePin, onArchive, t, useSessionAccess, useContextMenu, useSessionStatus, now } = props
      const title = summary.blank ? t('newSessionLabel') : sessionTitle(summary)
      const canPin = useSessionAccess(summary.id, pinned ? 'workspace/unpinSession' : 'workspace/pinSession')
      const canArchive = useSessionAccess(summary.id, 'workspace/archiveSession')
      const allowedPin = !summary.blank && canPin
      const allowedArchive = !summary.blank && canArchive
      const label = t(pinned ? 'unpin' : 'pin')
      const archiveLabel = t('archive')
      const moreLabel = t('more')
      const pinIndicatorLabel = t('pinnedIndicator')
      const time = timeLabel(summary.updatedAt, now, t)
      const status = typeof useSessionStatus === 'function' ? useSessionStatus(map => map.get(summary.id)) : undefined
      const running = status ? status.running === true : summary.running === true
      const dotState = status && status.completionUnread
        ? (status.completionFailed ? 'error' : 'done')
        : status && status.pendingInteraction
          ? 'warning'
          : running ? 'ongoing' : null
      const menu = typeof useContextMenu === 'function' ? useContextMenu() : null
      const target = { kind: 'session', value: { sessionId: summary.id, displayTitle: title } }
      const menuProps = menu
        ? menu.getTriggerProps(target)
        : {}
      const openMore = (event) => {
        event.preventDefault()
        event.stopPropagation()
        if (!menu) return
        const button = event.currentTarget
        const rect = button && button.getBoundingClientRect ? button.getBoundingClientRect() : { right: 0, bottom: 0 }
        const trigger = menu.getTriggerProps(target)
        if (typeof trigger.onContextMenu === 'function') {
          trigger.onContextMenu({
            defaultPrevented: false,
            currentTarget: button,
            clientX: rect.right,
            clientY: rect.bottom,
            preventDefault() {},
            stopPropagation() {},
          })
        }
      }
      const moreProps = menu
        ? menu.getTriggerProps(target, {
          onClick: openMore,
          'aria-label': moreLabel,
          title: moreLabel,
        })
        : null
      return h('div', {
        className: 'dsh-recent-row',
        'data-dsh-recent-session': summary.id,
        'data-pinned': pinned ? 'true' : undefined,
        'data-selected': selected ? 'true' : undefined,
        draggable: props.draggable !== false,
        onDragStart: (event) => {
          const dt = event && event.dataTransfer
          if (dt) {
            try {
              dt.setData(SESSION_DRAG_MIME, summary.id)
              dt.setData('text/plain', summary.id)
              dt.effectAllowed = 'copyMove'
            } catch (error) {}
          }
          activeSessionDrag = null
          if (typeof props.onDragStart === 'function') props.onDragStart(event, summary.id)
        },
        onDragEnd: (event) => {
          if (typeof props.onDragEnd === 'function') props.onDragEnd(event, summary.id)
        },
        ...menuProps,
        onClick: () => { openSession(summary.id) },
      },
      h('button', {
        type: 'button',
        className: 'dsh-recent-row-main',
        title,
        'aria-current': selected ? 'page' : undefined,
      },
      h('span', { className: 'dsh-recent-slot' },
        dotState && h('span', {
          className: 'dsh-recent-dot',
          'data-state': dotState,
          'aria-hidden': 'true',
        })),
      h('span', { className: 'dsh-recent-title' }, title)),
      !summary.blank && h('span', { className: 'dsh-recent-resting' },
        pinned && h('span', {
          className: 'dsh-recent-pin-indicator',
          role: 'img',
          'aria-label': pinIndicatorLabel,
          title: pinIndicatorLabel,
        }, h(PinIcon, { filled: true, size: 14 })),
        h('span', { className: 'dsh-recent-time' }, time)),
      !summary.blank && h('span', { className: 'dsh-recent-actions' },
        allowedArchive && h('button', {
          type: 'button',
          className: 'dsh-recent-icon-button',
          'aria-label': archiveLabel,
          title: archiveLabel,
          onClick: (event) => {
            if (event) event.stopPropagation()
            onArchive(summary.id)
          },
        }, h(ArchiveIcon, { size: 14 })),
        allowedPin && h('button', {
          type: 'button',
          className: 'dsh-recent-icon-button',
          'data-pinned': pinned ? 'true' : undefined,
          'aria-label': label,
          'aria-pressed': pinned,
          title: label,
          onClick: (event) => {
            if (event) event.stopPropagation()
            onTogglePin(summary.id, pinned)
          },
        }, h(PinIcon, { filled: pinned, size: 14 })),
        moreProps && h('button', {
          type: 'button',
          className: 'dsh-recent-icon-button',
          ...moreProps,
        }, h(MoreIcon, { size: 14 }))))
    }

    function RecentSection(props) {
      const { useWorkspaces, useSessions, openSession, archiveSession, pin, unpin, t } = props
      const workspaceSnapshot = useWorkspaces(snapshot => snapshot)
      const list = useSessions(snapshot => snapshot)
      const [now, setNow] = React.useState(Date.now())
      const [visibleCount, setVisibleCount] = React.useState(RECENT_LIMIT)
      const allRows = selectRecentRows(list, workspaceSnapshot, Number.MAX_SAFE_INTEGER, now)
      const rows = visibleRecentRows(allRows, visibleCount)
      const allVisible = visibleCount >= allRows.length
      const currentId = currentSessionId(list)
      const [error, setError] = React.useState(null)
      const errorTimer = React.useRef(null)
      React.useEffect(() => () => {
        if (errorTimer.current) clearTimeout(errorTimer.current)
      }, [])
      React.useEffect(() => {
        if (rows.length === 0) return
        const timer = setInterval(() => { setNow(Date.now()) }, 60000)
        return () => { clearInterval(timer) }
      }, [rows.length])
      if (rows.length === 0) return null
      const togglePin = (sessionId, pinned) => {
        if (errorTimer.current) clearTimeout(errorTimer.current)
        Promise.resolve(pinned ? unpin(sessionId) : pin(sessionId)).then(() => {
          setError(null)
        }, () => {
          setError(pinned ? 'unpinFailed' : 'pinFailed')
          errorTimer.current = setTimeout(() => setError(null), 3000)
        })
      }
      const archive = (sessionId) => {
        if (errorTimer.current) clearTimeout(errorTimer.current)
        Promise.resolve(archiveSession(sessionId)).then(() => {
          setError(null)
        }, (reason) => {
          const running = reason && reason.name === 'WorkspaceArchiveError'
            && reason.rpcError && reason.rpcError.code === 'workspace/session-active'
          setError(running ? 'archiveRunning' : 'archiveFailed')
          errorTimer.current = setTimeout(() => setError(null), 3000)
        })
      }
      return h('section', { className: 'dsh-recent-section', 'aria-label': t('recentTitle') },
        h('style', null, RECENT_CSS),
        h('h2', { className: 'dsh-recent-heading' }, t('recentTitle')),
        h('div', { className: 'dsh-recent-list' }, rows.map(({ summary, pinned }) => h(RecentRow, {
          key: summary.id,
          summary,
          pinned,
          selected: summary.id === currentId,
          openSession,
          onTogglePin: togglePin,
          onArchive: archive,
          t,
          now,
          useSessionAccess: props.useSessionAccess,
          useContextMenu: props.useContextMenu,
          useSessionStatus: props.useSessionStatus,
        }))),
        allRows.length > RECENT_LIMIT && h('button', {
          type: 'button',
          className: 'dsh-recent-overflow',
          'aria-expanded': visibleCount > RECENT_LIMIT,
          onClick: () => { setVisibleCount(value => nextRecentLimit(value, allRows.length)) },
        }, allVisible ? t('recentCollapse') : String(t('recentExpand')).replace('{n}', String(allRows.length - visibleCount))),
        error && h('span', { className: 'dsh-recent-error', role: 'status' }, t(error)))
    }

    function ChevronIcon(props) {
      const size = props.size || 12
      const d = props.open
        ? 'M4 6L7.29289 9.29289C7.68342 9.68342 8.31658 9.68342 8.70711 9.29289L12 6'
        : 'M6 12L9.29289 8.70711C9.68342 8.31658 9.68342 7.68342 9.29289 7.29289L6 4'
      return h('svg', { width: size, height: size, viewBox: '1 1 14 14', fill: 'none', strokeWidth: 1, 'aria-hidden': true },
        h('path', { d, stroke: 'currentColor', vectorEffect: 'non-scaling-stroke' }))
    }

    function FolderIcon(props) {
      const size = props.size || 16
      if (!props.open) {
        return h('svg', { width: size, height: size, viewBox: '0 0 16 16', fill: 'none', strokeWidth: 1, 'aria-hidden': true },
          h('path', { d: 'M1.50439 3.11059C1.50439 2.55831 1.95211 2.1106 2.50439 2.1106H5.43389C5.67773 2.1106 5.91318 2.19969 6.09593 2.36113L7.71649 3.79265C7.89924 3.95409 8.1347 4.04319 8.3785 4.04319H13.4958C14.0481 4.04319 14.4958 4.4909 14.4958 5.04319V12.8894C14.4958 13.4417 14.0481 13.8894 13.4958 13.8894H2.50439C1.95211 13.8894 1.50439 13.4417 1.50439 12.8894V4.04319V3.11059Z', stroke: 'currentColor', vectorEffect: 'non-scaling-stroke' }),
          h('path', { d: 'M3.63501 7.66614H12.3647', stroke: 'currentColor', vectorEffect: 'non-scaling-stroke' }))
      }
      return h('svg', { width: size, height: size, viewBox: '0 0 16 16', fill: 'none', strokeWidth: 1, 'aria-hidden': true },
        h('path', { d: 'M2.55912 7.93683C2.67584 7.49906 3.0723 7.19446 3.52536 7.19446H13.6491C14.3061 7.19446 14.7846 7.81725 14.6153 8.45209L13.4411 12.856C13.3244 13.2938 12.9279 13.5984 12.4748 13.5984H2.35113C1.69411 13.5984 1.21562 12.9756 1.38489 12.3407L2.55912 7.93683Z', fill: 'currentColor', opacity: 0.16 }),
        h('path', { d: 'M13.6491 6.69446C14.6346 6.69453 15.3522 7.62895 15.0983 8.58118L13.9245 12.9845C13.7494 13.6412 13.1539 14.0988 12.4743 14.0988H2.35126C1.36574 14.0988 0.648153 13.1643 0.902044 12.212L2.07587 7.80774C2.25102 7.15128 2.84567 6.69455 3.52509 6.69446H13.6491ZM3.52509 7.69446C3.29865 7.69455 3.10004 7.84674 3.04169 8.06555L1.86786 12.4698C1.78345 12.7872 2.02285 13.0988 2.35126 13.0988H12.4743C12.7007 13.0988 12.8992 12.9463 12.9577 12.7277L14.1325 8.32336C14.2171 8.00598 13.9776 7.69453 13.6491 7.69446H3.52509Z', fill: 'currentColor' }),
        h('path', { d: 'M4.7666 1.90137C5.13227 1.90144 5.48571 2.03525 5.75977 2.27734L7.27246 3.61328C7.36379 3.69382 7.48174 3.73828 7.60352 3.73828H12.3994C13.2276 3.73841 13.8993 4.41005 13.8994 5.23828V6.69446H12.8994V5.23828C12.8993 4.96229 12.6754 4.73841 12.3994 4.73828H7.60352C7.22963 4.73828 6.86767 4.60086 6.58984 4.34961L5.07715 3.01367C5.0006 2.94585 4.90088 2.90146 4.7666 2.90137H3.5V1.90137H4.7666Z', fill: 'currentColor' }))
    }

    function PlusIcon(props) {
      const size = props.size || 14
      return h('svg', { width: size, height: size, viewBox: '0 0 16 16', fill: 'none', strokeWidth: 1, 'aria-hidden': true },
        h('path', { d: 'M8 2V14', stroke: 'currentColor', vectorEffect: 'non-scaling-stroke' }),
        h('path', { d: 'M2 8H14', stroke: 'currentColor', vectorEffect: 'non-scaling-stroke' }))
    }

    function NewChatIcon(props) {
      const size = props.size || 14
      return h('svg', { width: size, height: size, viewBox: '0 0 16 16', fill: 'none', strokeWidth: 1, 'aria-hidden': true },
        h('path', {
          d: 'M2.37091 11.2501C1.58745 9.89288 1.32067 8.29835 1.61969 6.76006C1.91872 5.22177 2.76342 3.8433 3.99826 2.87846C5.2331 1.91362 6.77494 1.42737 8.33988 1.50925C9.90482 1.59113 11.3875 2.23562 12.5149 3.32406C13.6425 4.41269 14.3387 5.87206 14.4754 7.4334C14.612 8.99474 14.18 10.5529 13.2587 11.8209C12.3375 13.0888 10.9891 13.9813 9.46194 14.3337C8.18691 14.628 6.85895 14.5294 5.64989 14.0605C5.1712 13.8748 4.76962 13.4932 4.26534 13.3967C3.67413 13.2835 2.95257 13.5598 2.03794 14.3337',
          stroke: 'currentColor', vectorEffect: 'non-scaling-stroke',
        }),
        h('path', { d: 'M8 5V11', stroke: 'currentColor', vectorEffect: 'non-scaling-stroke' }),
        h('path', { d: 'M5 8H11', stroke: 'currentColor', vectorEffect: 'non-scaling-stroke' }))
    }

    function EditIcon(props) {
      const size = props.size || 14
      return h('svg', { width: size, height: size, viewBox: '0 0 16 16', fill: 'none', strokeWidth: 1, 'aria-hidden': true },
        h('path', { d: 'M8.85596 2.19971H4.19971C3.09514 2.19971 2.19971 3.09514 2.19971 4.19971V11.8003C2.19971 12.9049 3.09514 13.8003 4.19971 13.8003H11.8003C12.9049 13.8003 13.8003 12.9049 13.8003 11.8003V7.89893', stroke: 'currentColor', vectorEffect: 'non-scaling-stroke' }),
        h('path', { d: 'M7.7849 8.23878L13.888 2.13574', stroke: 'currentColor', vectorEffect: 'non-scaling-stroke' }))
    }

    function TrashIcon(props) {
      const size = props.size || 14
      return h('svg', { width: size, height: size, viewBox: '0 0 16 16', fill: 'none', strokeWidth: 1, 'aria-hidden': true },
        h('path', { d: 'M1.28149 3.88831H14.7187', stroke: 'currentColor', vectorEffect: 'non-scaling-stroke' }),
        h('path', { d: 'M5.41602 3.88833V2.47962C5.41602 2.29282 5.52492 2.11366 5.71876 1.98157C5.9126 1.84948 6.17551 1.77527 6.44964 1.77527H9.55053C9.82466 1.77527 10.0876 1.84948 10.2814 1.98157C10.4753 2.11366 10.5842 2.29282 10.5842 2.47962V3.88833', stroke: 'currentColor', vectorEffect: 'non-scaling-stroke' }),
        h('path', { d: 'M2.57349 3.88831L3.19366 13.2943C3.21937 13.5502 3.33952 13.7872 3.53065 13.9593C3.72178 14.1313 3.97016 14.2259 4.22729 14.2246H11.7728C12.0299 14.2259 12.2783 14.1313 12.4694 13.9593C12.6605 13.7872 12.7807 13.5502 12.8064 13.2943L13.4266 3.88831', stroke: 'currentColor', vectorEffect: 'non-scaling-stroke' }),
        h('path', { d: 'M6.44946 6.98926V11.1238', stroke: 'currentColor', vectorEffect: 'non-scaling-stroke' }),
        h('path', { d: 'M9.55054 6.98926V11.1238', stroke: 'currentColor', vectorEffect: 'non-scaling-stroke' }))
    }

    function selectWorkspaceSessions(workspace, list, archived) {
      const byId = list && list.byId ? list.byId : {}
      const seen = new Set()
      const rows = []
      for (const id of workspace && Array.isArray(workspace.sessionIds) ? workspace.sessionIds : []) {
        const summary = byId[id]
        if (!summary || summary.blank || archived.has(id) || seen.has(id)) continue
        seen.add(id)
        rows.push({ summary, title: sessionTitle(summary) })
      }
      return rows
    }

    function groupSessionRows(workspace, list, group, archived, pinnedIds) {
      const byId = list && list.byId ? list.byId : {}
      const members = new Set(workspace && Array.isArray(workspace.sessionIds) ? workspace.sessionIds : [])
      const pinned = new Set(pinnedIds || [])
      const pinOrder = new Map((pinnedIds || []).map((id, index) => [id, index]))
      const ids = (group.sessionIds || []).filter(id => members.has(id))
      const ordered = ids.slice().sort((a, b) => {
        const aBlank = !!(byId[a] && byId[a].blank)
        const bBlank = !!(byId[b] && byId[b].blank)
        if (aBlank !== bBlank) return aBlank ? -1 : 1
        const aPinned = pinned.has(a)
        const bPinned = pinned.has(b)
        if (aPinned && bPinned) return (pinOrder.get(a) || 0) - (pinOrder.get(b) || 0)
        if (aPinned) return -1
        if (bPinned) return 1
        return (Number(byId[b] && byId[b].updatedAt) || 0) - (Number(byId[a] && byId[a].updatedAt) || 0)
      })
      const rows = []
      for (const id of ordered) {
        const summary = byId[id]
        if (!summary || archived.has(id)) continue
        rows.push({ summary, pinned: pinned.has(id) })
      }
      return rows
    }

    function dragTypesOf(event) {
      const dt = event && event.dataTransfer
      if (!dt || !dt.types) return []
      try {
        return Array.from(dt.types)
      } catch (error) {
        return []
      }
    }

    function sessionIdFromTransfer(dt) {
      if (!dt) return ''
      try {
        return dt.getData(SESSION_DRAG_MIME) || dt.getData('text/plain') || ''
      } catch (error) {
        return ''
      }
    }

    function useSessionActions(options) {
      const { archiveSession, pin, unpin } = options
      const [error, setError] = React.useState(null)
      const errorTimer = React.useRef(null)
      React.useEffect(() => () => {
        if (errorTimer.current) clearTimeout(errorTimer.current)
      }, [])
      const clearTimer = () => {
        if (errorTimer.current) clearTimeout(errorTimer.current)
      }
      const fail = (key) => {
        setError(key)
        errorTimer.current = setTimeout(() => setError(null), 3000)
      }
      return {
        error,
        togglePin(sessionId, pinned) {
          clearTimer()
          Promise.resolve(pinned ? unpin(sessionId) : pin(sessionId)).then(() => {
            setError(null)
          }, () => {
            fail(pinned ? 'unpinFailed' : 'pinFailed')
          })
        },
        archive(sessionId) {
          clearTimer()
          Promise.resolve(archiveSession(sessionId)).then(() => {
            setError(null)
          }, (reason) => {
            const running = reason && reason.name === 'WorkspaceArchiveError'
              && reason.rpcError && reason.rpcError.code === 'workspace/session-active'
            fail(running ? 'archiveRunning' : 'archiveFailed')
          })
        },
      }
    }

    /** One workspace's virtual groups and the sessions assigned to them. */
    function VirtualGroupsForWorkspace(props) {
      const { workspaceId, groupStore, useWorkspaces, useSessions, useSessionStatus, useSessionAccess, useContextMenu, openSession, connectWorkspace, archiveSession, pin, unpin, t, now } = props
      const [groupState, setGroupState] = React.useState(() => groupStore.snapshot())
      React.useEffect(() => groupStore.subscribe(() => setGroupState(groupStore.snapshot())), [groupStore])
      const workspaceSnapshot = useWorkspaces(snapshot => snapshot)
      const list = useSessions(snapshot => snapshot)
      const statuses = useSessionStatus(snapshot => snapshot)
      const workspace = (workspaceSnapshot.items || []).find(item => item.workspaceId === workspaceId)
      const archived = new Set(workspaceSnapshot.archivedSessionIds || [])
      const pinnedIds = workspaceSnapshot.pinnedSessionIds || []
      const groups = groupState[workspaceId] || []
      const [editing, setEditing] = React.useState(null)
      const [draft, setDraft] = React.useState('')
      const [pickerGroupId, setPickerGroupId] = React.useState(null)
      const [dragOverGroupId, setDragOverGroupId] = React.useState(null)
      const [groupDrop, setGroupDrop] = React.useState(null)
      const [startingGroupId, setStartingGroupId] = React.useState(null)
      const [startError, setStartError] = React.useState(null)
      const startErrorTimer = React.useRef(null)
      React.useEffect(() => () => {
        if (startErrorTimer.current) clearTimeout(startErrorTimer.current)
      }, [])
      const actions = useSessionActions({ archiveSession, pin, unpin })
      const currentId = currentSessionId(list)
      const choices = selectWorkspaceSessions(workspace, list, archived)
      const startSessionInGroup = (group) => {
        if (startingGroupId || typeof connectWorkspace !== 'function') return
        setStartingGroupId(group.id)
        if (startErrorTimer.current) clearTimeout(startErrorTimer.current)
        setStartError(null)
        Promise.resolve()
          .then(() => connectWorkspace(workspaceId))
          .then(sessionId => {
            if (!sessionId) return
            groupStore.assignSession(workspaceId, group.id, sessionId, true)
            if (group.collapsed) groupStore.toggleGroup(workspaceId, group.id)
            if (typeof openSession === 'function') openSession(sessionId)
          })
          .catch(() => {
            setStartError('groupNewSessionFailed')
            startErrorTimer.current = setTimeout(() => setStartError(null), 3000)
          })
          .then(() => { setStartingGroupId(null) })
      }
      const startNew = () => {
        setPickerGroupId(null)
        setEditing({ kind: 'new' })
        setDraft('')
      }
      const startRename = (group) => {
        setPickerGroupId(null)
        setEditing({ kind: 'rename', groupId: group.id })
        setDraft(group.name)
      }
      const cancelEdit = () => {
        setEditing(null)
        setDraft('')
      }
      const commitEdit = () => {
        const name = cleanGroupName(draft)
        if (editing && name) {
          if (editing.kind === 'new') groupStore.createGroup(workspaceId, name)
          else groupStore.renameGroup(workspaceId, editing.groupId, name)
        }
        setEditing(null)
        setDraft('')
      }
      const inputProps = (label, className = 'dsh-vgroup-input') => ({
        className,
        value: draft,
        autoFocus: true,
        maxLength: GROUP_NAME_LIMIT,
        placeholder: t('groupNamePlaceholder'),
        'aria-label': label,
        onChange: (event) => { setDraft(event && event.target ? event.target.value : '') },
        onKeyDown: (event) => {
          if (!event) return
          if (event.stopPropagation) event.stopPropagation()
          if (event.key === 'Enter') {
            if (event.preventDefault) event.preventDefault()
            commitEdit()
          } else if (event.key === 'Escape') {
            if (event.preventDefault) event.preventDefault()
            cancelEdit()
          }
        },
        onBlur: commitEdit,
        onClick: (event) => { if (event && event.stopPropagation) event.stopPropagation() },
      })
      if (!workspace) return null
      const groupNodes = groups.map(group => {
        const isEditing = editing && editing.kind === 'rename' && editing.groupId === group.id
        const rows = groupSessionRows(workspace, list, group, archived, pinnedIds)
        const pickerOpen = pickerGroupId === group.id
        const toggle = () => { groupStore.toggleGroup(workspaceId, group.id) }
        const chevron = h('span', { className: 'dsh-vgroup-chevron' }, h(ChevronIcon, { open: !group.collapsed }))
        const folder = h('span', { className: 'dsh-vgroup-folder-icon' }, h(FolderIcon, { open: !group.collapsed }))
        const toggleNode = isEditing
          ? h('span', { className: 'dsh-vgroup-toggle' }, chevron, folder, h('input', inputProps(t('renameGroup'))))
          : h('button', { type: 'button', className: 'dsh-vgroup-toggle', draggable: true, 'aria-expanded': !group.collapsed, onClick: toggle },
            chevron, folder, h('span', { className: 'dsh-vgroup-name' }, group.name))
        const folderClass = 'dsh-vgroup-folder'
          + (dragOverGroupId === group.id ? ' dsh-vgroup-drop' : '')
          + (groupDrop && groupDrop.groupId === group.id ? ` dsh-vgroup-drop-${groupDrop.half}` : '')
        const folderProps = {
          className: folderClass,
          draggable: !isEditing,
          onDragStart: (event) => {
            if (event.target && event.target.closest && event.target.closest('button.dsh-vgroup-icon-button, input')) {
              if (event.preventDefault) event.preventDefault()
              return
            }
            const dt = event && event.dataTransfer
            if (dt) {
              try {
                dt.setData(GROUP_DRAG_MIME, group.id)
                dt.effectAllowed = 'move'
              } catch (error) {}
            }
            activeGroupDrag = { workspaceId, groupId: group.id }
            if (event.stopPropagation) event.stopPropagation()
          },
          onDragEnd: () => {
            if (activeGroupDrag && activeGroupDrag.workspaceId === workspaceId && activeGroupDrag.groupId === group.id) {
              activeGroupDrag = null
            }
            setGroupDrop(null)
          },
          onDragOver: (event) => {
            const types = dragTypesOf(event)
            if (types.includes(GROUP_DRAG_MIME)) {
              const drag = activeGroupDrag
              if (!drag || drag.workspaceId !== workspaceId || drag.groupId === group.id) return
              if (event.preventDefault) event.preventDefault()
              if (event.stopPropagation) event.stopPropagation()
              if (event.dataTransfer) event.dataTransfer.dropEffect = 'move'
              const rect = event.currentTarget && event.currentTarget.getBoundingClientRect
                ? event.currentTarget.getBoundingClientRect()
                : { top: 0, height: 0 }
              const half = event.clientY < rect.top + rect.height / 2 ? 'before' : 'after'
              setGroupDrop(previous => previous && previous.groupId === group.id && previous.half === half
                ? previous
                : { groupId: group.id, half })
              return
            }
            if (types.includes(SESSION_DRAG_MIME)) {
              if (event.preventDefault) event.preventDefault()
              if (event.stopPropagation) event.stopPropagation()
              if (event.dataTransfer) event.dataTransfer.dropEffect = 'move'
              setDragOverGroupId(previous => previous === group.id ? previous : group.id)
            }
          },
          onDragLeave: (event) => {
            if (event.relatedTarget && event.currentTarget && event.currentTarget.contains
              && event.currentTarget.contains(event.relatedTarget)) return
            setDragOverGroupId(previous => previous === group.id ? null : previous)
            setGroupDrop(previous => previous && previous.groupId === group.id ? null : previous)
          },
          onDrop: (event) => {
            const types = dragTypesOf(event)
            if (types.includes(GROUP_DRAG_MIME)) {
              const drag = activeGroupDrag
              if (!drag || drag.workspaceId !== workspaceId || drag.groupId === group.id) return
              if (event.preventDefault) event.preventDefault()
              if (event.stopPropagation) event.stopPropagation()
              const rect = event.currentTarget && event.currentTarget.getBoundingClientRect
                ? event.currentTarget.getBoundingClientRect()
                : { top: 0, height: 0 }
              const half = event.clientY < rect.top + rect.height / 2 ? 'before' : 'after'
              groupStore.moveGroup(workspaceId, drag.groupId, group.id, half === 'after')
              activeGroupDrag = null
              setGroupDrop(null)
              return
            }
            const sessionId = sessionIdFromTransfer(event && event.dataTransfer)
            if (!sessionId) return
            if (event.preventDefault) event.preventDefault()
            if (event.stopPropagation) event.stopPropagation()
            setDragOverGroupId(null)
            if (!choices.some(choice => choice.summary.id === sessionId)) return
            if (!group.sessionIds.includes(sessionId)) {
              groupStore.assignSession(workspaceId, group.id, sessionId, true)
            }
            if (group.collapsed) groupStore.toggleGroup(workspaceId, group.id)
          },
        }
        return h('div', { key: group.id, className: 'dsh-vgroup', 'data-dsh-vgroup': group.id },
          h('div', folderProps,
            toggleNode,
            !isEditing && h('span', { className: 'dsh-vgroup-actions' },
              h('button', {
                type: 'button',
                className: 'dsh-vgroup-icon-button',
                draggable: false,
                disabled: startingGroupId === group.id,
                'aria-label': t('groupNewSession'),
                title: t('groupNewSession'),
                onClick: (event) => {
                  if (event && event.stopPropagation) event.stopPropagation()
                  startSessionInGroup(group)
                },
                onDragStart: (event) => {
                  if (event && event.preventDefault) event.preventDefault()
                  if (event && event.stopPropagation) event.stopPropagation()
                },
              }, h(NewChatIcon, { size: 14 })),
              h('button', {
                type: 'button',
                className: 'dsh-vgroup-icon-button',
                'aria-label': t('addSessions'),
                title: t('addSessions'),
                onClick: (event) => {
                  if (event && event.stopPropagation) event.stopPropagation()
                  if (group.collapsed) groupStore.toggleGroup(workspaceId, group.id)
                  setPickerGroupId(pickerOpen ? null : group.id)
                },
              }, h(PlusIcon, { size: 14 })),
              h('button', {
                type: 'button',
                className: 'dsh-vgroup-icon-button',
                'aria-label': t('renameGroup'),
                title: t('renameGroup'),
                onClick: (event) => {
                  if (event && event.stopPropagation) event.stopPropagation()
                  startRename(group)
                },
              }, h(EditIcon, { size: 14 })),
              h('button', {
                type: 'button',
                className: 'dsh-vgroup-icon-button',
                'aria-label': t('deleteGroup'),
                title: t('deleteGroupHint'),
                onClick: (event) => {
                  if (event && event.stopPropagation) event.stopPropagation()
                  groupStore.deleteGroup(workspaceId, group.id)
                },
              }, h(TrashIcon, { size: 14 })))),
          !group.collapsed && pickerOpen && h('div', { className: 'dsh-vgroup-picker' },
            choices.length === 0
              ? h('div', { className: 'dsh-vgroup-empty' }, t('noSessions'))
              : choices.map(({ summary, title }) => {
                const checked = group.sessionIds.includes(summary.id)
                return h('button', {
                  key: summary.id,
                  type: 'button',
                  role: 'checkbox',
                  'aria-checked': checked,
                  className: 'dsh-vgroup-pick',
                  title,
                  onClick: (event) => {
                    if (event && event.stopPropagation) event.stopPropagation()
                    groupStore.assignSession(workspaceId, group.id, summary.id, !checked)
                  },
                },
                h('span', { className: 'dsh-vgroup-check', 'aria-hidden': true }, checked ? '✓' : ''),
                h('span', { className: 'dsh-vgroup-pick-title' }, title))
              }),
            choices.length > 0 && h('div', { className: 'dsh-vgroup-picker-hint' }, t('pickSessionsHint'))),
          !group.collapsed && rows.length > 0 && h('div', { className: 'dsh-vgroup-sessions' },
            rows.map(({ summary, pinned }) => h(RecentRow, {
              key: summary.id,
              summary,
              pinned,
              selected: summary.id === currentId,
              onDragStart: () => {
                activeSessionDrag = { workspaceId, groupId: group.id, sessionId: summary.id }
              },
              onDragEnd: () => {
                if (activeSessionDrag && activeSessionDrag.sessionId === summary.id) activeSessionDrag = null
                setDragOverGroupId(null)
              },
              openSession,
              onTogglePin: actions.togglePin,
              onArchive: actions.archive,
              t,
              now,
              useSessionAccess,
              useContextMenu,
              useSessionStatus,
            }))))
      })
      const newGroupControl = editing && editing.kind === 'new'
        ? h('span', { onClick: (event) => { if (event && event.stopPropagation) event.stopPropagation() } },
          h('input', inputProps(t('newGroup'), 'dsh-vgroup-header-input')))
        : h('button', {
          type: 'button',
          className: 'dsh-vgroup-header-add',
          title: t('newGroup'),
          'aria-label': t('newGroup'),
          onClick: (event) => {
            if (event && event.stopPropagation) event.stopPropagation()
            startNew()
          },
        }, h(PlusIcon, { size: 14 }))
      return h(React.Fragment, null,
        h('style', null, VIRTUAL_CSS),
        h('div', { className: 'dsh-vgroup-list' }, groupNodes),
        (actions.error || startError) && h('span', { className: 'dsh-vgroup-error', role: 'status' }, t(startError || actions.error)),
        props.headerHost && createPortal(newGroupControl, props.headerHost, `vgroup-header:${workspaceId}`))
    }

    function findWorkspaceGroupTargets(doc) {
      const list = doc && typeof doc.querySelector === 'function'
        ? doc.querySelector('[data-sidebar-list-area] [role="tree"]')
        : null
      if (!list || typeof list.querySelectorAll !== 'function') return []
      const targets = []
      for (const header of Array.from(list.querySelectorAll('[data-row-key^="workspace:"]'))) {
        const workspaceId = String(header.getAttribute('data-row-key') || '').slice('workspace:'.length)
        const section = header.parentElement
        if (workspaceId && section) targets.push({ workspaceId, section, header })
      }
      return targets
    }

    function directWorkspaceHeader(section) {
      if (!section || !section.children) return null
      for (const child of Array.from(section.children)) {
        const key = child && child.getAttribute ? child.getAttribute('data-row-key') : ''
        if (key && key.indexOf('workspace:') === 0) return child
      }
      return null
    }

    function workspaceIdOfSection(section) {
      const header = directWorkspaceHeader(section)
      const key = header && header.getAttribute ? String(header.getAttribute('data-row-key') || '') : ''
      return key.indexOf('workspace:') === 0 ? key.slice('workspace:'.length) : ''
    }

    function findWorkspaceSectionForNode(node, tree) {
      let element = node && node.nodeType === 1 ? node : node && node.parentElement ? node.parentElement : null
      while (element && element !== tree) {
        const parent = element.parentElement
        if (!parent) return null
        if (directWorkspaceHeader(parent)) return parent
        element = parent
      }
      return null
    }

    /** Mounts one React portal under every native workspace header. */
    function VirtualGroupsHost(props) {
      const { groupStore } = props
      const [hosts, setHosts] = React.useState([])
      const [now, setNow] = React.useState(Date.now())
      React.useEffect(() => {
        let stopped = false
        const entries = new Map()
        const headerEntries = new Map()
        const sync = () => {
          if (stopped) return
          const targets = findWorkspaceGroupTargets(document)
          const next = new Map()
          for (const { workspaceId, section, header } of targets) {
            let host = entries.get(workspaceId)
            if (!host || host.parentElement !== section) {
              if (host) host.remove()
              host = document.createElement('div')
              host.className = 'dsh-vgroup-host'
              host.setAttribute(VIRTUAL_HOST_ATTR, workspaceId)
              entries.set(workspaceId, host)
            }
            if (header.nextSibling !== host) section.insertBefore(host, header.nextSibling)
            host.style.display = header.getAttribute('aria-expanded') === 'false' ? 'none' : ''
            let headerHost = headerEntries.get(workspaceId)
            const actions = header.lastElementChild
            const before = actions && actions.children.length > 1 ? actions.lastElementChild : null
            if (!headerHost || headerHost.parentElement !== actions
              || (before && before !== headerHost && headerHost.nextElementSibling !== before)) {
              if (headerHost) headerHost.remove()
              headerHost = document.createElement('div')
              headerHost.className = 'dsh-vgroup-header-slot'
              headerHost.setAttribute('data-dsh-vgroup-header-host', workspaceId)
              if (actions) {
                if (before && before.parentElement === actions) actions.insertBefore(headerHost, before)
                else actions.appendChild(headerHost)
              }
              headerEntries.set(workspaceId, headerHost)
            }
            next.set(workspaceId, { element: host, headerElement: headerHost })
          }
          for (const [workspaceId, host] of Array.from(entries)) {
            if (!next.has(workspaceId)) {
              host.remove()
              entries.delete(workspaceId)
            }
          }
          for (const [workspaceId, headerHost] of Array.from(headerEntries)) {
            if (!next.has(workspaceId)) {
              headerHost.remove()
              headerEntries.delete(workspaceId)
            }
          }
          const assigned = new Set()
          for (const groups of Object.values(groupStore.snapshot())) {
            for (const group of groups) for (const id of group.sessionIds) assigned.add(id)
          }
          if (typeof document.querySelectorAll === 'function') {
            for (const row of Array.from(document.querySelectorAll('[data-row-key^="session:"]'))) {
              const key = String(row.getAttribute('data-row-key') || '')
              if (!key.startsWith('session:')) continue
              if (assigned.has(key.slice('session:'.length))) row.setAttribute('data-dsh-vgroup-hidden', '')
              else row.removeAttribute('data-dsh-vgroup-hidden')
            }
          }
          const list = Array.from(next, ([workspaceId, value]) => ({ workspaceId, element: value.element, headerElement: value.headerElement }))
          setHosts(previous => previous.length === list.length
            && previous.every((item, index) => item.workspaceId === list[index].workspaceId
              && item.element === list[index].element && item.headerElement === list[index].headerElement)
            ? previous
            : list)
        }
        sync()
        let dropoutHeader = null
        const clearDropout = () => {
          if (dropoutHeader) dropoutHeader.removeAttribute('data-dsh-vgroup-dropout')
          dropoutHeader = null
        }
        const onDragOver = (event) => {
          if (!activeSessionDrag) {
            clearDropout()
            return
          }
          const types = dragTypesOf(event)
          if (!types.includes(SESSION_DRAG_MIME)) return
          const target = event.target
          if (target && target.closest && target.closest(`[${VIRTUAL_HOST_ATTR}]`)) {
            clearDropout()
            return
          }
          const tree = document.querySelector('[data-sidebar-list-area] [role="tree"]')
          const section = tree ? findWorkspaceSectionForNode(target, tree) : null
          if (!section || workspaceIdOfSection(section) !== activeSessionDrag.workspaceId) {
            clearDropout()
            return
          }
          if (event.preventDefault) event.preventDefault()
          if (event.dataTransfer) event.dataTransfer.dropEffect = 'move'
          const header = directWorkspaceHeader(section)
          if (dropoutHeader !== header) {
            clearDropout()
            dropoutHeader = header
            if (header) header.setAttribute('data-dsh-vgroup-dropout', '')
          }
        }
        const onDrop = (event) => {
          if (!activeSessionDrag) return
          const types = dragTypesOf(event)
          if (!types.includes(SESSION_DRAG_MIME)) return
          const target = event.target
          if (target && target.closest && target.closest(`[${VIRTUAL_HOST_ATTR}]`)) {
            clearDropout()
            return
          }
          const tree = document.querySelector('[data-sidebar-list-area] [role="tree"]')
          const section = tree ? findWorkspaceSectionForNode(target, tree) : null
          if (!section || workspaceIdOfSection(section) !== activeSessionDrag.workspaceId) {
            clearDropout()
            return
          }
          const sessionId = sessionIdFromTransfer(event.dataTransfer)
          if (!sessionId || sessionId !== activeSessionDrag.sessionId) {
            clearDropout()
            return
          }
          if (event.preventDefault) event.preventDefault()
          if (event.stopPropagation) event.stopPropagation()
          clearDropout()
          groupStore.removeSession(activeSessionDrag.workspaceId, sessionId)
          activeSessionDrag = null
        }
        const onDragEnd = () => {
          clearDropout()
        }
        document.addEventListener('dragover', onDragOver, true)
        document.addEventListener('drop', onDrop, true)
        document.addEventListener('dragend', onDragEnd, true)
        const timer = setInterval(sync, 250)
        const unsubscribe = groupStore.subscribe(sync)
        return () => {
          stopped = true
          clearInterval(timer)
          unsubscribe()
          document.removeEventListener('dragover', onDragOver, true)
          document.removeEventListener('drop', onDrop, true)
          document.removeEventListener('dragend', onDragEnd, true)
          clearDropout()
          activeGroupDrag = null
          activeSessionDrag = null
          for (const host of entries.values()) host.remove()
          for (const headerHost of headerEntries.values()) headerHost.remove()
          if (typeof document.querySelectorAll === 'function') {
            for (const row of Array.from(document.querySelectorAll('[data-dsh-vgroup-hidden]'))) row.removeAttribute('data-dsh-vgroup-hidden')
          }
        }
      }, [groupStore])
      React.useEffect(() => {
        const timer = setInterval(() => setNow(Date.now()), 60000)
        return () => clearInterval(timer)
      }, [])
      if (hosts.length === 0) return null
      return h(React.Fragment, null, hosts.map(({ workspaceId, element, headerElement }) => createPortal(
        h(VirtualGroupsForWorkspace, { ...props, key: workspaceId, workspaceId, now, headerHost: headerElement }),
        element,
        workspaceId)))
    }

    function findRecentHostTarget(doc) {
      const listArea = doc.querySelector('[data-sidebar-list-area]')
      if (!listArea || typeof listArea.closest !== 'function') return null
      const scrollport = listArea.closest('[data-sidebar-scrollport]')
      if (!scrollport) return null
      let target = listArea
      while (target && target.parentElement !== scrollport) target = target.parentElement
      return target && target.parentElement === scrollport ? target : null
    }

    /** Keeps one portal host at the top of the sidebar's region area, above Workspaces. */
    function RecentSectionHost(props) {
      const [host, setHost] = React.useState(null)
      React.useEffect(() => {
        let currentHost = null
        let stopped = false
        const ensure = () => {
          if (stopped) return
          const target = findRecentHostTarget(document)
          if (!target) {
            if (currentHost) {
              currentHost.remove()
              currentHost = null
              setHost(null)
            }
            return
          }
          if (currentHost && currentHost.parentElement === target) return
          if (currentHost) currentHost.remove()
          const element = document.createElement('div')
          element.className = 'dsh-recent-host'
          element.setAttribute(RECENT_HOST_ATTR, '')
          target.insertBefore(element, target.firstChild)
          currentHost = element
          setHost(element)
        }
        ensure()
        const timer = setInterval(ensure, 250)
        return () => {
          stopped = true
          clearInterval(timer)
          if (currentHost) {
            currentHost.remove()
            currentHost = null
          }
        }
      }, [])
      if (!host) return null
      return createPortal(h(RecentSection, props), host)
    }

    /** One overlay entry mounts both sidebar enhancements. */
    function SidebarEnhancements(props) {
      return h(React.Fragment, null,
        h(RecentSectionHost, props),
        h(VirtualGroupsHost, props))
    }

    return {
      inject: ['slots', 'locale', 'uiWorkspace', 'remote', 'remote:workspace'],
      apply(ctx) {
        groupStore.load()
        const callPin = (method, sessionId) => {
          const request = ctx.remote.workspace[method]({ sessionId })
          return Promise.resolve(request).then(result => {
            if (result && result.ok === false) throw new Error('pin request failed')
            return result
          })
        }
        ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'pin-session-header: dictionaries')
        ctx.effect(() => {
          if (typeof document === 'undefined' || typeof document.getElementById !== 'function') return
          const legacy = document.getElementById('dsh-pin-session-header-style')
          if (legacy) legacy.remove()
        }, 'pin-session-header: remove legacy global pin css')
        ctx.slots.inject('conversation.session.header.utilities', () => ctx.slots.register({
          name: 'conversation.session.header.utilities',
          id: 'pin-session-header',
          order: 0,
          locale: NS,
          inject: () => ({
            pin: (sessionId) => callPin('pinSession', sessionId),
            unpin: (sessionId) => callPin('unpinSession', sessionId),
          }),
        }, PinSessionHeaderButton))
        ctx.slots.inject('shell.overlay', () => ctx.slots.register({
          name: 'shell.overlay',
          id: 'pin-session-header.recent',
          order: 900,
          locale: NS,
          inject: () => ({
            groupStore,
            openSession: (sessionId) => { ctx.uiWorkspace.openSession(sessionId) },
            connectWorkspace: (workspaceId) => ctx.uiWorkspace.connectWorkspace(workspaceId),
            archiveSession: (sessionId) => ctx.uiWorkspace.archiveSession(sessionId),
            pin: (sessionId) => callPin('pinSession', sessionId),
            unpin: (sessionId) => callPin('unpinSession', sessionId),
          }),
        }, SidebarEnhancements))
      },
      __test: {
        RecentRow,
        selectRecentRows,
        findRecentHostTarget,
        RecentSection,
        visibleRecentRows,
        nextRecentLimit,
        VirtualGroupsForWorkspace,
        VirtualGroupsHost,
        findWorkspaceGroupTargets,
        createGroupStore,
        normalizeGroupState,
        selectWorkspaceSessions,
        groupSessionRows,
      },
    }
  },
})
