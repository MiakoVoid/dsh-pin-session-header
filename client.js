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
      pinnedIndicator: '已置顶',
      timeNow: '刚刚',
      timeMinutes: '{n}分钟',
      timeHours: '{n}小时',
      timeDays: '{n}天',
      timeMonths: '{n}个月',
      timeYears: '{n}年',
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
      pinnedIndicator: 'Pinned',
      timeNow: 'now',
      timeMinutes: '{n}min',
      timeHours: '{n}h',
      timeDays: '{n}d',
      timeMonths: '{n}mo',
      timeYears: '{n}y',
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
.dsh-recent-error{padding:2px 8px 0 var(--dsh-sidebar-row-padding,8px);color:var(--dsw-alias-label-caption);font-size:12px;line-height:1.4}
`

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
      const title = sessionTitle(summary)
      const allowedPin = useSessionAccess(summary.id, pinned ? 'workspace/unpinSession' : 'workspace/pinSession')
      const allowedArchive = useSessionAccess(summary.id, 'workspace/archiveSession')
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
      h('span', { className: 'dsh-recent-resting' },
        pinned && h('span', {
          className: 'dsh-recent-pin-indicator',
          role: 'img',
          'aria-label': pinIndicatorLabel,
          title: pinIndicatorLabel,
        }, h(PinIcon, { filled: true, size: 14 })),
        h('span', { className: 'dsh-recent-time' }, time)),
      h('span', { className: 'dsh-recent-actions' },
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
      const rows = selectRecentRows(list, workspaceSnapshot, RECENT_LIMIT, now)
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
        error && h('span', { className: 'dsh-recent-error', role: 'status' }, t(error)))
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

    return {
      inject: ['slots', 'locale', 'uiWorkspace', 'remote', 'remote:workspace'],
      apply(ctx) {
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
            openSession: (sessionId) => { ctx.uiWorkspace.openSession(sessionId) },
            archiveSession: (sessionId) => ctx.uiWorkspace.archiveSession(sessionId),
            pin: (sessionId) => callPin('pinSession', sessionId),
            unpin: (sessionId) => callPin('unpinSession', sessionId),
          }),
        }, RecentSectionHost))
      },
      __test: {
        RecentRow,
        selectRecentRows,
        findRecentHostTarget,
        RecentSection,
      },
    }
  },
})
