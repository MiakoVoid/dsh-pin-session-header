/** Host half: persists virtual workspace groups under the DSH home directory. */
import { promises as fs } from 'node:fs'
import os from 'node:os'
import path from 'node:path'

export const inject = ['webServer']

const ROUTE = '/__dsh-pin-session-header/groups'
const MAX_BODY = 128 * 1024
const HEADER = 'pin-session-header'

function dataFile() {
  const home = process.env.DSH_HOME || path.join(os.homedir(), '.dsh')
  return path.join(home, 'storages', 'dsh-pin-session-header-groups.json')
}

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function validState(value) {
  if (!isPlainObject(value) || value.version !== 1 || !isPlainObject(value.workspaces)) return false
  for (const groups of Object.values(value.workspaces)) {
    if (!Array.isArray(groups)) return false
    for (const group of groups) {
      if (!isPlainObject(group) || typeof group.id !== 'string' || typeof group.name !== 'string'
        || typeof group.collapsed !== 'boolean' || !Array.isArray(group.sessionIds)
        || group.sessionIds.some(id => typeof id !== 'string')) return false
    }
  }
  return true
}

function send(res, status, body) {
  const text = JSON.stringify(body)
  res.statusCode = status
  res.setHeader('content-type', 'application/json; charset=utf-8')
  res.setHeader('cache-control', 'no-store')
  res.end(text)
}

async function readState() {
  try {
    return JSON.parse(await fs.readFile(dataFile(), 'utf8'))
  } catch (error) {
    if (error && error.code === 'ENOENT') return { version: 1, workspaces: {} }
    throw error
  }
}

async function writeState(state) {
  const file = dataFile()
  await fs.mkdir(path.dirname(file), { recursive: true })
  const tmp = `${file}.${process.pid}.${Date.now()}.tmp`
  await fs.writeFile(tmp, JSON.stringify(state), 'utf8')
  await fs.rename(tmp, file)
}

function handler(req, res) {
  if (req.headers['x-dsh-plugin'] !== HEADER) {
    send(res, 403, { error: 'forbidden' })
    return
  }
  if (req.method === 'GET') {
    readState().then(state => send(res, 200, state), () => send(res, 500, { error: 'read failed' }))
    return
  }
  if (req.method !== 'POST') {
    res.statusCode = 405
    res.setHeader('allow', 'GET, POST')
    res.end()
    return
  }
  let size = 0
  const chunks = []
  let tooLarge = false
  req.on('data', (chunk) => {
    size += chunk.length
    if (size > MAX_BODY) {
      tooLarge = true
      chunks.length = 0
      return
    }
    chunks.push(chunk)
  })
  req.on('error', () => {})
  req.on('end', () => {
    if (tooLarge) {
      send(res, 413, { error: 'payload too large' })
      return
    }
    let state
    try {
      state = JSON.parse(Buffer.concat(chunks).toString('utf8'))
    } catch {
      send(res, 400, { error: 'invalid json' })
      return
    }
    if (!validState(state)) {
      send(res, 400, { error: 'invalid state' })
      return
    }
    writeState(state).then(() => send(res, 200, { ok: true }), () => send(res, 500, { error: 'write failed' }))
  })
}

export function apply(ctx) {
  ctx.effect(() => ctx.webServer.register({
    kind: 'exact',
    path: ROUTE,
    auth: 'required',
    handler,
  }), 'pin-session-header: virtual group storage route')
}
