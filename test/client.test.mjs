import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import vm from 'node:vm'
import { fileURLToPath } from 'node:url'

const dir = path.dirname(fileURLToPath(import.meta.url))
const source = fs.readFileSync(path.join(dir, '..', 'client.js'), 'utf8')
const calls = []

const React = {
  Fragment: Symbol('Fragment'),
  createElement(type, props, ...children) {
    return { type, props: props || {}, children }
  },
  useState(initial) {
    return [initial, () => {}]
  },
  useRef(initial) {
    return { current: initial }
  },
  useEffect() {},
}

let definition
const sandbox = {
  window: {
    __ModuleLoader__: {
      load(value) {
        definition = value
      },
    },
  },
  document: {
    createElement() {
      return { dataset: {}, textContent: '', remove() {} }
    },
    head: {
      append() {},
    },
  },
  setInterval,
  clearInterval,
  setTimeout,
  clearTimeout,
  Promise,
}
vm.runInNewContext(source, sandbox, { filename: 'client.js' })
assert.equal(definition.id, 'dsh-pin-session-header')

const mod = definition.factory(id => {
  if (id === 'react') return React
  assert.equal(id, 'react-dom')
  return { createPortal: (child, container) => ({ type: 'portal', child, container }) }
})
assert.equal(JSON.stringify(mod.inject), JSON.stringify(['slots', 'locale', 'uiWorkspace', 'remote', 'remote:workspace']))

const registered = []
const cleanups = []
const ctx = {
  uiWorkspace: {
    openSession: id => { calls.push(['open', id]) },
    archiveSession: async id => { calls.push(['archive', id]) },
  },
  remote: {
    workspace: {
      pinSession: async ({ sessionId }) => {
        calls.push(['pin', sessionId])
        return { ok: true, value: { pinnedSessionIds: [sessionId] } }
      },
      unpinSession: async ({ sessionId }) => {
        calls.push(['unpin', sessionId])
        return { ok: true, value: { pinnedSessionIds: [] } }
      },
    },
  },
  locale: {
    register(ns, dicts) {
      assert.equal(ns, 'pinSessionHeader')
      assert.equal(dicts.zh.recentTitle, '最近')
      assert.equal(typeof dicts.zh.pin, 'string')
      assert.equal(typeof dicts.en.recentTitle, 'string')
      return () => {}
    },
  },
  effect(fn) {
    const dispose = fn()
    if (typeof dispose === 'function') cleanups.push(dispose)
  },
  slots: {
    inject(name, fn) {
      assert.ok(name === 'conversation.session.header.utilities' || name === 'shell.overlay')
      fn()
    },
    register(options, Component) {
      registered.push({ options, Component })
      return () => {}
    },
  },
}
mod.apply(ctx)
assert.equal(registered.length, 2)

const header = registered.find(entry => entry.options.name === 'conversation.session.header.utilities')
assert.equal(header.options.id, 'pin-session-header')
assert.equal(header.options.locale, 'pinSessionHeader')
const headerInjected = header.options.inject()
await headerInjected.pin('s1')
await headerInjected.unpin('s1')
assert.equal(JSON.stringify(calls.splice(0)), JSON.stringify([['pin', 's1'], ['unpin', 's1']]))

let pinned = false
const baseProps = {
  sessionId: 's1',
  useWorkspaces: selector => selector({ pinnedSessionIds: pinned ? ['s1'] : [], archivedSessionIds: [] }),
  useSessionAccess: () => true,
  pin: headerInjected.pin,
  unpin: headerInjected.unpin,
  t: key => key,
}

const tree = header.Component(baseProps)
assert.ok(tree)
assert.equal(findButton(tree).props['aria-pressed'], false)
assert.equal(findButton(tree).props['aria-label'], 'pin')
findButton(tree).props.onClick()
assert.equal(JSON.stringify(calls.splice(0)), JSON.stringify([['pin', 's1']]))

pinned = true
const pinnedButton = findButton(header.Component(baseProps))
assert.equal(pinnedButton.props['aria-pressed'], true)
assert.equal(pinnedButton.props['aria-label'], 'unpin')
assert.equal(pinnedButton.props['data-pinned'], 'true')
pinnedButton.props.onClick()
assert.equal(JSON.stringify(calls.splice(0)), JSON.stringify([['unpin', 's1']]))

assert.equal(header.Component({
  ...baseProps,
  useWorkspaces: selector => selector({ pinnedSessionIds: [], archivedSessionIds: ['s1'] }),
}), null)
assert.equal(header.Component({ ...baseProps, useSessionAccess: () => false }), null)

const overlay = registered.find(entry => entry.options.name === 'shell.overlay')
assert.equal(overlay.options.id, 'pin-session-header.recent')
assert.equal(overlay.options.locale, 'pinSessionHeader')
const overlayInjected = overlay.options.inject()
overlayInjected.openSession('s2')
assert.equal(JSON.stringify(calls.splice(0)), JSON.stringify([['open', 's2']]))
await overlayInjected.archiveSession('s2')
assert.equal(JSON.stringify(calls.splice(0)), JSON.stringify([['archive', 's2']]))
await overlayInjected.pin('s2')
await overlayInjected.unpin('s2')
assert.equal(JSON.stringify(calls.splice(0)), JSON.stringify([['pin', 's2'], ['unpin', 's2']]))

const makeSummary = (id, updatedAt, extra = {}) => ({
  id, displayTitle: `Title ${id}`, updatedAt, blank: false, ...extra,
})
const NOW = Date.now()
const DAY = 24 * 60 * 60 * 1000
const sessionList = {
  byId: {
    p1: makeSummary('p1', NOW - 2 * DAY),
    p2: makeSummary('p2', NOW - 3 * DAY),
    pold: makeSummary('pold', NOW - 9 * DAY),
    old: makeSummary('old', NOW - 8 * DAY),
    s1: makeSummary('s1', NOW - 10 * 60 * 1000, { retainedBy: { mainView: 1 } }),
    s2: makeSummary('s2', NOW - 2 * 60 * 60 * 1000),
    s3: makeSummary('s3', NOW - 3 * DAY),
    s4: makeSummary('s4', NOW - 4 * DAY),
    s5: makeSummary('s5', NOW - 5 * DAY),
    s6: makeSummary('s6', NOW - 6 * DAY),
    archived: makeSummary('archived', NOW - DAY),
    blank: makeSummary('blank', NOW - 1000, { blank: true }),
    child: makeSummary('child', NOW - 1000, { parentId: 's1' }),
  },
}
const workspaceSnapshot = {
  pinnedSessionIds: ['pold', 'p2', 'p1'],
  archivedSessionIds: ['p2', 'archived'],
}
const menuTargets = []
const useContextMenu = () => ({
  getTriggerProps(target, handlers = {}) {
    menuTargets.push(target)
    return {
      ...handlers,
      tabIndex: 0,
      onContextMenu(event) {
        calls.push(['menu', target.value.sessionId, event.clientX, event.clientY])
      },
      onKeyDown() {},
    }
  },
})
const rows = mod.__test.selectRecentRows(sessionList, workspaceSnapshot, 3)
assert.deepEqual(Array.from(rows, row => [row.summary.id, row.pinned]), [
  ['p1', true], ['s1', false], ['s2', false], ['s3', false],
])

const section = mod.__test.RecentSection({
  useWorkspaces: selector => selector(workspaceSnapshot),
  useSessions: selector => selector(sessionList),
  openSession: id => { calls.push(['open', id]) },
  archiveSession: id => { calls.push(['archiveSession', id]) },
  pin: id => { calls.push(['pin', id]) },
  unpin: id => { calls.push(['unpin', id]) },
  useSessionAccess: () => true,
  useContextMenu,
  t: key => key,
})
assert.equal(section.type, 'section')
assert.equal(section.props['aria-label'], 'recentTitle')
const rowsFound = findRowElements(section).map(element => mod.__test.RecentRow(element.props))
assert.equal(rowsFound.length, 6)
assert.equal(rowsFound[0].props['data-dsh-recent-session'], 'p1')
assert.equal(rowsFound[1].props['data-dsh-recent-session'], 's1')
assert.equal(rowsFound[0].props['data-selected'], undefined)
assert.equal(rowsFound[1].props['data-selected'], 'true')
assert.equal(rowsFound.length, 6)
assert.ok(!rowsFound.some(row => row.props['data-dsh-recent-session'] === 'old'))
assert.ok(!rowsFound.some(row => row.props['data-dsh-recent-session'] === 'pold'))
assert.equal(findByClass(rowsFound[0], 'dsh-recent-time').children[0], 'timeDays')
const pinnedOpen = findButtonByClass(rowsFound[0], 'dsh-recent-row-main')
const currentOpen = findButtonByClass(rowsFound[1], 'dsh-recent-row-main')
assert.equal(pinnedOpen.props['aria-current'], undefined)
assert.equal(currentOpen.props['aria-current'], 'page')
const pinnedToggle = findButtonByLabel(rowsFound[0], 'unpin')
const pinnedArchive = findButtonByLabel(rowsFound[0], 'archive')
const pinnedMore = findButtonByLabel(rowsFound[0], 'more')
const unpinnedToggle = findButtonByLabel(rowsFound[1], 'pin')
assert.equal(pinnedToggle.props['aria-pressed'], true)
const nativeRow = rowsFound[0]
assert.equal(nativeRow.children[0].props.className, 'dsh-recent-row-main')
assert.equal(nativeRow.children[1].props.className, 'dsh-recent-resting')
assert.equal(nativeRow.children[2].props.className, 'dsh-recent-actions')
assert.ok(findByClass(nativeRow.children[0], 'dsh-recent-slot'))
assert.equal(findButtonByClass(nativeRow.children[0], 'dsh-recent-icon-button'), undefined)
assert.ok(source.includes('.dsh-recent-actions{flex:none;display:none;align-items:center;gap:12px;height:20px;margin-left:1px}'))
assert.ok(source.includes('width:24px;height:24px;margin:-4px'))
assert.ok(source.includes('.dsh-recent-time{flex:none;white-space:nowrap;font-size:10px;line-height:16px'))
assert.equal(pinnedToggle.props['aria-label'], 'unpin')
assert.equal(unpinnedToggle.props['aria-pressed'], false)
assert.equal(unpinnedToggle.props['aria-label'], 'pin')
assert.equal(JSON.stringify(menuTargets[0]), JSON.stringify({
  kind: 'session',
  value: { sessionId: 'p1', displayTitle: 'Title p1' },
}))
nativeRow.props.onClick()
assert.equal(JSON.stringify(calls.splice(0)), JSON.stringify([['open', 'p1']]))
pinnedToggle.props.onClick()
assert.equal(JSON.stringify(calls.splice(0)), JSON.stringify([['unpin', 'p1']]))
unpinnedToggle.props.onClick()
assert.equal(JSON.stringify(calls.splice(0)), JSON.stringify([['pin', 's1']]))
pinnedArchive.props.onClick()
assert.equal(JSON.stringify(calls.splice(0)), JSON.stringify([['archiveSession', 'p1']]))
pinnedMore.props.onClick({
  preventDefault() {},
  stopPropagation() {},
  currentTarget: { getBoundingClientRect: () => ({ right: 10, bottom: 20 }), focus() {} },
})
assert.equal(JSON.stringify(calls.splice(0)), JSON.stringify([['menu', 'p1', 10, 20]]))

const restrictedRow = mod.__test.RecentSection({
  useWorkspaces: selector => selector(workspaceSnapshot),
  useSessions: selector => selector(sessionList),
  openSession() {},
  archiveSession() {},
  pin() {},
  unpin() {},
  useSessionAccess: () => false,
  useContextMenu,
  t: key => key,
})
const restrictedRows = findRowElements(restrictedRow).map(element => mod.__test.RecentRow(element.props))
assert.equal(restrictedRows.length, 6)
assert.equal(findButtons(restrictedRows).length, 12)
assert.equal(findButtons(restrictedRows).filter(button => button.props['aria-label'] === 'archive').length, 0)
assert.equal(findButtons(restrictedRows).filter(button => button.props['aria-label'] === 'pin').length, 0)

assert.equal(mod.__test.RecentSection({
  useWorkspaces: selector => selector({ pinnedSessionIds: [], archivedSessionIds: [] }),
  useSessions: selector => selector({ byId: {} }),
  openSession() {},
  archiveSession() {},
  pin() {},
  unpin() {},
  useSessionAccess: () => true,
  useContextMenu,
  t: key => key,
}), null)

const scrollport = { id: 'scrollport', parentElement: null }
const regionArea = { id: 'regionArea', parentElement: scrollport }
const browserRoot = { id: 'browserRoot', parentElement: regionArea }
const listArea = {
  id: 'listArea',
  parentElement: browserRoot,
  closest(selector) { return selector === '[data-sidebar-scrollport]' ? scrollport : null },
}
const doc = { querySelector: selector => selector === '[data-sidebar-list-area]' ? listArea : null }
assert.equal(mod.__test.findRecentHostTarget(doc), regionArea)
assert.equal(mod.__test.findRecentHostTarget({ querySelector: () => null }), null)

cleanups.forEach(dispose => { dispose() })
console.log('pin-session-header client check passed')

function findButtons(node, found = []) {
  if (!node || typeof node !== 'object') return found
  if (Array.isArray(node)) {
    for (const child of node) findButtons(child, found)
    return found
  }
  if (node.type === 'button') found.push(node)
  for (const child of node.children || []) findButtons(child, found)
  return found
}

function findRowElements(node, found = []) {
  if (!node || typeof node !== 'object') return found
  if (Array.isArray(node)) {
    for (const child of node) findRowElements(child, found)
    return found
  }
  if (node.type === mod.__test.RecentRow) {
    found.push(node)
    return found
  }
  for (const child of node.children || []) findRowElements(child, found)
  return found
}

function findButtonByClass(node, className) {
  return findButtons(node).find(button => button.props.className === className)
}

function findByClass(node, className) {
  if (!node || typeof node !== 'object') return undefined
  if (Array.isArray(node)) {
    for (const child of node) {
      const found = findByClass(child, className)
      if (found) return found
    }
    return undefined
  }
  if (node.props && node.props.className === className) return node
  for (const child of node.children || []) {
    const found = findByClass(child, className)
    if (found) return found
  }
  return undefined
}

function findButtonByLabel(node, label) {
  return findButtons(node).find(button => button.props['aria-label'] === label)
}

function findButton(node) {
  return findButtons(node)[0]
}
